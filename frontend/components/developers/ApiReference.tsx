"use client";

import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";

type Op = { summary?: string; description?: string; parameters?: { name: string; in: string; required?: boolean }[] };
type Spec = { paths: Record<string, Record<string, Op>> };

const SCOPED = ["portfolio", "stance", "committee-record", "custom-agents", "agent-subscriptions", "track-record", "notifications", "digest"];

/** Only what an outside developer can call: the token swap, reads with a key, and public reads. Admin routes are never listed. */
function group(path: string, method: string): string | null {
  if (path === "/auth/token") return "Get a token";
  if (method !== "get") return null;
  if (SCOPED.some((s) => path === `/api/me/${s}` || path.startsWith(`/api/me/${s}/`))) return "Your data (token required)";
  if (path.startsWith("/api/public/")) return "Public data (no token)";
  return null;
}

export function ApiReference() {
  const q = useQuery({ queryKey: ["openapi"], queryFn: () => apiFetch<Spec>("/api/openapi.json"), staleTime: 3_600_000, retry: false });
  const groups: Record<string, { method: string; path: string; op: Op }[]> = {};
  for (const [path, ops] of Object.entries(q.data?.paths ?? {}))
    for (const [method, op] of Object.entries(ops)) {
      const g = group(path, method);
      if (g) (groups[g] ??= []).push({ method, path, op });
    }

  return (
    <section aria-label="API reference">
      <h2 className="text-[18px] text-t1">API reference</h2>
      {q.isPending && <p className="mt-sp2 text-[13px] text-t3">Loading…</p>}
      {q.isError && <p className="mt-sp2 text-[13px] text-red">Could not load the API reference.</p>}
      {Object.entries(groups).sort().map(([name, rows]) => (
        <div key={name} className="mt-sp3">
          <h3 className="text-[10px] font-bold uppercase tracking-wider text-t3">{name}</h3>
          <ul className="mt-1 flex flex-col gap-1">
            {rows.map(({ method, path, op }) => (
              <li key={method + path} className="rounded-r2 border border-border bg-bg2">
                <details>
                  <summary className="flex cursor-pointer flex-wrap items-center gap-sp2 px-sp3 py-sp2">
                    <span className="mono rounded-r1 bg-teal-dim px-1.5 text-[11px] font-bold uppercase text-teal">{method}</span>
                    <code className="mono min-w-0 break-all text-[12px] text-t1">{path}</code>
                    <span className="text-[12px] text-t3">{op.summary}</span>
                  </summary>
                  <div className="border-t border-border px-sp3 py-sp2 text-[12px] text-t2">
                    <p className="whitespace-pre-line">{op.description || "No description."}</p>
                    {!!op.parameters?.length && (
                      <p className="mono mt-1 text-t3">{op.parameters.map((p) => `${p.name} (${p.in}${p.required ? ", required" : ""})`).join(" · ")}</p>
                    )}
                  </div>
                </details>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
