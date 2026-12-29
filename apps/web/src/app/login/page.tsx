import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { env } from "../../lib/env";
import { cognitoLoginUrl } from "../../lib/cognito";

async function devLogin(formData: FormData) {
  "use server";

  if (process.env.NODE_ENV === "production") {
    throw new Error("Development login is disabled in production.");
  }

  const email = String(formData.get("email") ?? "dev@example.com");
  const cookieStore = await cookies();
  cookieStore.set(env.AUTH_COOKIE_NAME, `dev:${email}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: false,
    path: "/",
  });
  redirect("/dashboard");
}

export default function LoginPage() {
  const hostedUiUrl = cognitoLoginUrl();

  return (
    <main className="shell">
      <section className="grid">
        <div className="panel span-6">
          <p className="muted">ktoja</p>
          <h1>Private digital identity explorer</h1>
          <p className="muted">
            Sign in to upload your own YouTube Takeout archive and inspect the patterns inside your watch history.
          </p>
          {hostedUiUrl ? (
            <a className="button" href={hostedUiUrl}>
              Sign in with Cognito
            </a>
          ) : (
            <form action={devLogin} className="stack">
              <input name="email" type="email" defaultValue="dev@example.com" aria-label="Development email" />
              <button className="button" type="submit">
                Development sign in
              </button>
            </form>
          )}
        </div>
      </section>
    </main>
  );
}
