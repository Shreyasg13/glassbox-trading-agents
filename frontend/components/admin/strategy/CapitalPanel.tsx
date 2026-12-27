"use client";

import { useRef, useState } from "react";
import type { CapitalRow, StrategyCurves } from "@/lib/types";
import { MultiCurveChart } from "@/components/charts/MultiCurveChart";
import { Section, Th, WrapperToggle, inWrapper, money, pct, plainPct, tone, type Wrapper } from "./shared";

const days = (n: number | null | undefined) => (n === null || n === undefined ? "—" : n >= 365 ? `${(n / 365).toFixed(1)} yr` : `${Math.round(n)} d`);
const shortName = (n: string) => n.replace(" on all symbols", "").replace(" buy & hold", "").replace("Engine in a tax-sheltered account", "Engine (sheltered)").replace("Placebo in a tax-sheltered account", "Placebo (sheltered)").replace("Trend filter in a tax-sheltered account", "Trend (sheltered)").replace("Volatility-targeted in a tax-sheltered account", "Vol-target (sheltered)");

function StrategyScatter({ rows }: { rows: CapitalRow[] }) {
  const [[yaw, pitch], setAngles] = useState([0.65, 0.45]);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const [hover, setHover] = useState<string>();
  const [focus, setFocus] = useState<string>();
  const rotate = (dx: number, dy: number) =>
    setAngles(([a, b]) => [a + dx, Math.max(-1.4, Math.min(1.4, b + dy))]);
  const axes = [
    ["X", "Max drawdown", "max_drawdown"],
    ["Y", "Total return", "total_return"],
    ["Z", "Sharpe", "sharpe"],
  ] as const;
  const points = rows.filter((r) => axes.every(([, , key]) => Number.isFinite(r[key])));
  if (!points.length) return <p>No strategies with all three metrics.</p>;
  const scales = axes.map(([, , key]) => {
    const values = points.map((r) => r[key]);
    const min = Math.min(...values), max = Math.max(...values);
    return (r: CapitalRow) => min === max ? 0 : 2 * (r[key] - min) / (max - min) - 1;
  });
  function project([x, y, z]: number[]) {
    const depth = x * Math.sin(yaw) + z * Math.cos(yaw);
    return {
      x: 95 * (x * Math.cos(yaw) - z * Math.sin(yaw)),
      y: 95 * (depth * Math.sin(pitch) - y * Math.cos(pitch)),
      depth: depth * Math.cos(pitch) + y * Math.sin(pitch),
    };
  }
  const origin = project([-1, -1, -1]);
  const active = points.find((r) => r.id === (hover ?? focus));
  const details = (r: CapitalRow) =>
    `${r.name} · Max drawdown ${pct(r.max_drawdown)} · Total return ${pct(r.total_return)} · Sharpe ${r.sharpe.toFixed(2)}`;
  return (
    <Section title="Strategy comparison in 3D" note="Drag or use arrow keys to rotate. Hover or tab to a point for details. The table below lists all strategies.">
      <svg viewBox="-200 -200 400 400" className="mx-auto w-full max-w-[400px] touch-none select-none cursor-grab active:cursor-grabbing text-t2"
        role="group" aria-label="Strategy scatter plot. Rotate with arrow keys." tabIndex={0}
        onKeyDown={(e) => {
          const dx = Number(e.key === "ArrowRight") - Number(e.key === "ArrowLeft");
          const dy = Number(e.key === "ArrowDown") - Number(e.key === "ArrowUp");
          if (!dx && !dy) return;
          e.preventDefault();
          rotate(dx * 0.12, dy * 0.12);
        }}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerMove={(e) => {
          if (!drag.current || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
          rotate((e.clientX - drag.current.x) / 100, (e.clientY - drag.current.y) / 100);
          drag.current = { x: e.clientX, y: e.clientY };
        }}
        onLostPointerCapture={() => { drag.current = null; }}
      >
        {axes.map(([letter], i) => {
          const end = project(axes.map((_, j) => i === j ? 1 : -1));
          const label = project(axes.map((_, j) => i === j ? 1.23 : -1));
          return (
            <g key={letter}>
              <line x1={origin.x} y1={origin.y} x2={end.x} y2={end.y} stroke="currentColor" />
              <text x={label.x} y={label.y} fill="currentColor" textAnchor="middle" dominantBaseline="middle">{letter}</text>
            </g>
          );
        })}
        {points.map((r) => {
          const p = project(scales.map((scale) => scale(r)));
          return (
            <circle key={r.id} cx={p.x} cy={p.y} r={active === r ? 10 : 6 + p.depth}
              className="fill-teal stroke-bg1 focus:stroke-t1" strokeWidth={2}
              tabIndex={0} role="img" aria-label={details(r)}
              onPointerEnter={() => setHover(r.id)} onPointerLeave={() => setHover(undefined)}
              onFocus={() => setFocus(r.id)} onBlur={() => setFocus(undefined)} />
          );
        })}
      </svg>
      <div className="text-center text-[12px] text-t2">
        {axes.map(([letter, name]) => `${letter} — ${name}`).join(" · ")}
        <p className="mt-sp2 min-h-[3em] font-semibold text-t1">{active && details(active)}</p>
      </div>
    </Section>
  );
}

/** Capital results of the reference strategies, kept apart by account type. Taxable: judged AFTER an
 * estimated tax, wash-sale rule included. Tax-sheltered (IRA / 401k / Roth-style): trading is untaxed, so
 * the pre-tax result is the result. The same strategy can rank differently in each. */
export function CapitalPanel({ rows, curves, tax }: { rows: CapitalRow[]; curves: StrategyCurves; tax: { short_term: number; long_term: number } }) {
  const [wrapper, setWrapper] = useState<Wrapper>("taxable");
  const passive = (r: CapitalRow) => r.strategy === "static_hold" || r.strategy === "cash";
  // in the sheltered view the active strategies come first and the passive yardsticks after them
  const view = rows.filter((r) => inWrapper(r, wrapper)).sort((a, b) => (wrapper === "sheltered" ? Number(passive(a)) - Number(passive(b)) : 0));
  const series = view.filter((r) => curves[r.id]).map((r) => ({ id: r.id, label: shortName(r.name), curve: curves[r.id] }));
  const taxable = wrapper === "taxable";
  const by = (id: string) => rows.find((r) => r.id === id);
  const engine = by("ctl_engine");
  const aware = by("ctl_taxaware");
  const ira = by("ctl_engine_ira");
  const spy = by("ctl_spy");

  return (
    <div className="flex flex-col gap-sp5">
      <WrapperToggle value={wrapper} onChange={setWrapper} />

      <Section
        title="Reference strategies, rebased to 100"
        note="Left of the dashed line is the in-sample backtest; right of it is live paper trading — the only out-of-sample evidence. Curves are before tax; the tax view is in the table."
      >
        <MultiCurveChart series={series} />
      </Section>

      <StrategyScatter key={wrapper} rows={view} />

      <Section
        title={taxable ? "Taxable account — capital, risk and tax" : "Tax-sheltered account — capital and risk"}
        note={
          taxable
            ? `Estimated tax on realised gains (short-term ${plainPct(tax.short_term)}, long-term ${plainPct(tax.long_term)} assumed, no carry-forward), with the 30-day wash-sale rule applied. Not tax advice. An unrealised gain is not taxed until you sell.`
            : "Inside an IRA / 401k / Roth-style account realised gains are not taxed and the wash-sale rule does not apply, so what matters is the pre-tax result and trading costs. Buy-and-hold and cash owe no tax anywhere, so they stay as the yardstick."
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px]">
            <caption className="sr-only">Strategy comparison — Total is total return and Worst drop is max drawdown.</caption>
            <thead>
              <tr>
                <Th>Strategy</Th>
                <Th right>Equity</Th>
                <Th right>Total</Th>
                <Th right>Live</Th>
                <Th right>Worst drop</Th>
                <Th right>Sharpe</Th>
                <Th right>Turnover / yr</Th>
                {taxable ? (
                  <>
                    <Th right>Avg hold</Th>
                    <Th right>Est. tax</Th>
                    <Th right>After tax</Th>
                    <Th right>If sold today</Th>
                    <Th right>Tax drag</Th>
                    <Th right>Held back</Th>
                    <Th right>Wash-sale deferrals</Th>
                  </>
                ) : (
                  <Th right>Costs</Th>
                )}
              </tr>
            </thead>
            <tbody>
              {view.map((r) => (
                <tr key={r.id} className="border-t border-border text-[12px]">
                  <td className="px-sp3 py-sp2 font-semibold text-t1">{r.name}</td>
                  <td className="mono px-sp3 py-sp2 text-right text-t1">{money(r.equity)}</td>
                  <td className={`mono px-sp3 py-sp2 text-right font-semibold ${tone(r.total_return)}`}>{pct(r.total_return)}</td>
                  <td className={`mono px-sp3 py-sp2 text-right ${tone(r.live_return)}`}>{r.live_days ? `${pct(r.live_return)} · ${r.live_days}d` : "—"}</td>
                  <td className="mono px-sp3 py-sp2 text-right text-red">{pct(r.max_drawdown)}</td>
                  <td className="mono px-sp3 py-sp2 text-right text-t1">{r.sharpe.toFixed(2)}</td>
                  <td className="mono px-sp3 py-sp2 text-right text-t3">{r.turnover.toFixed(2)}×</td>
                  {taxable ? (
                    <>
                      <td className="mono px-sp3 py-sp2 text-right text-t3">{days(r.avg_holding_days)}</td>
                      <td className="mono px-sp3 py-sp2 text-right text-t3">{r.tax_tracked && r.est_tax !== null ? money(r.est_tax) : "—"}</td>
                      <td className={`mono px-sp3 py-sp2 text-right font-semibold ${tone(r.after_tax_return)}`}>{r.tax_tracked ? pct(r.after_tax_return) : "—"}</td>
                      <td className={`mono px-sp3 py-sp2 text-right font-semibold ${tone(r.after_tax_liquidated_return)}`} title="After tax if every open position were sold today: also taxes the unrealised gains">{r.tax_tracked ? pct(r.after_tax_liquidated_return) : "—"}</td>
                      <td className="mono px-sp3 py-sp2 text-right text-red">{r.tax_tracked && r.tax_drag !== null ? pct(-r.tax_drag) : "—"}</td>
                      <td className="mono px-sp3 py-sp2 text-right text-t3" title="Sells the tax-aware engine deferred to avoid realising a short-term gain">{r.deferred_sells ? `${r.deferred_sells}` : "—"}</td>
                      <td className="mono px-sp3 py-sp2 text-right text-t3" title="Cumulative losses deferred by the 30-day wash-sale rule (moved into the cost basis of the shares rebought). The same loss can be deferred repeatedly, so this can exceed the account size; it is churn, not a balance.">{r.wash_disallowed ? money(r.wash_disallowed) : "—"}</td>
                    </>
                  ) : (
                    <td className="mono px-sp3 py-sp2 text-right text-t3">{money(r.cost_paid)}</td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {taxable && rows.some((r) => !r.tax_tracked) && (
          <p className="mt-sp2 text-[11px] text-gold">Some accounts have no tax data yet; run the verified rebuild (python -m app.scripts.run_paper_cycle --rebuild --apply).</p>
        )}

        {taxable && engine && aware && engine.tax_tracked && aware.tax_tracked && (
          <p className="mt-sp3 text-[12px] leading-snug text-t2">
            <b className="text-t1">Tax-aware vs plain engine.</b> Before tax {pct(aware.total_return)} vs {pct(engine.total_return)}. After realised tax <b className={tone((aware.after_tax_return ?? 0) - (engine.after_tax_return ?? 0))}>{pct(aware.after_tax_return)}</b> vs {pct(engine.after_tax_return)};
            if everything were sold today (which also taxes gains not yet realised) <b className={tone((aware.after_tax_liquidated_return ?? 0) - (engine.after_tax_liquidated_return ?? 0))}>{pct(aware.after_tax_liquidated_return)}</b> vs {pct(engine.after_tax_liquidated_return)}.
            It turned over {aware.turnover.toFixed(1)}× vs {engine.turnover.toFixed(1)}× a year.
            {spy && spy.tax_tracked && <> Holding the market: {pct(spy.after_tax_return)} untaxed so far, {pct(spy.after_tax_liquidated_return)} if sold today.</>} Parameters were set in advance, not tuned to this history, and this is still a backtest.
          </p>
        )}
        {!taxable && ira && engine && spy && (
          <p className="mt-sp3 text-[12px] leading-snug text-t2">
            <b className="text-t1">Where it should live.</b> The active engine returned {pct(ira.total_return)} in a sheltered account but only {pct(engine.after_tax_liquidated_return)} after tax (if sold today) in a taxable one; holding the market returns {pct(spy.total_return)} in either.
            Whatever edge the active strategy has is worth most where tax cannot take a share of it.
          </p>
        )}
      </Section>
    </div>
  );
}
