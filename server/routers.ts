import { router } from "./_core/trpc.ts";
import { authRouter } from "./routers/auth-router.ts";
import { subscriptionRouter } from "./routers/subscription-router.ts";
import { appManagementRouter } from "./routers/app-router.ts";

export const appRouter = router({
  auth: authRouter,
  subscription: subscriptionRouter,
  apps: appManagementRouter,
});

export type AppRouter = typeof appRouter;
