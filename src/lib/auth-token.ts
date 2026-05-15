import { SignJWT, jwtVerify } from "jose";
import { RoleName } from "@prisma/client";

export const AUTH_COOKIE_NAME = "regintel_token";

const secret = new TextEncoder().encode(
  process.env.JWT_SECRET ?? "development-only-secret-change-me-immediately"
);

export type AuthTokenPayload = {
  sub: string;
  email: string;
  role: RoleName;
  departmentId?: string | null;
};

export async function signAuthToken(payload: AuthTokenPayload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("12h")
    .sign(secret);
}

export async function verifyAuthToken(token: string) {
  const verified = await jwtVerify<AuthTokenPayload>(token, secret);
  return verified.payload;
}
