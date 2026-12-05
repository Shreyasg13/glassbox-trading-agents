"use client";
import { useParams } from "next/navigation";

/** A dynamic route param that also works in a static export, where the prerendered page has the placeholder "_" and the real value is only in the URL. */
export function useRouteParam(name: string): string {
  const value = (useParams() as Record<string, string>)[name];
  if (value !== "_" || typeof window === "undefined") return value;
  // The Pages 404 fallback sends deep links to the placeholder page with the real value in ?__v=
  const fromQuery = new URLSearchParams(window.location.search).get("__v");
  if (fromQuery) return fromQuery;
  const seg = window.location.pathname.split("/").filter(Boolean);
  return decodeURIComponent(seg[seg.length - 1] ?? "_");
}

export function useRouteId(): { id: string } {
  return { id: useRouteParam("id") };
}
