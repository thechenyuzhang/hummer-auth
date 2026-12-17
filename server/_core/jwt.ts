import { SignJWT, jwtVerify } from "jose";
import { ENV } from "./env.ts";

const SECRET = new TextEncoder().encode(ENV.jwtSecret);
if (Buffer.byteLength(ENV.jwtSecret.trim()) < 32) {
  throw new Error("Set JWT_SECRET to a private random value of at least 32 bytes.");
}

export type AccessTokenPayload = {
  sub: string;
  firebaseUid: string;
  email: string;
  role: string;
};

export async function signAccessToken(
  payload: AccessTokenPayload
): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setIssuedAt()
    .setExpirationTime(ENV.jwtAccessTokenExpiresIn)
    .setIssuer("hummer-auth")
    .sign(SECRET);
}

export async function signRefreshToken(
  userId: number,
  appId: string
): Promise<string> {
  return new SignJWT({ sub: String(userId), appId })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setIssuedAt()
    .setExpirationTime(ENV.jwtRefreshTokenExpiresIn)
    .setIssuer("hummer-auth")
    .sign(SECRET);
}

export async function verifyAccessToken(
  token: string
): Promise<AccessTokenPayload | null> {
  try {
    const { payload } = await jwtVerify(token, SECRET, {
      algorithms: ["HS256"],
      issuer: "hummer-auth",
    });
    const { sub, firebaseUid, email, role } = payload;
    if (
      !sub || !/^[1-9][0-9]*$/.test(sub) ||
      typeof firebaseUid !== "string" || !firebaseUid ||
      typeof email !== "string" || typeof role !== "string" ||
      "appId" in payload
    ) return null;
    return { sub, firebaseUid, email, role };
  } catch {
    return null;
  }
}

export async function verifyRefreshTokenJwt(
  token: string
): Promise<{ sub: string; appId: string } | null> {
  try {
    const { payload } = await jwtVerify(token, SECRET, {
      algorithms: ["HS256"],
      issuer: "hummer-auth",
    });
    const { sub, appId } = payload;
    if (
      !sub || !/^[1-9][0-9]*$/.test(sub) ||
      typeof appId !== "string" || !appId ||
      "firebaseUid" in payload
    ) return null;
    return { sub, appId };
  } catch {
    return null;
  }
}
