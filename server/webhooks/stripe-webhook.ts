import { Router, raw } from "express";
import type Stripe from "stripe";
import { getStripe } from "../_core/stripe.ts";
import { ENV } from "../_core/env.ts";
import * as db from "../db.ts";

function mapStripeStatus(status: string): string {
  const mapping: Record<string, string> = {
    active: "active",
    trialing: "trialing",
    past_due: "past_due",
    canceled: "canceled",
    unpaid: "unpaid",
  };
  return mapping[status] ?? "none";
}

export function createStripeWebhookRouter(): Router {
  const webhookRouter = Router();

  webhookRouter.post(
    "/api/stripe/webhook",
    raw({ type: "application/json" }),
    async (req, res) => {
      const stripe = getStripe();
      const sig = req.headers["stripe-signature"] as string;

      let event: Stripe.Event;
      try {
        event = stripe.webhooks.constructEvent(
          req.body,
          sig,
          ENV.stripeWebhookSecret
        );
      } catch (err: any) {
        console.error(
          "[Stripe Webhook] Signature verification failed:",
          err.message
        );
        res.status(400).send(`Webhook Error: ${err.message}`);
        return;
      }

      switch (event.type) {
        case "checkout.session.completed": {
          const session = event.data.object as Stripe.Checkout.Session;
          if (session.customer) {
            await db.updateUserByStripeCustomerId(
              session.customer as string,
              {
                stripeSubscriptionId: session.subscription as string,
                subscriptionStatus: "active",
                subscriptionPlan: "pro",
              }
            );
          }
          break;
        }

        case "customer.subscription.updated": {
          const sub = event.data.object as Stripe.Subscription;
          await db.updateUserByStripeCustomerId(sub.customer as string, {
            subscriptionStatus: mapStripeStatus(sub.status) as any,
            subscriptionCurrentPeriodEnd: new Date(
              sub.current_period_end * 1000
            ),
            subscriptionPlan: sub.status === "active" ? "pro" : null,
          });
          break;
        }

        case "customer.subscription.deleted": {
          const sub = event.data.object as Stripe.Subscription;
          await db.updateUserByStripeCustomerId(sub.customer as string, {
            subscriptionStatus: "canceled",
            subscriptionPlan: null,
            stripeSubscriptionId: null,
          });
          break;
        }
      }

      res.json({ received: true });
    }
  );

  return webhookRouter;
}
