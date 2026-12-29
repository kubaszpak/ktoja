import { env } from "./env";

export function cognitoDomain(): string | null {
  if (!env.COGNITO_DOMAIN) {
    return null;
  }

  return env.COGNITO_DOMAIN;
}

export function cognitoLoginUrl(): string | null {
  const domain = cognitoDomain();

  if (!domain || !env.COGNITO_CLIENT_ID) {
    return null;
  }

  const params = new URLSearchParams({
    client_id: env.COGNITO_CLIENT_ID,
    response_type: "code",
    scope: "email openid profile",
    redirect_uri: `${env.NEXT_PUBLIC_APP_URL}/api/auth/callback`,
  });

  return `https://${domain}/login?${params.toString()}`;
}

export async function exchangeCodeForToken(code: string): Promise<string> {
  const domain = cognitoDomain();

  if (!domain || !env.COGNITO_CLIENT_ID) {
    throw new Error("Cognito is not configured.");
  }

  const body = new URLSearchParams({
    grant_type: "authorization_code",
    client_id: env.COGNITO_CLIENT_ID,
    code,
    redirect_uri: `${env.NEXT_PUBLIC_APP_URL}/api/auth/callback`,
  });

  const response = await fetch(`https://${domain}/oauth2/token`, {
    method: "POST",
    headers: {
      "content-type": "application/x-www-form-urlencoded",
    },
    body,
  });

  if (!response.ok) {
    throw new Error(`Cognito token exchange failed with ${response.status}`);
  }

  const json = (await response.json()) as { id_token?: string };

  if (!json.id_token) {
    throw new Error("Cognito token response did not include an id_token.");
  }

  return json.id_token;
}
