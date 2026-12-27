"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { finishAuth0Login } from "@/lib/auth0";
import { postLoginRedirect } from "@/lib/glassboxGuide";
import type { Role } from "@/lib/types";

/** Where Auth0 redirects back to: swaps the code for the app's own session. */
export default function Auth0CallbackPage() {
  const { completeOAuth } = useAuth();
  const router = useRouter();
  const handled = useRef(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (handled.current) return;
    handled.current = true;

    (async () => {
      try {
        const auth0Token = await finishAuth0Login(window.location.search);
        const res = await apiFetch<{ access_token: string; role: Role }>("/auth/auth0", { method: "POST", token: auth0Token });
        router.replace(postLoginRedirect(completeOAuth(res.access_token, res.role)));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Sign-in failed");
      }
    })();
  }, [completeOAuth, router]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-sp3">
      <p className={error ? "text-[13px] font-semibold text-red" : "text-[13px] text-t3"} role="status">
        {error ?? "Signing you in…"}
      </p>
      {error && (
        <Link href="/login" className="text-[12px] font-semibold text-teal hover:underline">
          Back to sign in
        </Link>
      )}
    </div>
  );
}
