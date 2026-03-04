import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  users,
  apps,
  refreshTokens,
  type InsertUser,
  type InsertApp,
  type InsertRefreshToken,
  type User,
  type App,
  type RefreshToken,
} from "../drizzle/schema.ts";

let _db: ReturnType<typeof drizzle> | null = null;

export function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    _db = drizzle(process.env.DATABASE_URL);
  }
  return _db;
}

// ─── Users ─────────────────────────────────────────────────────────────────

export async function upsertUser(
  data: Pick<InsertUser, "firebaseUid" | "email"> &
    Partial<Pick<InsertUser, "name" | "avatarUrl" | "lastSignedIn" | "role">>
): Promise<void> {
  const db = getDb();
  if (!db) return;
  await db
    .insert(users)
    .values({
      firebaseUid: data.firebaseUid,
      email: data.email,
      name: data.name ?? null,
      avatarUrl: data.avatarUrl ?? null,
      lastSignedIn: data.lastSignedIn ?? new Date(),
      role: data.role ?? "user",
    })
    .onDuplicateKeyUpdate({
      set: {
        email: data.email,
        name: data.name ?? undefined,
        avatarUrl: data.avatarUrl ?? undefined,
        lastSignedIn: new Date(),
        updatedAt: new Date(),
      },
    });
}

export async function getUserByFirebaseUid(
  uid: string
): Promise<User | undefined> {
  const db = getDb();
  if (!db) return undefined;
  const rows = await db.select().from(users).where(eq(users.firebaseUid, uid));
  return rows[0];
}

export async function getUserById(id: number): Promise<User | null> {
  const db = getDb();
  if (!db) return null;
  const rows = await db.select().from(users).where(eq(users.id, id));
  return rows[0] ?? null;
}

export async function updateUser(
  id: number,
  data: Partial<InsertUser>
): Promise<void> {
  const db = getDb();
  if (!db) return;
  await db
    .update(users)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(users.id, id));
}

export async function updateUserByStripeCustomerId(
  customerId: string,
  data: Partial<InsertUser>
): Promise<void> {
  const db = getDb();
  if (!db) return;
  await db
    .update(users)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(users.stripeCustomerId, customerId));
}

// ─── Apps ──────────────────────────────────────────────────────────────────

export async function getAppByAppId(appId: string): Promise<App | undefined> {
  const db = getDb();
  if (!db) return undefined;
  const rows = await db.select().from(apps).where(eq(apps.appId, appId));
  return rows[0];
}

export async function getAllApps(): Promise<App[]> {
  const db = getDb();
  if (!db) return [];
  return db.select().from(apps);
}

export async function insertApp(data: InsertApp): Promise<void> {
  const db = getDb();
  if (!db) return;
  await db.insert(apps).values(data);
}

export async function getAllAllowedOrigins(): Promise<string[]> {
  const db = getDb();
  if (!db) return [];
  const rows = await db
    .select({ allowedOrigins: apps.allowedOrigins })
    .from(apps)
    .where(eq(apps.isActive, 1));
  return rows.flatMap((row) => row.allowedOrigins);
}

// ─── Refresh Tokens ────────────────────────────────────────────────────────

export async function insertRefreshToken(
  data: InsertRefreshToken
): Promise<void> {
  const db = getDb();
  if (!db) return;
  await db.insert(refreshTokens).values(data);
}

export async function getRefreshTokenByHash(
  hash: string
): Promise<RefreshToken | undefined> {
  const db = getDb();
  if (!db) return undefined;
  const rows = await db
    .select()
    .from(refreshTokens)
    .where(eq(refreshTokens.tokenHash, hash));
  return rows[0];
}

export async function revokeRefreshToken(hash: string): Promise<void> {
  const db = getDb();
  if (!db) return;
  await db
    .update(refreshTokens)
    .set({ revokedAt: new Date() })
    .where(eq(refreshTokens.tokenHash, hash));
}
