import {
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
  json,
} from "drizzle-orm/mysql-core";

// ─── Users ───────────────────────────────────────────────────────────────────
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  firebaseUid: varchar("firebaseUid", { length: 128 }).notNull().unique(),
  email: varchar("email", { length: 320 }).notNull(),
  name: text("name"),
  avatarUrl: varchar("avatarUrl", { length: 1024 }),
  stripeCustomerId: varchar("stripeCustomerId", { length: 128 }),
  subscriptionStatus: mysqlEnum("subscriptionStatus", [
    "none",
    "trialing",
    "active",
    "past_due",
    "canceled",
    "unpaid",
  ])
    .default("none")
    .notNull(),
  subscriptionPlan: varchar("subscriptionPlan", { length: 64 }),
  subscriptionCurrentPeriodEnd: timestamp("subscriptionCurrentPeriodEnd"),
  stripeSubscriptionId: varchar("stripeSubscriptionId", { length: 128 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// ─── Client Apps ─────────────────────────────────────────────────────────────
export const apps = mysqlTable("apps", {
  id: int("id").autoincrement().primaryKey(),
  appId: varchar("appId", { length: 64 }).notNull().unique(),
  name: varchar("name", { length: 256 }).notNull(),
  allowedOrigins: json("allowedOrigins").$type<string[]>().notNull(),
  redirectUrls: json("redirectUrls").$type<string[]>().notNull(),
  apiKey: varchar("apiKey", { length: 128 }).notNull().unique(),
  isActive: int("isActive").default(1).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type App = typeof apps.$inferSelect;
export type InsertApp = typeof apps.$inferInsert;

// ─── Refresh Tokens ──────────────────────────────────────────────────────────
export const refreshTokens = mysqlTable("refresh_tokens", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  tokenHash: varchar("tokenHash", { length: 128 }).notNull().unique(),
  appId: varchar("appId", { length: 64 }).notNull(),
  expiresAt: timestamp("expiresAt").notNull(),
  revokedAt: timestamp("revokedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type RefreshToken = typeof refreshTokens.$inferSelect;
export type InsertRefreshToken = typeof refreshTokens.$inferInsert;
