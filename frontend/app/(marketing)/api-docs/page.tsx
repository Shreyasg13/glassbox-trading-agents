"use client";

import Link from "next/link";
import { ApiReference } from "@/components/developers/ApiReference";
import { McpHowTo } from "@/components/McpHowTo";
import { apiUrl } from "@/lib/api";

/** Public API docs: no sign-in needed to read them; a key is made on /developers. */
export default function ApiDocsPage() {
  return (
    <section className="mx-auto flex max-w-[860px] flex-col gap-sp6 px-sp6 py-sp10">
      <div>
        <h1 className="text-[34px] leading-tight text-t1">API and MCP docs</h1>
        <p className="mt-sp3 max-w-[60ch] text-[15px] text-t2">
          <Link className="font-semibold text-teal" href="/signup">Create an account</Link>, make a key on the{" "}
          <Link className="font-semibold text-teal" href="/developers">Developers page</Link>, then swap it for a 15-minute read-only token.
        </p>
        <pre className="mono mt-sp3 overflow-x-auto rounded-r2 border border-border bg-bg2 p-sp3 text-[12px] text-t2">{`curl -s -X POST ${apiUrl("/auth/token")} \\
  -H "Content-Type: application/json" -d '{"api_key":"gbk_..."}'

curl -s ${apiUrl("/api/me/portfolio")} -H "Authorization: Bearer <access_token>"`}</pre>
      </div>
      <ApiReference />
      <McpHowTo />
    </section>
  );
}
