"use client";

import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { GlassPanel } from "@/components/GlassPanel";
import { JobOutputPanel } from "@/components/admin/JobOutputPanel";
import { GuideAvatar } from "@/components/onboarding/GuideBubble";
import { GLASSBOX_GUIDE } from "@/lib/glassboxGuide";

type AgentSummary = {
  id: string;
  name: string;
  role: string;
  type: "deterministic" | "llm";
  enabled: boolean;
};

type AgentSubscriptions = { agent_ids: string[] };
type CustomAgent = { name: string; strategy: string };

const MAX_CUSTOM = 3;

/** The user's own committee members: a name and a strategy in plain words. */
type CommitteeRecordData = {
  from: string | null;
  to: string | null;
  lines: { id: string; name: string; value: number; return: number; trades: number }[];
  calls: { BUY?: number; SELL?: number; HOLD?: number };
  members: string[];
  chosen: boolean;
};

const RISKS = [
  ["conservative", "Careful (60% invested)"],
  ["moderate", "Balanced (80% invested)"],
  ["aggressive", "Bold (95% invested)"],
];

/** What the saved committee would have done on paper, next to the full committee and to ignoring signals. */
function CommitteeRecord({ token }: { token: string }) {
  const [risk, setRisk] = useState("moderate");
  const q = useQuery({
    queryKey: ["me-committee-record", token, risk],
    queryFn: () => apiFetch<CommitteeRecordData>(`/api/me/committee-record?risk=${risk}`, { token }),
    retry: 1,
  });
  const d = q.data;
  return (
    <GlassPanel>
      <div className="flex flex-wrap items-center justify-between gap-sp3">
        <h2 className="text-[16px] font-bold text-t1">Your committee&rsquo;s paper record</h2>
        <label className="text-[12.5px] text-t3">
          Risk{" "}
          <select value={risk} onChange={(e) => setRisk(e.target.value)} className="rounded-r2 border border-border bg-bg2 px-sp2 py-1 text-t1">
            {RISKS.map(([v, label]) => (
              <option key={v} value={v}>{label}</option>
            ))}
          </select>
        </label>
      </div>
      {q.isPending && <p className="mt-sp3 text-[12.5px] text-t3">Working it out…</p>}
      {q.isError && <p className="mt-sp3 text-[12.5px] text-red">The record is not available right now.</p>}
      {d && !d.from && <p className="mt-sp3 text-[12.5px] text-t3">No committee days are stored yet.</p>}
      {d?.from && (
        <>
          <table className="mt-sp3 w-full text-left text-[13px]">
            <thead className="text-t3">
              <tr>
                <th scope="col" className="py-sp2 font-semibold">$100,000 on paper</th>
                <th scope="col" className="py-sp2 text-right font-semibold">Now</th>
                <th scope="col" className="py-sp2 text-right font-semibold">Change</th>
                <th scope="col" className="py-sp2 text-right font-semibold">Trades</th>
              </tr>
            </thead>
            <tbody className="text-t2">
              {d.lines.map((l) => (
                <tr key={l.id} className="border-t border-border">
                  <th scope="row" className="py-sp2 font-semibold text-t1">{l.name}</th>
                  <td className="mono py-sp2 text-right">${Math.round(l.value).toLocaleString("en-US")}</td>
                  <td className={`mono py-sp2 text-right ${l.return < 0 ? "text-red" : ""}`}>{(l.return * 100).toFixed(1)}%</td>
                  <td className="mono py-sp2 text-right">{l.trades}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-sp3 text-[12px] leading-relaxed text-t3">
            {d.chosen ? `Members: ${d.members.join(", ")}.` : "No members saved yet, so this counts everyone."} Its calls: {d.calls.BUY ?? 0} buy,{" "}
            {d.calls.SELL ?? 0} sell, {d.calls.HOLD ?? 0} hold, from {d.from} to {d.to}. This recounts what each member said on the day, before the
            outcome was known; it is not a new debate. Agents you wrote yourself have no daily history, so they are not in it.
          </p>
        </>
      )}
    </GlassPanel>
  );
}

function OwnAgents({ token }: { token: string }) {
  const qc = useQueryClient();
  const [draft, setDraft] = useState<CustomAgent>({ name: "", strategy: "" });
  const { data, isError } = useQuery({
    queryKey: ["me-custom-agents", token],
    queryFn: () => apiFetch<{ agents: CustomAgent[] }>("/api/me/custom-agents", { token }),
  });
  const save = useMutation({
    mutationFn: (agents: CustomAgent[]) =>
      apiFetch<{ agents: CustomAgent[] }>("/api/me/custom-agents", { method: "PUT", body: JSON.stringify({ agents }), token }),
    onSuccess: (saved, sent) => {
      qc.setQueryData(["me-custom-agents", token], saved);
      if (sent.length > (data?.agents.length ?? 0)) setDraft({ name: "", strategy: "" });
    },
  });
  const agents = data?.agents ?? [];
  const valid = draft.name.trim().length > 0 && draft.strategy.trim().length >= 10;

  return (
    <GlassPanel variant="accent">
      <h2 className="mb-sp1 text-[15px] font-bold text-t1">Your own agents</h2>
      <p className="mb-sp4 text-[11.5px] text-t3">
        Add up to {MAX_CUSTOM} agents with your own strategy. They vote alongside the agents you chose above when you run a
        report. Do not include personal or account details.
      </p>
      <ul className="flex flex-col gap-sp2">
        {agents.map((a, i) => (
          <li key={i} className="flex items-start gap-sp3 rounded-r2 bg-panel px-sp3 py-sp2">
            <div className="min-w-0 flex-1">
              <div className="text-[13px] font-semibold text-t1">{a.name}</div>
              <div className="break-words text-[11px] text-t3">{a.strategy}</div>
            </div>
            <button type="button" className="text-[11.5px] font-semibold text-red hover:underline" disabled={save.isPending}
              onClick={() => save.mutate(agents.filter((_, j) => j !== i))}>
              Remove
            </button>
          </li>
        ))}
      </ul>
      {agents.length < MAX_CUSTOM && (
        <form className="mt-sp3 flex flex-col gap-sp2"
          onSubmit={(e) => { e.preventDefault(); if (valid) save.mutate([...agents, { name: draft.name.trim(), strategy: draft.strategy.trim() }]); }}>
          <input className="input" aria-label="Agent name" placeholder="Agent name, e.g. Dividend hunter" maxLength={40}
            value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
          <textarea className="input min-h-[90px]" aria-label="Strategy" maxLength={800}
            placeholder="Strategy in your own words, e.g. Prefer companies that raise dividends yearly and carry little debt."
            value={draft.strategy} onChange={(e) => setDraft({ ...draft, strategy: e.target.value })} />
          <button type="submit" className="btn btn-primary self-start" disabled={!valid || save.isPending || !data}>
            {save.isPending ? "Saving…" : "Add agent"}
          </button>
        </form>
      )}
      {(isError || save.isError) && (
        <p className="mt-sp2 text-[12px] font-semibold text-red">
          {save.error instanceof ApiError ? save.error.message : "Your own agents are not available right now."}
        </p>
      )}
    </GlassPanel>
  );
}

/**
 * Self-service agent subscriptions + "run my report" -- any logged-in
 * role (viewer or admin), unlike everything under /admin/* which is
 * admin-gated. Backs the "only my subscribed agents run my report"
 * feature (backend/app/routers/me.py): no subscription set means every
 * agent in the seeded committee runs (the same default behavior as
 * before this feature existed), same fallback convention the /dashboard
 * watchlist personalization already uses.
 */
export default function MyAgentsPage() {
  const { token } = useAuth();
  const qc = useQueryClient();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [hydrated, setHydrated] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [guideOpen, setGuideOpen] = useState(false);

  const { data: agents } = useQuery({
    queryKey: ["me-agents"],
    queryFn: () => apiFetch<AgentSummary[]>("/api/me/agents", { token: token ?? undefined }),
    enabled: !!token,
  });

  const { data: subscriptions } = useQuery({
    queryKey: ["me-agent-subscriptions", token],
    queryFn: () => apiFetch<AgentSubscriptions>("/api/me/agent-subscriptions", { token: token ?? undefined }),
    enabled: !!token,
  });

  // One-time hydration of local checkbox state once the real
  // subscription list arrives -- avoids clobbering in-progress edits
  // on every background refetch.
  useEffect(() => {
    if (subscriptions && !hydrated) {
      setSelected(new Set(subscriptions.agent_ids));
      setHydrated(true);
    }
  }, [subscriptions, hydrated]);

  const save = useMutation({
    mutationFn: () =>
      apiFetch<AgentSubscriptions>("/api/me/agent-subscriptions", {
        method: "PUT",
        body: JSON.stringify({ agent_ids: Array.from(selected) }),
        token: token ?? undefined,
      }),
    onSuccess: () => {
      setSaveError(null);
      qc.invalidateQueries({ queryKey: ["me-agent-subscriptions", token] });
      qc.invalidateQueries({ queryKey: ["me-committee-record", token] });
    },
    onError: (err) => setSaveError(err instanceof ApiError ? err.message : "Save failed"),
  });

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  if (!token) {
    return (
      <GlassPanel>
        <p className="text-[13px] text-t3">Sign in to manage which agents run your reports.</p>
      </GlassPanel>
    );
  }

  return (
    <div className="flex flex-col gap-sp5">
      <div>
        <h1 className="text-[18px] font-bold text-t1">Committee</h1>
        <p className="mt-sp1 text-[12.5px] text-t3">
          Choose which agents run when you generate a report. Leave everything unchecked to run the
          full committee (the default).
        </p>
      </div>

      <GlassPanel variant="accent">
        <div className="flex items-start justify-between gap-sp3 rounded-r2 border border-teal/20 bg-teal/[0.04] p-sp3">
          <div className="flex items-start gap-sp3">
            <GuideAvatar />
            <div>
              <div className="flex items-center gap-sp2">
                <span className="text-[13.5px] font-bold text-t1">{GLASSBOX_GUIDE.name}</span>
                <span className="flex items-center gap-1 text-[10.5px] font-semibold text-teal">
                  <span className="live-dot" /> ACTIVE
                </span>
              </div>
              <div className="text-[11px] font-semibold uppercase tracking-wide text-t3">
                {GLASSBOX_GUIDE.role}
              </div>
              <p className="mt-1 max-w-[440px] text-[12px] leading-relaxed text-t2">
                {GLASSBOX_GUIDE.description}
              </p>
              {guideOpen && (
                <p className="mt-sp2 rounded-r2 border border-border bg-bg2 p-sp3 text-[11.5px] leading-relaxed text-t3">
                  {GLASSBOX_GUIDE.name} explains scores, evidence, reports, and alerts -- it doesn&apos;t
                  trade or generate signals itself. Conversational Q&amp;A isn&apos;t built yet;
                  this panel is a placeholder for that, not a live chat.
                </p>
              )}
            </div>
          </div>
          <div className="flex shrink-0 flex-col items-end gap-sp2">
            <span className="rounded-r4 bg-teal-dim px-sp2 py-0.5 text-[9.5px] font-bold uppercase tracking-wide text-teal">
              System Agent
            </span>
            <button
              type="button"
              onClick={() => setGuideOpen((o) => !o)}
              className="text-[11.5px] font-semibold text-teal hover:underline"
            >
              {guideOpen ? "Close" : "Open →"}
            </button>
          </div>
        </div>

        <div className="mb-sp1 mt-sp5 text-[10px] font-bold uppercase tracking-wide text-t4">
          Your Committee Agents
        </div>
        <div className="flex flex-col gap-sp2">
          {(agents ?? []).map((a) => (
            <label
              key={a.id}
              className="flex cursor-pointer items-center gap-sp3 rounded-r2 bg-panel px-sp3 py-sp2"
            >
              <input
                type="checkbox"
                checked={selected.has(a.id)}
                onChange={() => toggle(a.id)}
                className="h-4 w-4"
              />
              <div className="flex-1">
                <div className="text-[13px] font-semibold text-t1">{a.name}</div>
                <div className="text-[11px] text-t3">{a.role}</div>
              </div>
              <span className="text-[10.5px] uppercase tracking-wide text-t4">{a.type}</span>
            </label>
          ))}
          {agents && agents.length === 0 && <p className="text-[13px] text-t3">No agents available yet.</p>}
        </div>

        <div className="mt-sp4 flex items-center gap-sp3">
          <button className="btn btn-primary" disabled={save.isPending} onClick={() => save.mutate()}>
            {save.isPending ? "Saving…" : "Save Subscriptions"}
          </button>
          {selected.size > 0 && (
            <span className="text-[12px] text-t3">{selected.size} agent(s) selected</span>
          )}
          {saveError && <span className="text-[12px] font-semibold text-red">{saveError}</span>}
        </div>
      </GlassPanel>

      <CommitteeRecord token={token} />

      <OwnAgents token={token} />

      <GlassPanel variant="accent">
        <h2 className="mb-sp1 text-[15px] font-bold text-t1">Run My Report</h2>
        <p className="mb-sp4 text-[11.5px] text-t3">
          Runs the Investment Committee orchestration using only your saved subscriptions above (or
          the full committee if you haven&apos;t saved any).
        </p>
        <JobOutputPanel
          startUrl="/api/me/run-report"
          jobStatusBasePath="/api/me/jobs"
          buildBody={(input) => ({ input })}
          inputPlaceholder="Which ticker should this report analyze? e.g. AAPL"
          runLabel="Run My Report"
          requireInput
        />
      </GlassPanel>

      <div>
        <div className="mb-sp2 text-[10px] font-bold uppercase tracking-wide text-t4">
          Future agents
        </div>
        <div className="grid grid-cols-2 gap-sp2 sm:grid-cols-3">
          {[
            { icon: "🔍", label: "Verify Agent" },
            { icon: "⚠", label: "Risk Agent" },
            { icon: "📑", label: "Reports Agent" },
          ].map((f) => (
            <div
              key={f.label}
              className="flex flex-col items-center gap-sp1 rounded-r2 border border-dashed border-border p-sp3 text-center opacity-50"
            >
              <span className="text-[16px]">{f.icon}</span>
              <span className="text-[11px] font-semibold text-t3">{f.label}</span>
              <span className="text-[9px] uppercase tracking-wide text-t4">Not built yet</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
