import { SignJWT, jwtVerify } from "jose";
import { ENV } from "./env.ts";

const SECRET = new TextEncoder().encode(ENV.jwtSecret);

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
    return payload as unknown as AccessTokenPayload;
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
    return payload as unknown as { sub: string; appId: string };
  } catch {
    return null;
  }
}
