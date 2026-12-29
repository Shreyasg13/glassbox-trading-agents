"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/lib/auth";

type Experiment = { id: string; name: string; hypothesis: string; metric: string; pass_rule: string; status: string; created_at: string };
type Challenger = { source: string; calls: number; scored: number; agreement: number; brier: number | null; base_brier: number | null };
type Overview = { trials: number; experiments: Experiment[]; challengers: Challenger[] };

const FIELDS = [["name", "Name"], ["hypothesis", "Hypothesis"], ["metric", "Metric"], ["pass_rule", "Pass rule, fixed before it runs"]] as const;
const num = (x: number | null) => (x === null ? "–" : x.toFixed(3));

export default function ExperimentsPage() {
  const { token } = useAuth();
  const qc = useQueryClient();
  const api = <T,>(path: string, body?: unknown) =>
    apiFetch<T>(`/api/admin/experiments${path}`, { token: token ?? undefined, ...(body === undefined ? {} : { method: "POST", body: JSON.stringify(body) }) });
  const done = { onSuccess: () => qc.invalidateQueries({ queryKey: ["experiments"] }) };
  const { data, error } = useQuery({ queryKey: ["experiments"], queryFn: () => api<Overview>(""), enabled: !!token });
  const register = useMutation({ mutationFn: (b: Record<string, FormDataEntryValue>) => api("", b), ...done });
  const move = useMutation({ mutationFn: (v: { id: string; status: string; note: string }) => api(`/${v.id}/status`, { status: v.status, note: v.note }), ...done });
  const shadow = useMutation({ mutationFn: () => api("/shadow-run", {}) });
  const failed = error ?? register.error ?? move.error ?? shadow.error;

  return (
    <div className="flex flex-col gap-sp5">
      {failed && <p role="alert">{failed.message}</p>}
      <section>
        <h2 className="text-[15px] font-bold text-t1">Shadow challenger (no vote)</h2>
        <button type="button" className="btn btn-ghost px-sp3 py-1" disabled={shadow.isPending} onClick={() => shadow.mutate()}>Challenge the latest committee day</button>
        {shadow.isSuccess && <p className="text-t3">Started. Refresh in a few minutes; if nothing appears, the server log says why.</p>}
        <table className="w-full text-left text-[13px]">
          <thead><tr><th>Challenger</th><th>Calls</th><th>Scored</th><th>Agrees</th><th>Its error</th><th>Base-rate error</th></tr></thead>
          <tbody>{data?.challengers.map((c) => (
            <tr key={c.source}><td>{c.source}</td><td>{c.calls}</td><td>{c.scored}</td><td>{Math.round(c.agreement * 100)}%</td><td>{num(c.brier)}</td><td>{num(c.base_brier)}</td></tr>
          ))}</tbody>
        </table>
      </section>
      <section>
        <h2 className="text-[15px] font-bold text-t1">Experiment register: {data?.trials ?? 0} trials</h2>
        <form className="flex flex-col gap-sp2" onSubmit={(e) => {
          e.preventDefault();
          const form = e.currentTarget;
          register.mutate(Object.fromEntries(new FormData(form)), { onSuccess: () => form.reset() });
        }}>
          {FIELDS.map(([key, label]) => (
            <label key={key} className="text-[12.5px] text-t3">{label}
              <input name={key} required className="block w-full rounded-r2 border border-border bg-bg2/40 p-sp2 text-t1" />
            </label>
          ))}
          <button type="submit" className="btn btn-ghost self-start px-sp3 py-1" disabled={register.isPending}>Register</button>
        </form>
        <ul className="flex flex-col gap-sp2">{data?.experiments.map((x) => (
          <li key={x.id} className="rounded-r2 border border-border p-sp3 text-[13px]">
            <b className="text-t1">{x.name}</b> · {x.status} · {x.created_at.slice(0, 10)}
            <div>{x.hypothesis}</div>
            <div className="text-t3">Metric: {x.metric}. Passes if: {x.pass_rule}</div>
            {["running", "passed", "failed", "cut"].filter((s) => s !== x.status).map((s) => (
              <button key={s} type="button" className="btn btn-ghost px-sp2 py-0 text-[11.5px]" onClick={() => {
                const note = window.prompt(`Why mark "${x.name}" as ${s}?`);
                if (note) move.mutate({ id: x.id, status: s, note });
              }}>{s}</button>
            ))}
          </li>
        ))}</ul>
      </section>
    </div>
  );
}
