"use client";

import Link from "next/link";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth";
import { ApiError, apiFetch, apiUrl } from "@/lib/api";
import { McpHowTo } from "@/components/McpHowTo";

type ApiKey = { id: string; name: string; created_at: string; last4: string };

/** Personal API keys: a key is exchanged for a 15-minute token that can only read your own data. */
export default function DevelopersPage() {
  const { token } = useAuth();
  const qc = useQueryClient();
  const [name, setName] = useState("");
  const [fresh, setFresh] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const keys = useQuery({ queryKey: ["api-keys", token], queryFn: () => apiFetch<{ keys: ApiKey[] }>("/api/me/api-keys", { token: token! }), enabled: !!token });
  const refresh = () => qc.invalidateQueries({ queryKey: ["api-keys", token] });
  const fail = (e: unknown) => setError(e instanceof ApiError ? e.message : "That did not work. Try again.");
  const create = useMutation({
    mutationFn: () => apiFetch<ApiKey & { api_key: string }>("/api/me/api-keys", { method: "POST", token: token!, body: JSON.stringify({ name }) }),
    onSuccess: (r) => { setFresh(r.api_key); setName(""); setError(null); refresh(); },
    onError: fail,
  });
  const remove = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(apiUrl(`/api/me/api-keys/${id}`), { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) throw new ApiError(res.status, "The key could not be removed.");
    },
    onSuccess: () => { setFresh(null); setError(null); refresh(); },
    onError: fail,
  });

  if (!token)
    return (
      <p className="text-[14px] text-t2">
        <Link href="/signup" className="font-semibold text-teal">Create a free account</Link> or <Link href="/login" className="font-semibold text-teal">sign in</Link> to get an API key.
      </p>
    );

  const base = apiUrl("");
  return (
    <div className="flex max-w-[760px] flex-col gap-sp5">
      <div>
        <h1 className="text-[30px] leading-tight text-t1">API access</h1>
        <p className="mt-sp2 text-[13px] text-t3">Read your own GlassBox data from your own code. A key can never change anything, and you can remove it at any time.</p>
      </div>

      <form className="flex flex-wrap items-end gap-sp3" onSubmit={(e) => { e.preventDefault(); create.mutate(); }}>
        <label className="flex flex-col gap-sp1 text-[12px] font-semibold text-t3">
          Name for the new key
          <input className="input" value={name} maxLength={40} onChange={(e) => setName(e.target.value)} placeholder="e.g. my laptop" />
        </label>
        <button type="submit" className="btn btn-primary" disabled={!name.trim() || create.isPending}>Create key</button>
      </form>
      {error && <p role="alert" className="text-[12.5px] font-semibold text-red">{error}</p>}

      {fresh && (
        <div role="status" className="glass-panel p-sp4">
          <p className="text-[13px] font-bold text-t1">Copy this key now. It is not shown again.</p>
          <code className="mono mt-sp2 block break-all rounded-r2 border border-border bg-bg2 p-sp3 text-[12.5px] text-t1">{fresh}</code>
        </div>
      )}

      <ul className="flex flex-col">
        {keys.data?.keys.map((k) => (
          <li key={k.id} className="flex items-center justify-between gap-sp3 border-t border-border py-sp3 text-[13px]">
            <span className="text-t1">{k.name} <span className="mono text-t3">…{k.last4} · {k.created_at.slice(0, 10)}</span></span>
            <button type="button" className="btn btn-ghost text-[12px]" onClick={() => remove.mutate(k.id)} aria-label={`Remove key ${k.name}`}>Remove</button>
          </li>
        ))}
        {keys.data?.keys.length === 0 && <li className="text-[12.5px] text-t3">No keys yet.</li>}
      </ul>

      <div>
        <h2 className="text-[18px] text-t1">How to use it</h2>
        <pre className="mono mt-sp2 overflow-x-auto rounded-r2 border border-border bg-bg2 p-sp3 text-[12px] text-t2">{`# 1. Swap your key for a token (lasts 15 minutes)
curl -s -X POST ${base}/auth/token \\
  -H "Content-Type: application/json" \\
  -d '{"api_key":"gbk_..."}'

# 2. Read your data with the token
curl -s ${base}/api/me/portfolio \\
  -H "Authorization: Bearer <access_token>"`}</pre>
        <p className="mt-sp3 text-[13px] text-t3">
          You can read /api/me/portfolio, stance, committee-record, custom-agents, agent-subscriptions, track-record, notifications and digest. <a className="font-semibold text-teal" href={apiUrl("/api/docs")} target="_blank" rel="noopener noreferrer">All endpoints and their shapes</a>.
        </p>
      </div>

      <McpHowTo />
    </div>
  );
}
