/**
 * Seed script: Register hummer-crimson-topaz as a client app.
 *
 * Usage:
 *   pnpm run seed
 */
import "dotenv/config";
import { nanoid } from "nanoid";
import * as db from "./db.ts";

async function seed() {
  const database = db.getDb();
  if (!database) {
    console.error("DATABASE_URL not configured");
    process.exit(1);
  }

  const appId = "hummer-crimson-topaz";
  const existing = await db.getAppByAppId(appId);
  if (existing) {
    console.log(`App "${appId}" already registered (apiKey: ${existing.apiKey})`);
    return;
  }

  const apiKey = `hummer_${nanoid(32)}`;
  await db.insertApp({
    appId,
    name: "Thought to LinkedIn",
    allowedOrigins: [
      "http://localhost:3000",
      "http://localhost:3001",
    ],
    redirectUrls: [
      "http://localhost:3000",
    ],
    apiKey,
  });

  console.log(`Registered app "${appId}"`);
  console.log(`API Key: ${apiKey}`);
  console.log("\nAdd allowed production origins later via the apps.register admin endpoint.");

  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
