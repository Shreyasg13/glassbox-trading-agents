// Optional Auth0 sign-in: authorization code + PKCE, public client (no secret). Off unless all three are set.
const DOMAIN = (process.env.NEXT_PUBLIC_AUTH0_DOMAIN ?? "").replace(/^https:\/\//, "").replace(/\/+$/, "");
const CLIENT_ID = process.env.NEXT_PUBLIC_AUTH0_CLIENT_ID ?? "";
const AUDIENCE = process.env.NEXT_PUBLIC_AUTH0_AUDIENCE ?? "";
const PENDING_KEY = "glassbox_auth0_pkce";

export const auth0Enabled = Boolean(DOMAIN && CLIENT_ID && AUDIENCE);

const redirectUri = () => `${window.location.origin}${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/auth0/callback/`;

const base64Url = (bytes: Uint8Array) =>
  btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

const random = () => base64Url(crypto.getRandomValues(new Uint8Array(32)));

export async function startAuth0Login(): Promise<void> {
  const state = random();
  const verifier = random();
  sessionStorage.setItem(PENDING_KEY, JSON.stringify({ state, verifier }));
  const challenge = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier));
  const params = new URLSearchParams({
    response_type: "code",
    client_id: CLIENT_ID,
    redirect_uri: redirectUri(),
    scope: "openid email",
    connection: "email", // the button promises an emailed code
    audience: AUDIENCE,
    state,
    code_challenge: base64Url(new Uint8Array(challenge)),
    code_challenge_method: "S256",
    // The app's "log out" only clears its own token, so never silently reuse an Auth0 session.
    prompt: "login",
  });
  window.location.assign(`https://${DOMAIN}/authorize?${params}`);
}

/** Exchanges the callback's ?code for an Auth0 access token. Throws if this browser didn't start the login. */
export async function finishAuth0Login(search: string): Promise<string> {
  const query = new URLSearchParams(search);
  const pending = JSON.parse(sessionStorage.getItem(PENDING_KEY) ?? "null");
  // A stray or forged callback must not discard the login that is really in progress.
  if (!auth0Enabled || !pending || query.get("state") !== pending.state) throw new Error("Sign-in failed");
  sessionStorage.removeItem(PENDING_KEY);
  const code = query.get("code");
  if (!code) throw new Error("Sign-in failed");
  const res = await fetch(`https://${DOMAIN}/oauth/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      client_id: CLIENT_ID,
      code_verifier: pending.verifier,
      code,
      redirect_uri: redirectUri(),
    }),
  });
  if (!res.ok) throw new Error("Sign-in failed");
  return (await res.json()).access_token;
}
