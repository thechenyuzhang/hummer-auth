import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { protectedProcedure, router } from "../_core/trpc.ts";
import {
  getOrCreateStripeCustomer,
  createCheckoutSession,
  createBillingPortalSession,
} from "../_core/stripe.ts";
import { ENV } from "../_core/env.ts";
import * as db from "../db.ts";

export const subscriptionRouter = router({
  status: protectedProcedure.query(({ ctx }) => ({
    status: ctx.user.subscriptionStatus,
    plan: ctx.user.subscriptionPlan,
    currentPeriodEnd:
      ctx.user.subscriptionCurrentPeriodEnd?.toISOString() ?? null,
  })),

  createCheckout: protectedProcedure
    .input(
      z.object({
        successUrl: z.string().url(),
        cancelUrl: z.string().url(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const customerId = await getOrCreateStripeCustomer(
        ctx.user.email,
        ctx.user.name,
        ctx.user.stripeCustomerId
      );

      if (customerId !== ctx.user.stripeCustomerId) {
        await db.updateUser(ctx.user.id, { stripeCustomerId: customerId });
      }

      const checkoutUrl = await createCheckoutSession(
        customerId,
        ENV.stripePriceIdPro,
        input.successUrl,
        input.cancelUrl
      );

      return { checkoutUrl };
    }),

  createPortal: protectedProcedure
    .input(z.object({ returnUrl: z.string().url() }))
    .mutation(async ({ ctx, input }) => {
      if (!ctx.user.stripeCustomerId) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "No Stripe customer on file",
        });
      }
      const portalUrl = await createBillingPortalSession(
        ctx.user.stripeCustomerId,
        input.returnUrl
      );
      return { portalUrl };
    }),
});
