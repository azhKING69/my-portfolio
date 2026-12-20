"use client";

import { Eye, Heart } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};

export function PostEngagement({
  slug,
  initialViews,
  initialLikes,
}: {
  slug: string;
  initialViews: number;
  initialLikes: number;
}) {
  const [views, setViews] = useState(initialViews);
  const [likes, setLikes] = useState(initialLikes);
  const [manualLiked, setManualLiked] = useState(false);

  const storedLiked = useSyncExternalStore(
    emptySubscribe,
    () => localStorage.getItem(`liked:${slug}`) === "1",
    () => false
  );

  const liked = manualLiked || storedLiked;

  useEffect(() => {
    const viewedKey = `viewed:${slug}`;
    if (!sessionStorage.getItem(viewedKey)) {
      sessionStorage.setItem(viewedKey, "1");
      fetch(`/api/posts/${encodeURIComponent(slug)}/engage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "view" }),
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (data?.views !== undefined) setViews(data.views);
        })
        .catch(() => {});
    }
  }, [slug]);

  const handleLike = async () => {
    if (liked) return;
    setManualLiked(true);
    setLikes((l) => l + 1);
    localStorage.setItem(`liked:${slug}`, "1");

    try {
      const res = await fetch(`/api/posts/${encodeURIComponent(slug)}/engage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "like" }),
      });
      if (res.ok) {
        const data = await res.json();
        if (typeof data.likes === "number") setLikes(data.likes);
      }
    } catch {
      // keep optimistic UI
    }
  };

  return (
    <div className="flex items-center gap-3">
      <span className="inline-flex items-center gap-1.5 font-mono text-xs tabular-nums text-[var(--fg-subtle)]">
        <Eye className="h-3.5 w-3.5" />
        {views} views
      </span>

      <button
        type="button"
        onClick={handleLike}
        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-xs tabular-nums transition-colors ${
          liked
            ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
            : "border-[var(--border)] bg-[var(--surface)] text-[var(--fg-muted)] hover:border-[var(--hover-fg)]/60 hover:text-[var(--hover-fg)]"
        }`}
      >
        <Heart className={`h-3.5 w-3.5 ${liked ? "fill-current" : ""}`} />
        <span>{likes}</span>
        <span>{liked ? "Helpful" : "Mark helpful"}</span>
      </button>
    </div>
  );
}
