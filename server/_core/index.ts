import "dotenv/config";
import express from "express";
import { createServer } from "http";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { appRouter } from "../routers.ts";
import { createContext } from "./context.ts";
import { createDynamicCors } from "./cors.ts";
import { createStripeWebhookRouter } from "../webhooks/stripe-webhook.ts";
import { ENV } from "./env.ts";

async function startServer() {
  const app = express();
  const server = createServer(app);

  // Stripe webhook must be before JSON body parser (needs raw body)
  app.use(createStripeWebhookRouter());

  // Body parsers
  app.use(express.json({ limit: "10mb" }));
  app.use(express.urlencoded({ extended: true }));

  // Dynamic CORS based on registered apps
  app.use(createDynamicCors());

  // Health check
  app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  // tRPC API
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );

  server.listen(ENV.port, () => {
    console.log(`[hummer-auth] Running on http://localhost:${ENV.port}/`);
  });
}

startServer().catch(console.error);
