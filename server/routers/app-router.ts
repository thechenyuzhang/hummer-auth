import { z } from "zod";
import { nanoid } from "nanoid";
import { adminProcedure, router } from "../_core/trpc.ts";
import * as db from "../db.ts";

export const appManagementRouter = router({
  register: adminProcedure
    .input(
      z.object({
        appId: z.string().min(1),
        name: z.string().min(1),
        allowedOrigins: z.array(z.string().url()),
        redirectUrls: z.array(z.string().url()),
      })
    )
    .mutation(async ({ input }) => {
      const apiKey = `hummer_${nanoid(32)}`;
      await db.insertApp({
        appId: input.appId,
        name: input.name,
        allowedOrigins: input.allowedOrigins,
        redirectUrls: input.redirectUrls,
        apiKey,
      });
      return { appId: input.appId, apiKey };
    }),

  list: adminProcedure.query(() => db.getAllApps()),
});
