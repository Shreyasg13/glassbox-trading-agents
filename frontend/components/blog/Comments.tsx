"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError, apiFetch } from "@/lib/api";

type Comment = { id: string; name: string; body: string; created_at: string };

const MAX = 1500;

/** Reader comments under a casebook post. Anonymous, plain text; links are rejected by the server. */
export function Comments({ day }: { day: string }) {
  const qc = useQueryClient();
  const key = ["casebook-comments", day];
  const path = `/api/public/casebook/${day}/comments`;
  const list = useQuery({ queryKey: key, queryFn: () => apiFetch<{ comments: Comment[] }>(path), retry: false });
  const [name, setName] = useState("");
  const [body, setBody] = useState("");
  const [website, setWebsite] = useState(""); // honeypot, kept off-screen
  const post = useMutation({
    mutationFn: () => apiFetch<Comment>(path, { method: "POST", body: JSON.stringify({ name, body, website }) }),
    onSuccess: () => {
      setBody("");
      qc.invalidateQueries({ queryKey: key });
    },
  });
  const comments = list.data?.comments ?? [];

  return (
    <section aria-labelledby="comments-h" className="mt-sp10 border-t border-border pt-sp6">
      <h2 id="comments-h" className="mb-sp4 text-[20px] font-extrabold text-t1">
        Discussion{comments.length > 0 && <span className="ml-2 text-[14px] font-normal text-t3">{comments.length}</span>}
      </h2>

      {list.isPending && <p className="text-[13px] text-t3">Loading comments…</p>}
      {list.isError && <p className="text-[13px] text-t3">Comments are unavailable right now.</p>}
      {list.data && comments.length === 0 && <p className="mb-sp4 text-[13px] text-t3">No comments yet. Be the first.</p>}

      <ul className="mb-sp6 flex flex-col gap-sp3">
        {comments.map((c) => (
          <li key={c.id} className="rounded-r2 bg-bg2 px-sp4 py-sp3">
            <div className="mb-1 text-[12px] text-t3">
              <span className="font-semibold text-t1">{c.name}</span> · {new Date(c.created_at).toLocaleDateString()}
            </div>
            <p className="whitespace-pre-wrap break-words text-[13.5px] leading-relaxed text-t1">{c.body}</p>
          </li>
        ))}
      </ul>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (body.trim().length >= 2) post.mutate();
        }}
        className="flex flex-col gap-sp3"
      >
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={40}
          placeholder="Name (optional)"
          aria-label="Name (optional)"
          className="rounded-r2 border border-border bg-bg2 px-sp3 py-2 text-[13px] text-t1"
        />
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          maxLength={MAX}
          rows={4}
          placeholder="Add a comment on this day's calls…"
          aria-label="Comment"
          className="rounded-r2 border border-border bg-bg2 px-sp3 py-2 text-[13px] text-t1"
        />
        <input
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="absolute -left-[9999px] h-0 w-0 opacity-0"
        />
        <div className="flex items-center gap-sp3">
          <button
            type="submit"
            disabled={post.isPending || body.trim().length < 2}
            className="rounded-r2 bg-t1 px-sp4 py-2 text-[13px] font-semibold text-bg disabled:opacity-40"
          >
            {post.isPending ? "Posting…" : "Post comment"}
          </button>
          <span className="text-[11px] text-t3">Plain text, no links. {MAX - body.length} characters left.</span>
        </div>
        {post.isError && <p className="text-[12px] text-red">{post.error instanceof ApiError ? post.error.message : "Could not post"}</p>}
      </form>
    </section>
  );
}
