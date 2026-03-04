import { createHash } from "crypto";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import {
  publicProcedure,
  protectedProcedure,
  router,
} from "../_core/trpc.ts";
import { verifyFirebaseIdToken } from "../_core/firebase.ts";
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshTokenJwt,
} from "../_core/jwt.ts";
import { getSessionCookieOptions } from "../_core/cookies.ts";
import { COOKIE_NAME, REFRESH_COOKIE_NAME } from "../../shared/const.ts";
import * as db from "../db.ts";

export const authRouter = router({
  login: publicProcedure
    .input(
      z.object({
        firebaseIdToken: z.string(),
        appId: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const decoded = await verifyFirebaseIdToken(input.firebaseIdToken);

      const app = await db.getAppByAppId(input.appId);
      if (!app || !app.isActive) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Unknown or inactive app",
        });
      }

      await db.upsertUser({
        firebaseUid: decoded.uid,
        email: decoded.email ?? "",
        name: decoded.name ?? null,
        avatarUrl: decoded.picture ?? null,
        lastSignedIn: new Date(),
      });

      const user = await db.getUserByFirebaseUid(decoded.uid);
      if (!user) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to create user",
        });
      }

      const accessToken = await signAccessToken({
        sub: String(user.id),
        firebaseUid: user.firebaseUid,
        email: user.email,
        role: user.role,
      });

      const refreshToken = await signRefreshToken(user.id, input.appId);

      const tokenHash = createHash("sha256")
        .update(refreshToken)
        .digest("hex");
      await db.insertRefreshToken({
        userId: user.id,
        tokenHash,
        appId: input.appId,
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      });

      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.cookie(COOKIE_NAME, accessToken, {
        ...cookieOptions,
        maxAge: 15 * 60 * 1000,
      });
      ctx.res.cookie(REFRESH_COOKIE_NAME, refreshToken, {
        ...cookieOptions,
        maxAge: 30 * 24 * 60 * 60 * 1000,
      });

      return {
        accessToken,
        refreshToken,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        },
      };
    }),

  refresh: publicProcedure
    .input(z.object({ refreshToken: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const payload = await verifyRefreshTokenJwt(input.refreshToken);
      if (!payload) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Invalid refresh token",
        });
      }

      const tokenHash = createHash("sha256")
        .update(input.refreshToken)
        .digest("hex");
      const stored = await db.getRefreshTokenByHash(tokenHash);
      if (!stored || stored.revokedAt) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Refresh token revoked",
        });
      }

      const user = await db.getUserById(parseInt(payload.sub));
      if (!user) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "User not found",
        });
      }

      const accessToken = await signAccessToken({
        sub: String(user.id),
        firebaseUid: user.firebaseUid,
        email: user.email,
        role: user.role,
      });

      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.cookie(COOKIE_NAME, accessToken, {
        ...cookieOptions,
        maxAge: 15 * 60 * 1000,
      });

      return { accessToken };
    }),

  logout: protectedProcedure
    .input(z.object({ refreshToken: z.string().optional() }))
    .mutation(async ({ ctx, input }) => {
      if (input.refreshToken) {
        const tokenHash = createHash("sha256")
          .update(input.refreshToken)
          .digest("hex");
        await db.revokeRefreshToken(tokenHash);
      }

      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      ctx.res.clearCookie(REFRESH_COOKIE_NAME, {
        ...cookieOptions,
        maxAge: -1,
      });

      return { success: true };
    }),

  me: publicProcedure.query(({ ctx }) => ctx.user),
});
