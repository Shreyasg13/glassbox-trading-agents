export type ConcernId = "ai-verify" | "influencers" | "volatility" | "retirement";

export type OnboardingState = {
  concerns: ConcernId[];
  tickers: string[];
  alertTypes: {
    crisis: boolean;
    weeklyReport: boolean;
    scoreChanges: boolean;
    marketEvents: boolean;
  };
  delivery: string[];
  email: string;
  phone: string;
  frequency: "realtime" | "daily" | "weekly";
  threshold: number; // 1..5, mapped to ±0.5 .. ±2.5
};

export const initialOnboardingState: OnboardingState = {
  concerns: [],
  tickers: ["AAPL", "MSFT", "NVDA", "TSLA"],
  alertTypes: {
    crisis: true,
    weeklyReport: true,
    scoreChanges: true,
    marketEvents: false,
  },
  delivery: ["Email", "In-app"],
  email: "",
  phone: "",
  frequency: "realtime",
  threshold: 1,
};

export const STEP_LABELS = ["Your concern", "Portfolio", "First verify", "Alerts"] as const;

export const cleanPhone = (raw: string) => raw.replace(/[\s().-]/g, "");
export const emailOk = (raw: string) => /^[^@\s]+@[^@\s]+\.[A-Za-z]{2,}$/.test(raw.trim());
export const phoneOk = (raw: string) => /^\+[1-9]\d{7,14}$/.test(cleanPhone(raw));

/** True when every chosen delivery method has the detail it needs. */
export function contactsReady(s: OnboardingState): boolean {
  return (!s.delivery.includes("Email") || emailOk(s.email)) && (!s.delivery.includes("SMS") || phoneOk(s.phone));
}

export function thresholdLabel(step: number): string {
  const value = 0.5 + (step - 1) * 0.5;
  return `±${value.toFixed(1)}`;
}
