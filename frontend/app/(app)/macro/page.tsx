"use client";

import { CartesianGrid, Legend, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import data from "@/lib/macroData.json";

// Static snapshot of public FRED data (CPIAUCSL, CPILFESL, PCEPI, SP500), built by the site repo's scripts/inflation.mjs --json.
const last = <T,>(a: T[]) => a[a.length - 1];

function Panel({ title, note, children }: { title: string; note: string; children: React.ReactNode }) {
  return (
    <section style={{ marginBottom: 32 }}>
      <h2 style={{ fontSize: 18, margin: "0 0 4px" }}>{title}</h2>
      <p style={{ opacity: 0.7, fontSize: 13, margin: "0 0 8px" }}>{note}</p>
      <div style={{ width: "100%", height: 260 }}>
        <ResponsiveContainer>{children as React.ReactElement}</ResponsiveContainer>
      </div>
    </section>
  );
}

export default function MacroPage() {
  const inf = last(data.inflation), rsi = last(data.rsi), ratio = last(data.ratio);
  return (
    <main style={{ padding: 24, maxWidth: 900, margin: "0 auto" }}>
      <h1 style={{ fontSize: 24, marginBottom: 4 }}>Macro: inflation, RSI and index ratio</h1>
      <p style={{ opacity: 0.7, fontSize: 13 }}>
        Public FRED data. Latest: CPI {inf.cpi}% · core {inf.core}% · PCE {inf.pce}% ({inf.d}); S&amp;P 500 RSI(14) {rsi.rsi} ({rsi.d}); S&amp;P/CPI ratio {ratio.ratio}.
        Educational, not investment advice.
      </p>
      <Panel title="US inflation, year over year (%)" note="CPI, core CPI (ex food and energy) and PCE price index; dashed line is 2%.">
        <LineChart data={data.inflation}>
          <CartesianGrid strokeOpacity={0.15} />
          <XAxis dataKey="d" minTickGap={60} />
          <YAxis unit="%" />
          <Tooltip />
          <Legend />
          <ReferenceLine y={2} strokeDasharray="4 4" />
          <Line dataKey="cpi" name="CPI" dot={false} stroke="var(--c-red)" />
          <Line dataKey="core" name="Core CPI" dot={false} stroke="var(--c-blue)" />
          <Line dataKey="pce" name="PCE" dot={false} stroke="var(--c-t2)" />
        </LineChart>
      </Panel>
      <Panel title="S&P 500 RSI(14)" note="Wilder RSI on daily closes; above 70 overbought, below 30 oversold by convention.">
        <LineChart data={data.rsi}>
          <CartesianGrid strokeOpacity={0.15} />
          <XAxis dataKey="d" minTickGap={60} />
          <YAxis domain={[0, 100]} />
          <Tooltip />
          <ReferenceLine y={70} strokeDasharray="4 4" />
          <ReferenceLine y={30} strokeDasharray="4 4" />
          <Line dataKey="rsi" name="RSI" dot={false} stroke="var(--c-teal)" />
        </LineChart>
      </Panel>
      <Panel title="S&P 500 / CPI ratio" note="Monthly average index divided by CPI, indexed to 100 at the first month: the index in real terms.">
        <LineChart data={data.ratio}>
          <CartesianGrid strokeOpacity={0.15} />
          <XAxis dataKey="d" minTickGap={60} />
          <YAxis />
          <Tooltip />
          <Line dataKey="ratio" name="Ratio" dot={false} stroke="var(--c-gold)" />
        </LineChart>
      </Panel>
    </main>
  );
}
