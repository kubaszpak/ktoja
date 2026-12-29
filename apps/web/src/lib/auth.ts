import { jwtVerify, createRemoteJWKSet } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { env } from "./env";
import { prisma } from "./db";

export type SessionUser = {
  id: string;
  cognitoSubject: string;
  email: string;
};

type CognitoClaims = {
  sub: string;
  email?: string;
  "cognito:username"?: string;
};

export async function getCurrentUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(env.AUTH_COOKIE_NAME)?.value;

  if (!token) {
    return null;
  }

  const claims = await verifyToken(token);
  if (!claims) {
    return null;
  }

  const email = claims.email ?? `${claims.sub}@unknown.local`;
  const user = await prisma.user.upsert({
    where: { cognitoSubject: claims.sub },
    update: { email },
    create: { cognitoSubject: claims.sub, email },
  });

  return {
    id: user.id,
    cognitoSubject: user.cognitoSubject,
    email: user.email,
  };
}

export async function requireUser(): Promise<SessionUser> {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return user;
}

async function verifyToken(token: string): Promise<CognitoClaims | null> {
  if (!env.COGNITO_ISSUER || !env.COGNITO_CLIENT_ID) {
    if (process.env.NODE_ENV !== "production" && token.startsWith("dev:")) {
      const email = token.slice(4) || "dev@example.com";
      return { sub: `dev-${email}`, email };
    }

    return null;
  }

  const jwks = createRemoteJWKSet(new URL(`${env.COGNITO_ISSUER}/.well-known/jwks.json`));
  const result = await jwtVerify(token, jwks, {
    issuer: env.COGNITO_ISSUER,
    audience: env.COGNITO_CLIENT_ID,
  });

  return result.payload as CognitoClaims;
}
