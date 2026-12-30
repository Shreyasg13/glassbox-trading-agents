"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ApiError, apiFetch } from "@/lib/api";

type User = { username: string; email: string | null; role: string; created_at: string; last_login: string | null; last_active: string; last_action: string | null; api_keys: number };

const FILTERS = [
  { id: "all", label: "All", days: 0, field: "last_active" },
  { id: "new", label: "New, 7 days", days: 7, field: "created_at" },
  { id: "a1", label: "Active, 24 hours", days: 1, field: "last_active" },
  { id: "a7", label: "Active, 7 days", days: 7, field: "last_active" },
  { id: "a30", label: "Active, 30 days", days: 30, field: "last_active" },
  { id: "idle", label: "Idle 30+ days", days: -30, field: "last_active" },
] as const;

const when = (v: string | null) => (v ? v.slice(0, 16).replace("T", " ") : "never");

/** Admin: every account, searchable, filtered by recent activity. */
export function UserList({ token }: { token: string }) {
  const q = useQuery({ queryKey: ["admin-users"], queryFn: () => apiFetch<{ total: number; users: User[] }>("/api/admin/analytics/users", { token }), refetchInterval: 60_000, retry: false });
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["id"]>("all");
  const f = FILTERS.find((x) => x.id === filter)!;
  const cut = new Date(Date.now() - Math.abs(f.days) * 86_400_000).toISOString();
  const needle = search.trim().toLowerCase();
  const rows = (q.data?.users ?? []).filter(
    (u) =>
      (!needle || `${u.username} ${u.email ?? ""}`.toLowerCase().includes(needle)) &&
      (f.days === 0 || (f.days > 0 ? u[f.field] >= cut : u[f.field] < cut)),
  );
  return (
    <section className="glass-panel p-sp4" aria-label="Accounts">
      <h2 className="text-[15px] font-bold text-t1">
        Users {q.data && <span className="text-[11px] font-normal text-t3">{rows.length} of {q.data.total}</span>}
      </h2>
      <div className="mt-sp3 flex flex-wrap items-center gap-sp2">
        <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name or email" aria-label="Search users"
          className="min-w-0 flex-1 rounded-r1 border border-border bg-bg2 px-sp3 py-sp2 text-[13px] text-t1" />
        <div className="flex flex-wrap gap-1" role="group" aria-label="Filter by activity">
          {FILTERS.map((x) => (
            <button key={x.id} type="button" onClick={() => setFilter(x.id)} aria-pressed={filter === x.id}
              className={`rounded-r1 border px-sp3 py-1 text-[12px] ${filter === x.id ? "border-teal/60 bg-teal-dim text-teal" : "border-border text-t3"}`}>{x.label}</button>
          ))}
        </div>
      </div>
      {q.isPending && <p className="mt-sp2 text-[12px] text-t3">Loading…</p>}
      {q.isError && <p className="mt-sp2 text-[12px] text-red">{q.error instanceof ApiError ? q.error.message : "Could not load users."}</p>}
      {q.data && rows.length === 0 && <p className="mt-sp2 text-[12px] text-t3">No users match.</p>}
      <div className="mt-sp3 max-h-[480px] overflow-auto">
        <table className="w-full whitespace-nowrap text-left text-[12px]">
          <thead className="text-t3">
            <tr>{["Name", "Email", "Role", "Signed up (UTC)", "Last sign-in", "Last activity", "Last action", "API keys"].map((h) => <th key={h} className="pr-sp3">{h}</th>)}</tr>
          </thead>
          <tbody className="[&_td]:pr-3">
            {rows.map((u) => (
              <tr key={u.username} className="border-t border-border text-t2">
                <td className="py-1 text-t1">{u.username}</td>
                <td>{u.email ?? "not given"}</td>
                <td>{u.role}</td>
                <td className="mono">{u.created_at.slice(0, 10) || "n/a"}</td>
                <td className="mono">{when(u.last_login)}</td>
                <td className="mono">{when(u.last_active || null)}</td>
                <td>{u.last_action ?? "none"}</td>
                <td className="mono">{u.api_keys}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
