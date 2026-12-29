"use client";

import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/lib/auth";

export default function LabPage() {
  const { token } = useAuth();
  const { data, error, isPending } = useQuery({
    queryKey: ["admin-lab"],
    queryFn: () => apiFetch<{ html: string }>("/api/admin/studio/lab", { token: token ?? undefined }),
    enabled: !!token,
  });
  if (error) return <p role="alert">{error.message}</p>;
  if (isPending) return <p>Loading…</p>;
  // scripts run, but in an opaque origin: the page cannot reach the app or the token
  return <iframe title="Science lab" sandbox="allow-scripts" srcDoc={data.html} className="h-[80vh] w-full rounded-r2 border border-border" />;
}
