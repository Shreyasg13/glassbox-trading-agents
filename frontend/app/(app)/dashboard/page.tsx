import { SignalTicker, type Signal } from "@/components/SignalTicker";
import { DashboardWelcomeNote } from "@/components/onboarding/DashboardWelcomeNote";
import { StancePanel } from "@/components/dashboard/StancePanel";
import { DigestPanel } from "@/components/dashboard/DigestPanel";
import { PortfolioOverviewPanel, type HoldingsData } from "@/components/dashboard/PortfolioOverviewPanel";
import { AgentPerformancePanel, type AgentPerformance } from "@/components/dashboard/AgentPerformancePanel";
import { TrackComparisonPanel, type TrackAgentsData } from "@/components/dashboard/TrackComparisonPanel";
import { StressTestPanel } from "@/components/dashboard/StressTestPanel";
import { VerifySignalPanel } from "@/components/dashboard/VerifySignalPanel";
import { SectorAllocationChart } from "@/components/dashboard/SectorAllocationChart";
import { InsightsAlertsPanel } from "@/components/dashboard/InsightsAlertsPanel";
import { MyPortfolioPanel } from "@/components/dashboard/MyPortfolioPanel";
import { StatsBoard, type DailySummaryData, type PortfolioStatsData } from "@/components/dashboard/StatsBoard";
import { MissedOpportunitiesPanel, type RecentTrade } from "@/components/dashboard/MissedOpportunitiesPanel";
import { apiUrl } from "@/lib/api";

/**
 * Server-fetches the first snapshot so the ticker paints with real data
 * immediately instead of showing "Waiting for signals…" until the
 * WebSocket's first frame arrives (perf doc §2 — RSC prefetch for
 * live islands). The client component takes over from here via WS.
 */
async function getInitialSignals(): Promise<Signal[]> {
  try {
    const res = await fetch(apiUrl("/api/live-signals"), { cache: "no-store" });
    if (!res.ok) return [];
    const data: { signals?: Signal[] } = await res.json();
    return data.signals ?? [];
  } catch {
    return [];
  }
}

async function getHoldings(): Promise<HoldingsData | null> {
  try {
    const res = await fetch(apiUrl("/api/holdings"), { cache: "no-store" });
    if (!res.ok) return null;
    return (await res.json()) as HoldingsData;
  } catch {
    return null;
  }
}

async function getAgentPerformance(): Promise<AgentPerformance[]> {
  try {
    const res = await fetch(apiUrl("/api/agent-performance"), { cache: "no-store" });
    if (!res.ok) return [];
    return (await res.json()) as AgentPerformance[];
  } catch {
    return [];
  }
}

async function getTrackAgents(track: "track1" | "track2"): Promise<TrackAgentsData | null> {
  try {
    const res = await fetch(apiUrl(`/api/${track}/agents`), { cache: "no-store" });
    if (!res.ok) return null;
    return (await res.json()) as TrackAgentsData;
  } catch {
    return null;
  }
}

async function getDailySummary(): Promise<DailySummaryData | null> {
  try {
    const res = await fetch(apiUrl("/api/daily-summary"), { cache: "no-store" });
    if (!res.ok) return null;
    const data = (await res.json()) as Partial<DailySummaryData>;
    return typeof data.sharpe === "number" ? (data as DailySummaryData) : null;
  } catch {
    return null;
  }
}

async function getPortfolioStats(): Promise<PortfolioStatsData & { recent_trades: RecentTrade[] } | null> {
  try {
    const res = await fetch(apiUrl("/api/portfolio-stats"), { cache: "no-store" });
    if (!res.ok) return null;
    return (await res.json()) as PortfolioStatsData & { recent_trades: RecentTrade[] };
  } catch {
    return null;
  }
}

export default async function DashboardPage() {
  const [initialSignals, holdings, agentPerformance, track1, track2, dailySummary, portfolioStats] =
    await Promise.all([
      getInitialSignals(),
      getHoldings(),
      getAgentPerformance(),
      getTrackAgents("track1"),
      getTrackAgents("track2"),
      getDailySummary(),
      getPortfolioStats(),
    ]);

  return (
    <div className="flex flex-col gap-sp6">
      <DashboardWelcomeNote />
      <StancePanel />
      <MyPortfolioPanel />
      <VerifySignalPanel />
      <details>
        <summary className="min-h-[44px] cursor-pointer text-[15px] font-semibold text-t1">Get this page by email</summary>
        <div className="mt-sp3">
          <DigestPanel />
        </div>
      </details>
      <details>
        <summary className="min-h-[44px] cursor-pointer text-[15px] font-semibold text-t1">Signals, risk and more detail</summary>
        <div className="mt-sp3 grid grid-cols-1 gap-sp5 lg:grid-cols-3">
          <StatsBoard summary={dailySummary} stats={portfolioStats} />
          <SignalTicker initialSignals={initialSignals} />
          <PortfolioOverviewPanel initialData={holdings} />
          <StressTestPanel />
          <div className="lg:col-span-2">
            <AgentPerformancePanel data={agentPerformance} />
          </div>
          <SectorAllocationChart initialHoldings={holdings?.holdings ?? []} />
          <div className="lg:col-span-2">
            <InsightsAlertsPanel signals={initialSignals} />
          </div>
          <MissedOpportunitiesPanel
            signals={initialSignals}
            recentTrades={portfolioStats?.recent_trades ?? []}
            hasTradeHistory={portfolioStats?.has_trade_history ?? false}
          />
          <div className="lg:col-span-3">
            <TrackComparisonPanel track1={track1} track2={track2} />
          </div>
        </div>
      </details>
    </div>
  );
}
