// Self-check for lib/auth0.ts:  node --experimental-strip-types scripts/auth0.check.mjs
import assert from "node:assert";
Object.assign(process.env, { NEXT_PUBLIC_AUTH0_DOMAIN: "https://t.auth0.com/", NEXT_PUBLIC_AUTH0_CLIENT_ID: "cid", NEXT_PUBLIC_AUTH0_AUDIENCE: "aud", NEXT_PUBLIC_BASE_PATH: "/lab/glassbox" });
const store = new Map();
globalThis.sessionStorage = { setItem: (k, v) => store.set(k, v), getItem: (k) => store.get(k) ?? null, removeItem: (k) => store.delete(k) };
let went, sent;
globalThis.window = { location: { origin: "https://site.test", assign: (u) => (went = new URL(u)) } };
globalThis.fetch = async (url, o) => ((sent = { url, body: o.body }), { ok: true, json: async () => ({ access_token: "AT" }) });
const m = await import("../lib/auth0.ts");
await m.startAuth0Login();
assert.equal(went.origin, "https://t.auth0.com");
assert.equal(went.searchParams.get("redirect_uri"), "https://site.test/lab/glassbox/auth0/callback/");
assert.equal(went.searchParams.get("code_challenge_method"), "S256");
const state = went.searchParams.get("state");
await assert.rejects(m.finishAuth0Login("?code=c&state=wrong"));
assert.equal(sent, undefined);
// ...and the stray callback did not consume the real login:
assert.equal(await m.finishAuth0Login(`?code=c&state=${went.searchParams.get("state")}`), "AT");
const { createHash } = await import("node:crypto");
assert.equal(createHash("sha256").update(sent.body.get("code_verifier")).digest("base64url"), went.searchParams.get("code_challenge"));
assert.equal(sent.body.get("client_secret"), null);
await m.startAuth0Login();
assert.notEqual(state, went.searchParams.get("state"));
console.log("auth0.ts self-check OK");
