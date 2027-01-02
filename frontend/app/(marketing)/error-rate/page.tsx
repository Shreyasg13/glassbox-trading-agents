"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { McpHowTo } from "@/components/McpHowTo";

type ErrorRate = {
  from: string | null;
  to: string | null;
  claims_checked: number;
  claims_failed: number;
  error_rate: number | null;
  claims_stale: number;
  runs_checked: number;
  runs_with_narrative_check: number;
  days: { date: string; checked: number; failed: number }[];
  failures_by_check: { check_type: string; failures: number }[];
  sentences?: { runs: number; numbers_checked: number; numbers_not_found: number };
};

const pct = (x: number | null) => (x == null ? "–" : `${(x * 100).toFixed(2)}%`);
const num = (x: number) => x.toLocaleString("en-US");

/** The public error rate: how often a number the committee used failed its check against the stored source. */
export default function ErrorRatePage() {
  const q = useQuery({ queryKey: ["public-error-rate"], queryFn: () => apiFetch<ErrorRate>("/api/public/error-rate"), retry: 1 });
  const d = q.data;
  // days arrive newest first
  const firstBad = d ? d.days.findIndex((x) => x.failed > 0) : -1;
  const cleanRun = d ? (firstBad === -1 ? d.days.length : firstBad) : 0;
  return (
    <section className="mx-auto max-w-[860px] px-sp6 py-sp10">
      <h1 className="text-[34px] leading-tight text-t1">How often we get a number wrong</h1>
      <p className="mt-sp3 max-w-[60ch] text-[15px] text-t2">
        Before the committee&rsquo;s research is stored, each figure it used is checked against a saved copy of the source.
        This page counts the figures that failed, including on bad days.
      </p>
      {q.isPending && <p className="mt-sp6 text-t3">Loading…</p>}
      {q.isError && <p className="mt-sp6 text-red">The numbers are not available right now.</p>}
      {d && (
        <>
          <dl className="mt-sp6 grid grid-cols-1 gap-sp4 sm:grid-cols-3">
            {[
              ["Error rate", pct(d.error_rate), `${num(d.claims_failed)} of ${num(d.claims_checked)} figures failed`],
              ["Out-of-date figures", num(d.claims_stale), "older than their freshness window; counted separately, not as errors"],
              ["Report summaries checked", num(d.runs_with_narrative_check), `of ${num(d.runs_checked)} research runs`],
            ].map(([label, value, note]) => (
              <div key={label} className="glass-panel p-sp5">
                <dt className="text-[13px] text-t3">{label}</dt>
                <dd className="text-[34px] font-semibold leading-tight text-t1">{value}</dd>
                <dd className="text-[12.5px] text-t3">{note}</dd>
              </div>
            ))}
          </dl>

          {d.sentences && d.sentences.numbers_checked > 0 && (
            <div className="glass-panel mt-sp4 p-sp5">
              <h2 className="text-[18px] text-t1">Numbers in the written sentences</h2>
              <p className="mt-sp2 text-[14px] text-t2">
                <b>{num(d.sentences.numbers_not_found)} of {num(d.sentences.numbers_checked)}</b> numbers the AI analysts wrote
                ({pct(d.sentences.numbers_not_found / d.sentences.numbers_checked)}) are not in the data they were given,
                across {num(d.sentences.runs)} research runs. Nothing is removed; they are counted here.
              </p>
            </div>
          )}

          {cleanRun > 1 && (
            <p className="mt-sp5 text-[16px] text-t1">
              <b>{cleanRun} committee days in a row</b> with no failed figure.
            </p>
          )}
          <p className="mt-sp3 text-[14px] text-t2">
            Want to follow your own idea? <Link href="/agents" className="font-semibold text-teal">Build your own committee</Link> and watch its paper record.
          </p>

          <h2 className="mt-sp8 text-[22px] text-t1">What this does and does not cover</h2>
          <ul className="mt-sp3 list-disc pl-sp5 text-[14px] text-t2">
            <li>Covered: the numbers in each daily committee run{d.from ? `, ${d.from} to ${d.to}` : ""}.</li>
            <li>Sentences: a number passes if the same figure is anywhere in the analyst&rsquo;s data, so a figure used for the wrong thing is not caught. Whole numbers up to 10 and years are skipped.</li>
            <li>Not covered: the opinions, the reasoning, and whether a buy or sell call turns out right.</li>
          </ul>

          {d.failures_by_check.length > 0 && (
            <>
              <h2 className="mt-sp8 text-[22px] text-t1">Which checks failed</h2>
              <ul className="mt-sp3 text-[14px] text-t2">
                {d.failures_by_check.map((f) => (
                  <li key={f.check_type} className="flex justify-between border-b border-border py-sp2">
                    <span>{f.check_type.replace(/_/g, " ")}</span>
                    <span className="mono">{num(f.failures)}</span>
                  </li>
                ))}
              </ul>
            </>
          )}

          <h2 className="mt-sp8 text-[22px] text-t1">Day by day</h2>
          <table className="mt-sp3 w-full text-left text-[14px]">
            <thead className="text-t3">
              <tr>
                <th scope="col" className="py-sp2 font-semibold">Date</th>
                <th scope="col" className="py-sp2 text-right font-semibold">Checked</th>
                <th scope="col" className="py-sp2 text-right font-semibold">Failed</th>
                <th scope="col" className="py-sp2 text-right font-semibold">Error rate</th>
              </tr>
            </thead>
            <tbody className="mono text-t2">
              {d.days.map((x) => (
                <tr key={x.date} className="border-t border-border">
                  <td className="py-sp2">{x.date}</td>
                  <td className="py-sp2 text-right">{num(x.checked)}</td>
                  <td className={`py-sp2 text-right ${x.failed ? "text-red" : ""}`}>{num(x.failed)}</td>
                  <td className="py-sp2 text-right">{pct(x.checked ? x.failed / x.checked : null)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
      <div className="mt-sp10">
        <McpHowTo />
      </div>
    </section>
  );
}
