import type { CreateExpressContextOptions } from "@trpc/server/adapters/express";
import { parse as parseCookieHeader } from "cookie";
import type { User } from "../../drizzle/schema.ts";
import { verifyAccessToken } from "./jwt.ts";
import { COOKIE_NAME } from "../../shared/const.ts";
import * as db from "../db.ts";

export type TrpcContext = {
  req: CreateExpressContextOptions["req"];
  res: CreateExpressContextOptions["res"];
  user: User | null;
};

export async function createContext(
  opts: CreateExpressContextOptions
): Promise<TrpcContext> {
  let user: User | null = null;

  try {
    const authHeader = opts.req.headers.authorization;
    let token: string | undefined;

    if (authHeader?.startsWith("Bearer ")) {
      token = authHeader.slice(7);
    } else {
      const cookies = parseCookieHeader(opts.req.headers.cookie || "");
      token = cookies[COOKIE_NAME];
    }

    if (token) {
      const payload = await verifyAccessToken(token);
      if (payload) {
        user = await db.getUserById(parseInt(payload.sub));
      }
    }
  } catch {
    user = null;
  }

  return { req: opts.req, res: opts.res, user };
}
