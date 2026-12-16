"use client";

import {
  AlertCircle,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  Code2,
  Loader2,
  LogOut,
  Mail,
  Pin,
  Plus,
  Radio,
  RefreshCw,
  Save,
  Search,
  Trash2,
  User,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { MarkdownRenderer } from "@/components/markdown-renderer";
import { formatDate, safeJsonParse } from "@/lib/utils";

function SelectMenu<T extends string>({
  value,
  options,
  onChange,
  ariaLabel,
}: {
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (val: T) => void;
  ariaLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const current = options.find((o) => o.value === value) ?? options[0];

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-label={ariaLabel}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex h-9 w-full items-center justify-between rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-xs font-medium text-[var(--fg)] transition-colors hover:border-[var(--border-strong)] focus:border-[var(--accent)] focus:outline-none"
      >
        <span className="truncate">{current?.label ?? value}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-[var(--fg-subtle)] transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute left-0 right-0 z-30 mt-1 overflow-hidden rounded-md border border-[var(--border-strong)] bg-[var(--surface)] py-1 shadow-lg"
        >
          {options.map((opt) => {
            const selected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between px-3 py-1.5 text-left text-xs transition-colors ${
                  selected
                    ? "bg-[var(--accent-soft)] font-medium text-[var(--accent)]"
                    : "text-[var(--fg-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--fg)]"
                }`}
              >
                <span>{opt.label}</span>
                {selected && <Check className="h-3 w-3" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

interface PickerItem {
  id: number;
  title: string;
  meta?: string;
}

function similarityScore(text: string, query: string): number {
  if (!query) return 1;
  const hay = text.toLowerCase();
  const q = query.toLowerCase().trim();
  if (!q) return 1;
  if (hay.startsWith(q)) return 100;
  if (hay.includes(` ${q}`)) return 80;
  if (hay.includes(q)) return 60;

  const tokens = q.split(/\s+/).filter(Boolean);
  let matched = 0;
  for (const tok of tokens) {
    if (hay.includes(tok)) matched += 1;
  }
  if (matched > 0) return 20 + (matched / tokens.length) * 30;
  return 0;
}

function SearchPicker({
  items,
  selectedId,
  placeholder,
  onSelect,
}: {
  items: PickerItem[];
  selectedId: number | null;
  placeholder: string;
  onSelect: (id: number) => void;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIdx, setActiveIdx] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, []);

  const selectedItem = items.find((item) => item.id === selectedId);

  const ranked = items
    .map((item) => ({
      item,
      score: similarityScore(`${item.title} ${item.meta ?? ""}`, query),
    }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.item);

  const clampedIdx =
    ranked.length === 0 ? 0 : Math.min(activeIdx, ranked.length - 1);

  return (
    <div ref={containerRef} className="relative flex-1">
      <div className="relative flex items-center">
        <Search className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[var(--fg-subtle)]" />
        <input
          type="text"
          value={open ? query : selectedItem?.title ?? query}
          onFocus={() => {
            setQuery("");
            setActiveIdx(0);
            setOpen(true);
          }}
          onClick={() => {
            if (!open) {
              setQuery("");
              setActiveIdx(0);
              setOpen(true);
            }
          }}
          onChange={(e) => {
            setQuery(e.target.value);
            setActiveIdx(0);
            setOpen(true);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setOpen(true);
              setActiveIdx((i) => (i + 1) % Math.max(1, ranked.length));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setOpen(true);
              setActiveIdx(
                (i) =>
                  (i - 1 + Math.max(1, ranked.length)) %
                  Math.max(1, ranked.length)
              );
            } else if (e.key === "Enter" && open && ranked[clampedIdx]) {
              e.preventDefault();
              onSelect(ranked[clampedIdx].id);
              setQuery("");
              setOpen(false);
            } else if (e.key === "Escape") {
              setOpen(false);
            }
          }}
          placeholder={placeholder}
          className="h-9 w-full rounded-md border border-[var(--border)] bg-[var(--surface)] pl-8 pr-9 text-xs text-[var(--fg)] placeholder:text-[var(--fg-subtle)] focus:border-[var(--accent)] focus:outline-none"
        />
        {open && query ? (
          <button
            type="button"
            aria-label="Clear search"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              setQuery("");
              setActiveIdx(0);
            }}
            className="absolute right-2.5 inline-flex h-6 w-6 items-center justify-center rounded text-[var(--fg-subtle)] hover:text-[var(--fg)]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        ) : (
          <button
            type="button"
            aria-label="Toggle dropdown"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              if (open) {
                setOpen(false);
              } else {
                setQuery("");
                setActiveIdx(0);
                setOpen(true);
              }
            }}
            className="absolute right-1.5 inline-flex h-6 w-6 items-center justify-center rounded text-[var(--fg-subtle)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[var(--fg)]"
          >
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform ${
                open ? "rotate-180" : ""
              }`}
            />
          </button>
        )}
      </div>

      {open && (
        <div
          role="listbox"
          className="absolute left-0 right-0 z-30 mt-1 max-h-64 overflow-y-auto rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] py-1 shadow-xl"
        >
          {ranked.length === 0 ? (
            <div className="px-3 py-3 text-xs text-[var(--fg-subtle)]">
              No matching items for &ldquo;{query}&rdquo;
            </div>
          ) : (
            ranked.map((item, idx) => {
              const isSelected = item.id === selectedId;
              const isActive = idx === clampedIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setActiveIdx(idx)}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    onSelect(item.id);
                    setQuery("");
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between gap-3 px-3 py-2 text-left text-xs transition-colors ${
                    isActive
                      ? "bg-[var(--surface-muted)] text-[var(--fg)]"
                      : "text-[var(--fg-muted)]"
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <Search className="h-3 w-3 shrink-0 text-[var(--fg-subtle)]" />
                    <span className="truncate font-medium text-[var(--fg)]">
                      {item.title}
                    </span>
                  </span>
                  {item.meta && (
                    <span className="shrink-0 font-mono text-[10px] uppercase text-[var(--fg-subtle)]">
                      {item.meta}
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}

type Tab = "updates" | "writing" | "projects" | "about" | "profile" | "inbox";

interface AdminSnapshot {
  profile: {
    name: string;
    headline: string;
    subheadline: string;
    currentRole: string;
    currentCompany: string;
    location: string;
    email: string;
    statusText: string;
    statusActive: boolean;
    bio: string;
    nowContent: string;
    githubUrl: string;
    linkedinUrl: string;
    codeforcesHandle: string;
    codeforcesRating: number;
    codeforcesMaxRating: number;
    codeforcesRank: string;
    leetcodeHandle: string;
    leetcodeSolved: number;
    leetcodeRating: number;
    dsaTotalSolved: string;
  } | null;
  posts: Array<{
    id: number;
    slug: string;
    title: string;
    excerpt: string;
    content: string;
    tags: string;
    published: boolean;
    featured: boolean;
    views: number;
    likes: number;
    updatedAt: Date | string;
  }>;
  updates: Array<{
    id: number;
    category: "TIL" | "Build" | "CP" | "Career" | "Reading";
    title: string | null;
    content: string;
    linkUrl: string | null;
    linkLabel: string | null;
    pinned: boolean;
    createdAt: Date | string;
  }>;
  projects: Array<{
    id: number;
    slug: string;
    title: string;
    tagline: string;
    category: "systems" | "ml-ai" | "fullstack" | "research" | "hackathon";
    award: string | null;
    period: string;
    status: string;
    techStack: string;
    metrics: string;
    problem: string;
    architecture: string;
    decisions: string;
    outcomes: string;
    content: string;
    githubUrl: string | null;
    liveUrl: string | null;
    featured: boolean;
  }>;
  experiences: Array<{
    id: number;
    company: string;
    role: string;
    period: string;
    type: "work" | "internship" | "leadership";
    location: string;
    summary: string;
    highlights: string;
    content: string;
    techStack: string;
    impactMetric: string | null;
    featured: boolean;
  }>;
  shelfItems: Array<{
    id: number;
    title: string;
    author: string;
    kind: "book" | "paper" | "article" | "honor";
    status: "reading" | "completed" | "award";
    takeaway: string;
    url: string | null;
  }>;
  educationItems: Array<{
    id: number;
    year: string;
    institution: string;
    detail: string;
  }>;
  skillGroups: Array<{
    id: number;
    label: string;
    items: string;
  }>;
  messages: Array<{
    id: number;
    name: string;
    email: string;
    subject: string;
    message: string;
    read: boolean;
    createdAt: Date | string;
  }>;
  hasCustomResume: boolean;
}

export function AdminStudio({ snapshot }: { snapshot: AdminSnapshot }) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("updates");
  const [toast, setToast] = useState<{ text: string; isError?: boolean } | null>(
    null
  );
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [savedFeedback, setSavedFeedback] = useState<{
    key: string;
    text: string;
    isError?: boolean;
  } | null>(null);

  const notify = (text: string, key?: string, isError = false) => {
    setToast({ text, isError });
    setTimeout(() => setToast(null), 3200);
    if (key) {
      setSavedFeedback({ key, text, isError });
      setTimeout(() => setSavedFeedback(null), 3500);
    }
  };

  // --- Updates State ---
  const [updateCategory, setUpdateCategory] =
    useState<AdminSnapshot["updates"][number]["category"]>("TIL");
  const [updateTitle, setUpdateTitle] = useState("");
  const [updateContent, setUpdateContent] = useState("");
  const [updateLinkUrl, setUpdateLinkUrl] = useState("");
  const [updateLinkLabel, setUpdateLinkLabel] = useState("");
  const [updatePinned, setUpdatePinned] = useState(false);

  // --- Writing State ---
  const [editingPostId, setEditingPostId] = useState<number | null>(null);
  const [postTitle, setPostTitle] = useState("");
  const [postSlug, setPostSlug] = useState("");
  const [postExcerpt, setPostExcerpt] = useState("");
  const [postTags, setPostTags] = useState("Systems, Backend");
  const [postContent, setPostContent] = useState("## Overview\n\nWrite your deep dive here...");
  const [postPublished, setPostPublished] = useState(true);
  const [postFeatured, setPostFeatured] = useState(false);

  // --- Project State ---
  const [editingProjectId, setEditingProjectId] = useState<number | null>(null);
  const [projTitle, setProjTitle] = useState("");
  const [projSlug, setProjSlug] = useState("");
  const [projTagline, setProjTagline] = useState("");
  const [projCategory, setProjCategory] =
    useState<AdminSnapshot["projects"][number]["category"]>("systems");
  const [projAward, setProjAward] = useState("");
  const [projPeriod, setProjPeriod] = useState("2026");
  const [projStatus, setProjStatus] = useState("Production");
  const [projTech, setProjTech] = useState("TypeScript, Next.js, SQLite");
  const [projMetrics, setProjMetrics] = useState<
    Array<{ label: string; value: string }>
  >([]);
  const [projProblem, setProjProblem] = useState("");
  const [projArchitecture, setProjArchitecture] = useState("");
  const [projDecisions, setProjDecisions] = useState("");
  const [projOutcomes, setProjOutcomes] = useState("");
  const [projContent, setProjContent] = useState("## Technical Breakdown\n\n");
  const [projGithub, setProjGithub] = useState("");
  const [projLive, setProjLive] = useState("");
  const [projFeatured, setProjFeatured] = useState(true);

  // --- Profile State ---
  const [profile, setProfile] = useState(snapshot.profile);
  const [syncingCf, setSyncingCf] = useState(false);
  const [hasCustomResume, setHasCustomResume] = useState(
    snapshot.hasCustomResume
  );
  const [uploadingResume, setUploadingResume] = useState(false);

  const uploadResumePdf = async (file: File) => {
    setUploadingResume(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/admin/resume", {
        method: "POST",
        body: formData,
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setHasCustomResume(true);
        notify("Custom Resume PDF uploaded!", "resume");
        router.refresh();
      } else {
        notify(data.error || "Failed to upload PDF.", "resume", true);
      }
    } finally {
      setUploadingResume(false);
    }
  };

  const clearResumePdf = async () => {
    setUploadingResume(true);
    try {
      const res = await fetch("/api/admin/resume", { method: "DELETE" });
      if (res.ok) {
        setHasCustomResume(false);
        notify("Reverted to database-generated resume.", "resume");
        router.refresh();
      }
    } finally {
      setUploadingResume(false);
    }
  };

  // --- Experience & Leadership State ---
  const [editingExpId, setEditingExpId] = useState<number | null>(null);
  const [expCompany, setExpCompany] = useState("");
  const [expRole, setExpRole] = useState("");
  const [expPeriod, setExpPeriod] = useState("2025 - Present");
  const [expType, setExpType] =
    useState<AdminSnapshot["experiences"][number]["type"]>("leadership");
  const [expLocation, setExpLocation] = useState("IIT Madras");
  const [expSummary, setExpSummary] = useState("");
  const [expHighlights, setExpHighlights] = useState("");
  const [expContent, setExpContent] = useState("");
  const [expTech, setExpTech] = useState("");
  const [expMetric, setExpMetric] = useState("");

  // --- Reading Shelf & Honors State ---
  const [editingShelfId, setEditingShelfId] = useState<number | null>(null);
  const [shelfTitle, setShelfTitle] = useState("");
  const [shelfAuthor, setShelfAuthor] = useState("");
  const [shelfKind, setShelfKind] =
    useState<AdminSnapshot["shelfItems"][number]["kind"]>("book");
  const [shelfStatus, setShelfStatus] =
    useState<AdminSnapshot["shelfItems"][number]["status"]>("reading");
  const [shelfTakeaway, setShelfTakeaway] = useState("");
  const [shelfUrl, setShelfUrl] = useState("");

  // --- Education State ---
  const [editingEduId, setEditingEduId] = useState<number | null>(null);
  const [eduYear, setEduYear] = useState("");
  const [eduInstitution, setEduInstitution] = useState("");
  const [eduDetail, setEduDetail] = useState("");

  // --- Skill Group State ---
  const [editingSkillId, setEditingSkillId] = useState<number | null>(null);
  const [skillLabel, setSkillLabel] = useState("");
  const [skillItemsText, setSkillItemsText] = useState("");

  const unreadCount = snapshot.messages.filter((m) => !m.read).length;

  const logout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  };

  // Update Handlers
  const submitUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingKey("update");
    try {
      const res = await fetch("/api/admin/updates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: updateCategory,
          title: updateTitle,
          content: updateContent,
          linkUrl: updateLinkUrl,
          linkLabel: updateLinkLabel,
          pinned: updatePinned,
        }),
      });
      if (res.ok) {
        setUpdateTitle("");
        setUpdateContent("");
        setUpdateLinkUrl("");
        setUpdateLinkLabel("");
        setUpdatePinned(false);
        notify("Update published!", "update");
        router.refresh();
      } else {
        notify("Failed to publish update.", "update", true);
      }
    } finally {
      setSavingKey(null);
    }
  };

  const togglePin = async (id: number, pinned: boolean) => {
    await fetch("/api/admin/updates", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, pinned: !pinned }),
    });
    router.refresh();
  };

  const deleteUpdate = async (id: number) => {
    await fetch(`/api/admin/updates?id=${id}`, { method: "DELETE" });
    notify("Update deleted.");
    router.refresh();
  };

  // Post Handlers
  const loadPostForEdit = (post: AdminSnapshot["posts"][number]) => {
    setEditingPostId(post.id);
    setPostTitle(post.title);
    setPostSlug(post.slug);
    setPostExcerpt(post.excerpt);
    setPostTags(safeJsonParse<string[]>(post.tags, []).join(", "));
    setPostContent(post.content);
    setPostPublished(post.published);
    setPostFeatured(post.featured);
  };

  const resetPostForm = () => {
    setEditingPostId(null);
    setPostTitle("");
    setPostSlug("");
    setPostExcerpt("");
    setPostTags("Systems, Backend");
    setPostContent("## Overview\n\nWrite your technical deep dive here...");
    setPostPublished(true);
    setPostFeatured(false);
  };

  const savePost = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingKey("post");
    try {
      const method = editingPostId ? "PUT" : "POST";
      const res = await fetch("/api/admin/posts", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingPostId ?? undefined,
          slug: postSlug || undefined,
          title: postTitle,
          excerpt: postExcerpt,
          content: postContent,
          tags: postTags
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean),
          published: postPublished,
          featured: postFeatured,
        }),
      });
      if (res.ok) {
        notify(
          editingPostId ? "Article updated!" : "Article created!",
          "post"
        );
        if (!editingPostId) resetPostForm();
        router.refresh();
      } else {
        notify("Failed to save article.", "post", true);
      }
    } finally {
      setSavingKey(null);
    }
  };

  const deletePost = async (id: number) => {
    await fetch(`/api/admin/posts?id=${id}`, { method: "DELETE" });
    if (editingPostId === id) resetPostForm();
    notify("Article deleted.");
    router.refresh();
  };

  // Project Handlers
  const loadProjectForEdit = (p: AdminSnapshot["projects"][number]) => {
    setEditingProjectId(p.id);
    setProjTitle(p.title);
    setProjSlug(p.slug);
    setProjTagline(p.tagline);
    setProjCategory(p.category);
    setProjAward(p.award ?? "");
    setProjPeriod(p.period);
    setProjStatus(p.status);
    setProjTech(safeJsonParse<string[]>(p.techStack, []).join(", "));
    setProjMetrics(
      safeJsonParse<Array<{ label: string; value: string }>>(p.metrics, [])
    );
    setProjProblem(p.problem);
    setProjArchitecture(p.architecture);
    setProjDecisions(p.decisions);
    setProjOutcomes(p.outcomes);
    setProjContent(p.content);
    setProjGithub(p.githubUrl ?? "");
    setProjLive(p.liveUrl ?? "");
    setProjFeatured(p.featured);
  };

  const resetProjectForm = () => {
    setEditingProjectId(null);
    setProjTitle("");
    setProjSlug("");
    setProjTagline("");
    setProjCategory("systems");
    setProjAward("");
    setProjPeriod("2026");
    setProjStatus("Production");
    setProjTech("TypeScript, Next.js");
    setProjMetrics([]);
    setProjProblem("");
    setProjArchitecture("");
    setProjDecisions("");
    setProjOutcomes("");
    setProjContent("## Technical Breakdown\n\n");
    setProjGithub("");
    setProjLive("");
    setProjFeatured(true);
  };

  const saveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingKey("project");
    try {
      const method = editingProjectId ? "PUT" : "POST";
      const res = await fetch("/api/admin/projects", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingProjectId ?? undefined,
          slug: projSlug || undefined,
          title: projTitle,
          tagline: projTagline,
          category: projCategory,
          award: projAward || null,
          period: projPeriod,
          status: projStatus,
          techStack: projTech
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean),
          metrics: projMetrics,
          problem: projProblem,
          architecture: projArchitecture,
          decisions: projDecisions,
          outcomes: projOutcomes,
          content: projContent,
          githubUrl: projGithub || null,
          liveUrl: projLive || null,
          featured: projFeatured,
        }),
      });
      if (res.ok) {
        notify(
          editingProjectId ? "Case study updated!" : "Case study added!",
          "project"
        );
        if (!editingProjectId) resetProjectForm();
        router.refresh();
      } else {
        notify("Failed to save project.", "project", true);
      }
    } finally {
      setSavingKey(null);
    }
  };

  const deleteProject = async (id: number) => {
    await fetch(`/api/admin/projects?id=${id}`, { method: "DELETE" });
    if (editingProjectId === id) resetProjectForm();
    notify("Project deleted.");
    router.refresh();
  };

  // Profile Handlers
  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setSavingKey("profile");
    try {
      const res = await fetch("/api/admin/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      });
      if (res.ok) {
        notify("Profile & /now saved!", "profile");
        router.refresh();
      } else {
        notify("Failed to save profile.", "profile", true);
      }
    } finally {
      setSavingKey(null);
    }
  };

  const syncCodeforces = async () => {
    if (!profile) return;
    setSyncingCf(true);
    try {
      const res = await fetch("/api/admin/sync-cp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ handle: profile.codeforcesHandle }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || "Codeforces sync failed", "profile", true);
      } else {
        setProfile(data);
        notify(
          `Synced CF: ${data.codeforcesRating} (${data.codeforcesRank})`,
          "profile"
        );
        router.refresh();
      }
    } finally {
      setSyncingCf(false);
    }
  };

  const toggleMessageRead = async (id: number, read: boolean) => {
    await fetch("/api/admin/messages", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, read: !read }),
    });
    router.refresh();
  };

  const deleteMessage = async (id: number) => {
    await fetch(`/api/admin/messages?id=${id}`, { method: "DELETE" });
    notify("Message deleted.");
    router.refresh();
  };

  // Experience & Leadership Handlers
  const loadExpForEdit = (e: AdminSnapshot["experiences"][number]) => {
    setEditingExpId(e.id);
    setExpCompany(e.company);
    setExpRole(e.role);
    setExpPeriod(e.period);
    setExpType(e.type);
    setExpLocation(e.location);
    setExpSummary(e.summary);
    setExpHighlights(safeJsonParse<string[]>(e.highlights, []).join("\n"));
    setExpContent(e.content ?? "");
    setExpTech(safeJsonParse<string[]>(e.techStack, []).join(", "));
    setExpMetric(e.impactMetric ?? "");
  };

  const resetExpForm = () => {
    setEditingExpId(null);
    setExpCompany("");
    setExpRole("");
    setExpPeriod("2025 - Present");
    setExpType("leadership");
    setExpLocation("IIT Madras");
    setExpSummary("");
    setExpHighlights("");
    setExpContent("");
    setExpTech("");
    setExpMetric("");
  };

  const saveExperience = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingKey("exp");
    try {
      const method = editingExpId ? "PUT" : "POST";
      const res = await fetch("/api/admin/experiences", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingExpId ?? undefined,
          company: expCompany,
          role: expRole,
          period: expPeriod,
          type: expType,
          location: expLocation,
          summary: expSummary,
          highlights: expHighlights
            .split("\n")
            .map((s) => s.trim())
            .filter(Boolean),
          content: expContent,
          techStack: expTech
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
          impactMetric: expMetric || null,
          featured: true,
        }),
      });
      if (res.ok) {
        notify(
          editingExpId ? "Experience updated!" : "Experience added!",
          "exp"
        );
        if (!editingExpId) resetExpForm();
        router.refresh();
      } else {
        notify("Failed to save experience.", "exp", true);
      }
    } finally {
      setSavingKey(null);
    }
  };

  const deleteExperience = async (id: number) => {
    await fetch(`/api/admin/experiences?id=${id}`, { method: "DELETE" });
    if (editingExpId === id) resetExpForm();
    notify("Experience deleted.");
    router.refresh();
  };

  // Reading Shelf & Honors Handlers
  const loadShelfForEdit = (item: AdminSnapshot["shelfItems"][number]) => {
    setEditingShelfId(item.id);
    setShelfTitle(item.title);
    setShelfAuthor(item.author);
    setShelfKind(item.kind);
    setShelfStatus(item.status);
    setShelfTakeaway(item.takeaway);
    setShelfUrl(item.url ?? "");
  };

  const resetShelfForm = () => {
    setEditingShelfId(null);
    setShelfTitle("");
    setShelfAuthor("");
    setShelfKind("book");
    setShelfStatus("reading");
    setShelfTakeaway("");
    setShelfUrl("");
  };

  const saveShelfItem = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingKey("shelf");
    try {
      const method = editingShelfId ? "PUT" : "POST";
      const res = await fetch("/api/admin/shelf", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingShelfId ?? undefined,
          title: shelfTitle,
          author: shelfAuthor,
          kind: shelfKind,
          status: shelfStatus,
          takeaway: shelfTakeaway,
          url: shelfUrl || null,
        }),
      });
      if (res.ok) {
        notify(editingShelfId ? "Item updated!" : "Item added!", "shelf");
        if (!editingShelfId) resetShelfForm();
        router.refresh();
      } else {
        notify("Failed to save shelf item.", "shelf", true);
      }
    } finally {
      setSavingKey(null);
    }
  };

  const deleteShelfItem = async (id: number) => {
    await fetch(`/api/admin/shelf?id=${id}`, { method: "DELETE" });
    if (editingShelfId === id) resetShelfForm();
    notify("Item deleted.");
    router.refresh();
  };

  // Education Handlers
  const loadEduForEdit = (item: AdminSnapshot["educationItems"][number]) => {
    setEditingEduId(item.id);
    setEduYear(item.year);
    setEduInstitution(item.institution);
    setEduDetail(item.detail);
  };

  const resetEduForm = () => {
    setEditingEduId(null);
    setEduYear("");
    setEduInstitution("");
    setEduDetail("");
  };

  const saveEducation = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingKey("edu");
    try {
      const method = editingEduId ? "PUT" : "POST";
      const res = await fetch("/api/admin/education", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingEduId ?? undefined,
          year: eduYear,
          institution: eduInstitution,
          detail: eduDetail,
        }),
      });
      if (res.ok) {
        notify(
          editingEduId ? "Education updated!" : "Education added!",
          "edu"
        );
        if (!editingEduId) resetEduForm();
        router.refresh();
      } else {
        notify("Failed to save education.", "edu", true);
      }
    } finally {
      setSavingKey(null);
    }
  };

  const deleteEducation = async (id: number) => {
    await fetch(`/api/admin/education?id=${id}`, { method: "DELETE" });
    if (editingEduId === id) resetEduForm();
    notify("Education deleted.");
    router.refresh();
  };

  // Skill Group Handlers
  const loadSkillForEdit = (item: AdminSnapshot["skillGroups"][number]) => {
    setEditingSkillId(item.id);
    setSkillLabel(item.label);
    setSkillItemsText(item.items);
  };

  const resetSkillForm = () => {
    setEditingSkillId(null);
    setSkillLabel("");
    setSkillItemsText("");
  };

  const saveSkillGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingKey("skill");
    try {
      const method = editingSkillId ? "PUT" : "POST";
      const res = await fetch("/api/admin/skills", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingSkillId ?? undefined,
          label: skillLabel,
          items: skillItemsText,
        }),
      });
      if (res.ok) {
        notify(editingSkillId ? "Stack updated!" : "Stack added!", "skill");
        if (!editingSkillId) resetSkillForm();
        router.refresh();
      } else {
        notify("Failed to save stack.", "skill", true);
      }
    } finally {
      setSavingKey(null);
    }
  };

  const deleteSkillGroup = async (id: number) => {
    await fetch(`/api/admin/skills?id=${id}`, { method: "DELETE" });
    if (editingSkillId === id) resetSkillForm();
    notify("Stack group deleted.");
    router.refresh();
  };

  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 pt-10 sm:px-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--border)] pb-6 sm:flex-row sm:items-center">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--accent)]">
            Private Command Center
          </span>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--fg)]">
            Portfolio /admin Studio
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={logout}
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-medium text-[var(--fg-muted)] transition-colors hover:text-[var(--fg)]"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign out
          </button>
        </div>
      </div>

      {/* Floating Bottom-Right Feedback Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-lg border px-4 py-2.5 text-xs font-medium shadow-xl ${
            toast.isError
              ? "border-red-500/40 bg-red-950/90 text-red-200"
              : "border-emerald-500/40 bg-emerald-950/90 text-emerald-200"
          }`}
        >
          {toast.isError ? (
            <AlertCircle className="h-4 w-4 text-red-400" />
          ) : (
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          )}
          <span>{toast.text}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        {(
          [
            { key: "updates", label: "Quick Updates", icon: <Radio className="h-3.5 w-3.5" /> },
            { key: "writing", label: "Writing Studio", icon: <BookOpen className="h-3.5 w-3.5" /> },
            { key: "projects", label: "Projects & Case Studies", icon: <Code2 className="h-3.5 w-3.5" /> },
            { key: "about", label: "Experiences & About", icon: <Award className="h-3.5 w-3.5" /> },
            { key: "profile", label: "Profile & Hero", icon: <User className="h-3.5 w-3.5" /> },
            {
              key: "inbox",
              label: `Inbox${unreadCount > 0 ? ` (${unreadCount})` : ""}`,
              icon: <Mail className="h-3.5 w-3.5" />,
            },
          ] as const
        ).map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key)}
            className={`inline-flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-medium transition-colors ${
              tab === item.key
                ? "bg-[var(--accent)] text-white"
                : "border border-[var(--border)] bg-[var(--surface)] text-[var(--fg-muted)] hover:border-[var(--border-strong)] hover:text-[var(--fg)]"
            }`}
          >
            {item.icon}
            {item.label}
          </button>
        ))}
      </div>

      {/* TAB 1: QUICK UPDATES */}
      {tab === "updates" && (
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-5">
          <form
            onSubmit={submitUpdate}
            className="space-y-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 lg:col-span-2"
          >
            <h2 className="text-sm font-semibold text-[var(--fg)]">
              Post a Quick Update
            </h2>

            <div className="grid grid-cols-2 items-end gap-3">
              <div>
                <label className="mb-1 block font-mono text-[11px] text-[var(--fg-muted)]">
                  Category
                </label>
                <SelectMenu
                  ariaLabel="Update category"
                  value={updateCategory}
                  onChange={setUpdateCategory}
                  options={[
                    { value: "TIL", label: "TIL" },
                    { value: "Build", label: "Build" },
                    { value: "CP", label: "CP" },
                    { value: "Career", label: "Career" },
                    { value: "Reading", label: "Reading" },
                  ]}
                />
              </div>
              <label className="flex h-9 items-center gap-2 text-xs text-[var(--fg-muted)]">
                <input
                  type="checkbox"
                  checked={updatePinned}
                  onChange={(e) => setUpdatePinned(e.target.checked)}
                />
                Pin to top
              </label>
            </div>

            <div>
              <label className="mb-1 block font-mono text-[11px] text-[var(--fg-muted)]">
                Short Title (optional)
              </label>
              <input
                value={updateTitle}
                onChange={(e) => setUpdateTitle(e.target.value)}
                placeholder="e.g. Solved Div 2 D with segment trees"
                className="h-9 w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)]"
              />
            </div>

            <div>
              <label className="mb-1 block font-mono text-[11px] text-[var(--fg-muted)]">
                Update Content
              </label>
              <textarea
                required
                rows={4}
                value={updateContent}
                onChange={(e) => setUpdateContent(e.target.value)}
                placeholder="Share a quick takeaway, benchmark, or milestone..."
                className="w-full rounded-md border border-[var(--border)] bg-[var(--bg)] p-3 text-sm text-[var(--fg)]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <input
                value={updateLinkUrl}
                onChange={(e) => setUpdateLinkUrl(e.target.value)}
                placeholder="Link URL (optional)"
                className="h-9 w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-xs text-[var(--fg)]"
              />
              <input
                value={updateLinkLabel}
                onChange={(e) => setUpdateLinkLabel(e.target.value)}
                placeholder="Link Label (optional)"
                className="h-9 w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-xs text-[var(--fg)]"
              />
            </div>

            <button
              type="submit"
              disabled={savingKey === "update"}
              className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-md bg-[var(--accent)] text-xs font-medium text-white hover:bg-[var(--accent-hover)] disabled:opacity-60"
            >
              {savingKey === "update" ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Plus className="h-3.5 w-3.5" />
              )}
              {savingKey === "update" ? "Publishing..." : "Publish Update"}
            </button>
            {savedFeedback?.key === "update" && (
              <div
                className={`flex items-center gap-1.5 text-xs font-medium ${
                  savedFeedback.isError ? "text-red-400" : "text-emerald-400"
                }`}
              >
                {savedFeedback.isError ? (
                  <AlertCircle className="h-3.5 w-3.5" />
                ) : (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                )}
                <span>{savedFeedback.text}</span>
              </div>
            )}
          </form>

          <div className="space-y-3 lg:col-span-3">
            {snapshot.updates.map((u) => (
              <div
                key={u.id}
                className="flex items-start justify-between gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 font-mono text-[11px] text-[var(--fg-subtle)]">
                    <span className="rounded bg-[var(--accent-soft)] px-1.5 py-0.5 text-[var(--accent)]">
                      {u.category}
                    </span>
                    <span>{formatDate(u.createdAt)}</span>
                  </div>
                  {u.title && (
                    <div className="mt-1.5 text-sm font-semibold text-[var(--fg)]">
                      {u.title}
                    </div>
                  )}
                  <p className="mt-1 text-xs leading-relaxed text-[var(--fg-muted)]">
                    {u.content}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => togglePin(u.id, u.pinned)}
                    title={u.pinned ? "Unpin" : "Pin"}
                    className={`rounded border p-1.5 ${
                      u.pinned
                        ? "border-[var(--accent)] text-[var(--accent)]"
                        : "border-[var(--border)] text-[var(--fg-subtle)]"
                    }`}
                  >
                    <Pin className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteUpdate(u.id)}
                    title="Delete"
                    className="rounded border border-[var(--border)] p-1.5 text-[var(--fg-subtle)] hover:border-red-500/40 hover:text-red-500"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: WRITING STUDIO */}
      {tab === "writing" && (
        <div className="mt-6 space-y-6">
          {/* Existing posts Google-style search dropdown */}
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <SearchPicker
              items={snapshot.posts.map((p) => ({
                id: p.id,
                title: p.title,
                meta: p.published ? "LIVE" : "DRAFT",
              }))}
              selectedId={editingPostId}
              placeholder="Search or select an article to edit..."
              onSelect={(id) => {
                const found = snapshot.posts.find((p) => p.id === id);
                if (found) loadPostForEdit(found);
              }}
            />
            <button
              type="button"
              onClick={resetPostForm}
              className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--surface)] px-3.5 text-xs font-medium text-[var(--fg)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--surface-muted)]"
            >
              <Plus className="h-3.5 w-3.5" />
              New Article
            </button>
          </div>

          <form onSubmit={savePost} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 md:grid-cols-2">
              <div>
                <label className="mb-1 block font-mono text-[11px] text-[var(--fg-muted)]">
                  Title
                </label>
                <input
                  required
                  value={postTitle}
                  onChange={(e) => setPostTitle(e.target.value)}
                  placeholder="Article title"
                  className="h-9 w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)]"
                />
              </div>
              <div>
                <label className="mb-1 block font-mono text-[11px] text-[var(--fg-muted)]">
                  Slug (auto-generated if empty)
                </label>
                <input
                  value={postSlug}
                  onChange={(e) => setPostSlug(e.target.value)}
                  placeholder="my-engineering-post"
                  className="h-9 w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 font-mono text-xs text-[var(--fg)]"
                />
              </div>
              <div className="md:col-span-2">
                <label className="mb-1 block font-mono text-[11px] text-[var(--fg-muted)]">
                  Excerpt
                </label>
                <input
                  required
                  value={postExcerpt}
                  onChange={(e) => setPostExcerpt(e.target.value)}
                  placeholder="1-2 sentence summary shown in cards and RSS"
                  className="h-9 w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)]"
                />
              </div>
              <div>
                <label className="mb-1 block font-mono text-[11px] text-[var(--fg-muted)]">
                  Tags (comma-separated)
                </label>
                <input
                  value={postTags}
                  onChange={(e) => setPostTags(e.target.value)}
                  className="h-9 w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 font-mono text-xs text-[var(--fg)]"
                />
              </div>
              <div className="flex items-end gap-5 pb-1.5 text-xs text-[var(--fg-muted)]">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={postPublished}
                    onChange={(e) => setPostPublished(e.target.checked)}
                  />
                  Published
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={postFeatured}
                    onChange={(e) => setPostFeatured(e.target.checked)}
                  />
                  Featured
                </label>
              </div>
            </div>

            {/* Side-by-side Markdown Editor & Live Preview */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
                <div className="mb-2 font-mono text-[11px] uppercase tracking-wider text-[var(--fg-subtle)]">
                  Markdown Source
                </div>
                <textarea
                  required
                  rows={18}
                  value={postContent}
                  onChange={(e) => setPostContent(e.target.value)}
                  className="w-full rounded-md border border-[var(--border)] bg-[var(--bg)] p-3 font-mono text-xs leading-relaxed text-[var(--fg)]"
                />
              </div>

              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
                <div className="mb-2 font-mono text-[11px] uppercase tracking-wider text-[var(--fg-subtle)]">
                  Live Preview
                </div>
                <div className="max-h-[440px] overflow-y-auto pr-2">
                  <MarkdownRenderer content={postContent} />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div>
                {editingPostId && (
                  <button
                    type="button"
                    onClick={() => deletePost(editingPostId)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-md border border-red-500/30 px-3 text-xs font-medium text-red-500 hover:bg-red-500/10"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete Article
                  </button>
                )}
              </div>
              <div className="flex items-center gap-3">
                {savedFeedback?.key === "post" && (
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                      savedFeedback.isError ? "text-red-400" : "text-emerald-400"
                    }`}
                  >
                    {savedFeedback.isError ? (
                      <AlertCircle className="h-3.5 w-3.5" />
                    ) : (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    )}
                    {savedFeedback.text}
                  </span>
                )}
                <button
                  type="submit"
                  disabled={savingKey === "post"}
                  className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[var(--accent)] px-5 text-xs font-medium text-white hover:bg-[var(--accent-hover)] disabled:opacity-60"
                >
                  {savingKey === "post" ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Save className="h-3.5 w-3.5" />
                  )}
                  {savingKey === "post"
                    ? "Saving..."
                    : editingPostId
                    ? "Save Changes"
                    : "Create Article"}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* TAB 3: PROJECTS & CASE STUDIES */}
      {tab === "projects" && (
        <div className="mt-6 space-y-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <SearchPicker
              items={snapshot.projects.map((p) => ({
                id: p.id,
                title: p.title,
                meta: `${p.category} · ${p.period}`,
              }))}
              selectedId={editingProjectId}
              placeholder="Search or select a case study to edit..."
              onSelect={(id) => {
                const found = snapshot.projects.find((p) => p.id === id);
                if (found) loadProjectForEdit(found);
              }}
            />
            <button
              type="button"
              onClick={resetProjectForm}
              className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--surface)] px-3.5 text-xs font-medium text-[var(--fg)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--surface-muted)]"
            >
              <Plus className="h-3.5 w-3.5" />
              New Case Study
            </button>
          </div>

          <form
            onSubmit={saveProject}
            className="grid grid-cols-1 gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 md:grid-cols-2"
          >
            <input
              required
              value={projTitle}
              onChange={(e) => setProjTitle(e.target.value)}
              placeholder="Project Title"
              className="h-9 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)]"
            />
            <input
              value={projSlug}
              onChange={(e) => setProjSlug(e.target.value)}
              placeholder="Slug (optional)"
              className="h-9 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 font-mono text-xs text-[var(--fg)]"
            />
            <input
              required
              value={projTagline}
              onChange={(e) => setProjTagline(e.target.value)}
              placeholder="1-sentence tagline"
              className="h-9 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)] md:col-span-2"
            />
            <SelectMenu
              ariaLabel="Project category"
              value={projCategory}
              onChange={setProjCategory}
              options={[
                { value: "systems", label: "Systems" },
                { value: "fullstack", label: "Full-Stack" },
                { value: "ml-ai", label: "ML / AI" },
                { value: "hackathon", label: "Hackathon" },
                { value: "research", label: "Research" },
              ]}
            />
            <input
              value={projAward}
              onChange={(e) => setProjAward(e.target.value)}
              placeholder="Award badge (optional, e.g. 3rd Prize · PLUTUS)"
              className="h-9 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-xs text-[var(--fg)]"
            />
            <input
              required
              value={projPeriod}
              onChange={(e) => setProjPeriod(e.target.value)}
              placeholder="Period (e.g. 2026)"
              className="h-9 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-xs text-[var(--fg)]"
            />
            <input
              required
              value={projStatus}
              onChange={(e) => setProjStatus(e.target.value)}
              placeholder="Status (e.g. Production / Open Source)"
              className="h-9 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-xs text-[var(--fg)]"
            />
            <input
              value={projTech}
              onChange={(e) => setProjTech(e.target.value)}
              placeholder="Tech stack (comma-separated)"
              className="h-9 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 font-mono text-xs text-[var(--fg)] md:col-span-2"
            />
            <textarea
              required
              rows={3}
              value={projProblem}
              onChange={(e) => setProjProblem(e.target.value)}
              placeholder="Problem & constraints..."
              className="rounded-md border border-[var(--border)] bg-[var(--bg)] p-3 text-xs text-[var(--fg)] md:col-span-2"
            />
            <textarea
              required
              rows={3}
              value={projArchitecture}
              onChange={(e) => setProjArchitecture(e.target.value)}
              placeholder="System architecture..."
              className="rounded-md border border-[var(--border)] bg-[var(--bg)] p-3 text-xs text-[var(--fg)] md:col-span-2"
            />
            <textarea
              required
              rows={3}
              value={projDecisions}
              onChange={(e) => setProjDecisions(e.target.value)}
              placeholder="Key trade-offs & decisions..."
              className="rounded-md border border-[var(--border)] bg-[var(--bg)] p-3 text-xs text-[var(--fg)] md:col-span-2"
            />
            <textarea
              required
              rows={3}
              value={projOutcomes}
              onChange={(e) => setProjOutcomes(e.target.value)}
              placeholder="Outcomes & measurable impact..."
              className="rounded-md border border-[var(--border)] bg-[var(--bg)] p-3 text-xs text-[var(--fg)] md:col-span-2"
            />
            <textarea
              required
              rows={6}
              value={projContent}
              onChange={(e) => setProjContent(e.target.value)}
              placeholder="Full Markdown deep dive..."
              className="rounded-md border border-[var(--border)] bg-[var(--bg)] p-3 font-mono text-xs text-[var(--fg)] md:col-span-2"
            />
            <input
              value={projGithub}
              onChange={(e) => setProjGithub(e.target.value)}
              placeholder="GitHub URL"
              className="h-9 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-xs text-[var(--fg)]"
            />
            <input
              value={projLive}
              onChange={(e) => setProjLive(e.target.value)}
              placeholder="Live Demo URL"
              className="h-9 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-xs text-[var(--fg)]"
            />

            <div className="flex items-center justify-between md:col-span-2">
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 text-xs text-[var(--fg-muted)]">
                  <input
                    type="checkbox"
                    checked={projFeatured}
                    onChange={(e) => setProjFeatured(e.target.checked)}
                  />
                  Feature on Home
                </label>
                {editingProjectId && (
                  <button
                    type="button"
                    onClick={() => deleteProject(editingProjectId)}
                    className="inline-flex items-center gap-1 text-xs text-red-500 hover:underline"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                )}
              </div>

              <div className="flex items-center gap-3">
                {savedFeedback?.key === "project" && (
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                      savedFeedback.isError ? "text-red-400" : "text-emerald-400"
                    }`}
                  >
                    {savedFeedback.isError ? (
                      <AlertCircle className="h-3.5 w-3.5" />
                    ) : (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    )}
                    {savedFeedback.text}
                  </span>
                )}
                <button
                  type="submit"
                  disabled={savingKey === "project"}
                  className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[var(--accent)] px-5 text-xs font-medium text-white hover:bg-[var(--accent-hover)] disabled:opacity-60"
                >
                  {savingKey === "project" ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Save className="h-3.5 w-3.5" />
                  )}
                  {savingKey === "project"
                    ? "Saving..."
                    : editingProjectId
                    ? "Update Case Study"
                    : "Add Case Study"}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* TAB 4: ABOUT, LEADERSHIP, READING SHELF & HONORS */}
      {tab === "about" && (
        <div className="mt-6 space-y-8">
          {/* Leadership & Experience */}
          <section className="space-y-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <h2 className="text-sm font-semibold text-[var(--fg)]">
              Leadership, Extracurriculars &amp; Work Experience
            </h2>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <SearchPicker
                items={snapshot.experiences.map((exp) => ({
                  id: exp.id,
                  title: `${exp.company} · ${exp.role}`,
                  meta: `${exp.type} · ${exp.period}`,
                }))}
                selectedId={editingExpId}
                placeholder="Search or select an experience / leadership role to edit..."
                onSelect={(id) => {
                  const found = snapshot.experiences.find((e) => e.id === id);
                  if (found) loadExpForEdit(found);
                }}
              />
              <button
                type="button"
                onClick={resetExpForm}
                className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3.5 text-xs font-medium text-[var(--fg)] hover:border-[var(--border-strong)]"
              >
                <Plus className="h-3.5 w-3.5" />
                New Entry
              </button>
            </div>

            <form
              onSubmit={saveExperience}
              className="grid grid-cols-1 gap-3 md:grid-cols-2"
            >
              <input
                required
                value={expCompany}
                onChange={(e) => setExpCompany(e.target.value)}
                placeholder="Organization / Company"
                className="h-9 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)]"
              />
              <input
                required
                value={expRole}
                onChange={(e) => setExpRole(e.target.value)}
                placeholder="Role / Title"
                className="h-9 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)]"
              />
              <SelectMenu
                ariaLabel="Experience type"
                value={expType}
                onChange={setExpType}
                options={[
                  { value: "leadership", label: "Leadership & Extracurriculars" },
                  { value: "work", label: "Full-Time Work" },
                  { value: "internship", label: "Internship" },
                ]}
              />
              <input
                required
                value={expPeriod}
                onChange={(e) => setExpPeriod(e.target.value)}
                placeholder="Period (e.g. Oct '23 - Apr '25)"
                className="h-9 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-xs text-[var(--fg)]"
              />
              <input
                required
                value={expLocation}
                onChange={(e) => setExpLocation(e.target.value)}
                placeholder="Location"
                className="h-9 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-xs text-[var(--fg)]"
              />
              <input
                value={expMetric}
                onChange={(e) => setExpMetric(e.target.value)}
                placeholder="Impact metric (optional)"
                className="h-9 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-xs text-[var(--fg)]"
              />
              <textarea
                required
                rows={2}
                value={expSummary}
                onChange={(e) => setExpSummary(e.target.value)}
                placeholder="Summary..."
                className="rounded-md border border-[var(--border)] bg-[var(--bg)] p-3 text-xs text-[var(--fg)] md:col-span-2"
              />
              <textarea
                rows={3}
                value={expHighlights}
                onChange={(e) => setExpHighlights(e.target.value)}
                placeholder="Highlights (one bullet per line)..."
                className="rounded-md border border-[var(--border)] bg-[var(--bg)] p-3 text-xs text-[var(--fg)] md:col-span-2"
              />
              <textarea
                rows={6}
                value={expContent}
                onChange={(e) => setExpContent(e.target.value)}
                placeholder="Detailed role write-up (Markdown)..."
                className="rounded-md border border-[var(--border)] bg-[var(--bg)] p-3 font-mono text-xs text-[var(--fg)] md:col-span-2"
              />
              <input
                value={expTech}
                onChange={(e) => setExpTech(e.target.value)}
                placeholder="Tags / skills (comma-separated)"
                className="h-9 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 font-mono text-xs text-[var(--fg)] md:col-span-2"
              />
              <div className="flex items-center justify-between md:col-span-2">
                <div>
                  {editingExpId && (
                    <button
                      type="button"
                      onClick={() => deleteExperience(editingExpId)}
                      className="inline-flex items-center gap-1 text-xs text-red-500 hover:underline"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  {savedFeedback?.key === "exp" && (
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                        savedFeedback.isError ? "text-red-400" : "text-emerald-400"
                      }`}
                    >
                      {savedFeedback.isError ? (
                        <AlertCircle className="h-3.5 w-3.5" />
                      ) : (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      )}
                      {savedFeedback.text}
                    </span>
                  )}
                  <button
                    type="submit"
                    disabled={savingKey === "exp"}
                    className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[var(--accent)] px-5 text-xs font-medium text-white hover:bg-[var(--accent-hover)] disabled:opacity-60"
                  >
                    {savingKey === "exp" ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Save className="h-3.5 w-3.5" />
                    )}
                    {savingKey === "exp"
                      ? "Saving..."
                      : editingExpId
                      ? "Update Entry"
                      : "Add Entry"}
                  </button>
                </div>
              </div>
            </form>
          </section>

          {/* Reading Shelf & Honors */}
          <section className="space-y-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <h2 className="text-sm font-semibold text-[var(--fg)]">
              Reading Shelf &amp; Honors
            </h2>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <SearchPicker
                items={snapshot.shelfItems.map((s) => ({
                  id: s.id,
                  title: s.title,
                  meta: `${s.kind} · ${s.status}`,
                }))}
                selectedId={editingShelfId}
                placeholder="Search or select a book, paper, or honor to edit..."
                onSelect={(id) => {
                  const found = snapshot.shelfItems.find((s) => s.id === id);
                  if (found) loadShelfForEdit(found);
                }}
              />
              <button
                type="button"
                onClick={resetShelfForm}
                className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3.5 text-xs font-medium text-[var(--fg)] hover:border-[var(--border-strong)]"
              >
                <Plus className="h-3.5 w-3.5" />
                New Item
              </button>
            </div>

            <form
              onSubmit={saveShelfItem}
              className="grid grid-cols-1 gap-3 md:grid-cols-2"
            >
              <input
                required
                value={shelfTitle}
                onChange={(e) => setShelfTitle(e.target.value)}
                placeholder="Title (book, paper, or honor)"
                className="h-9 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)]"
              />
              <input
                required
                value={shelfAuthor}
                onChange={(e) => setShelfAuthor(e.target.value)}
                placeholder="Author / Organizer"
                className="h-9 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)]"
              />
              <SelectMenu
                ariaLabel="Shelf item kind"
                value={shelfKind}
                onChange={setShelfKind}
                options={[
                  { value: "book", label: "Book (Reading Shelf)" },
                  { value: "paper", label: "Paper (Reading Shelf)" },
                  { value: "article", label: "Article (Reading Shelf)" },
                  { value: "honor", label: "Honor / Award" },
                ]}
              />
              <SelectMenu
                ariaLabel="Shelf item status"
                value={shelfStatus}
                onChange={setShelfStatus}
                options={[
                  { value: "reading", label: "Reading" },
                  { value: "completed", label: "Completed" },
                  { value: "award", label: "Award" },
                ]}
              />
              <textarea
                required
                rows={3}
                value={shelfTakeaway}
                onChange={(e) => setShelfTakeaway(e.target.value)}
                placeholder="Takeaway / description..."
                className="rounded-md border border-[var(--border)] bg-[var(--bg)] p-3 text-xs text-[var(--fg)] md:col-span-2"
              />
              <input
                value={shelfUrl}
                onChange={(e) => setShelfUrl(e.target.value)}
                placeholder="Reference URL (optional)"
                className="h-9 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-xs text-[var(--fg)] md:col-span-2"
              />
              <div className="flex items-center justify-between md:col-span-2">
                <div>
                  {editingShelfId && (
                    <button
                      type="button"
                      onClick={() => deleteShelfItem(editingShelfId)}
                      className="inline-flex items-center gap-1 text-xs text-red-500 hover:underline"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  {savedFeedback?.key === "shelf" && (
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                        savedFeedback.isError ? "text-red-400" : "text-emerald-400"
                      }`}
                    >
                      {savedFeedback.isError ? (
                        <AlertCircle className="h-3.5 w-3.5" />
                      ) : (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      )}
                      {savedFeedback.text}
                    </span>
                  )}
                  <button
                    type="submit"
                    disabled={savingKey === "shelf"}
                    className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[var(--accent)] px-5 text-xs font-medium text-white hover:bg-[var(--accent-hover)] disabled:opacity-60"
                  >
                    {savingKey === "shelf" ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Save className="h-3.5 w-3.5" />
                    )}
                    {savingKey === "shelf"
                      ? "Saving..."
                      : editingShelfId
                      ? "Update Item"
                      : "Add Item"}
                  </button>
                </div>
              </div>
            </form>
          </section>

          {/* Education */}
          <section className="space-y-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <h2 className="text-sm font-semibold text-[var(--fg)]">
              Education (/about &amp; /resume)
            </h2>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <SearchPicker
                items={snapshot.educationItems.map((edu) => ({
                  id: edu.id,
                  title: edu.institution,
                  meta: edu.year,
                }))}
                selectedId={editingEduId}
                placeholder="Search or select an education entry to edit..."
                onSelect={(id) => {
                  const found = snapshot.educationItems.find((e) => e.id === id);
                  if (found) loadEduForEdit(found);
                }}
              />
              <button
                type="button"
                onClick={resetEduForm}
                className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3.5 text-xs font-medium text-[var(--fg)] hover:border-[var(--border-strong)]"
              >
                <Plus className="h-3.5 w-3.5" />
                New Education
              </button>
            </div>

            <form
              onSubmit={saveEducation}
              className="grid grid-cols-1 gap-3 md:grid-cols-2"
            >
              <input
                required
                value={eduInstitution}
                onChange={(e) => setEduInstitution(e.target.value)}
                placeholder="Institution"
                className="h-9 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)]"
              />
              <input
                required
                value={eduYear}
                onChange={(e) => setEduYear(e.target.value)}
                placeholder="Years (e.g. 2023 - 2027)"
                className="h-9 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-xs text-[var(--fg)]"
              />
              <input
                required
                value={eduDetail}
                onChange={(e) => setEduDetail(e.target.value)}
                placeholder="Degree / Grade (e.g. B.Tech, Civil Engineering · CGPA 8.91 / 10)"
                className="h-9 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-xs text-[var(--fg)] md:col-span-2"
              />
              <div className="flex items-center justify-between md:col-span-2">
                <div>
                  {editingEduId && (
                    <button
                      type="button"
                      onClick={() => deleteEducation(editingEduId)}
                      className="inline-flex items-center gap-1 text-xs text-red-500 hover:underline"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  {savedFeedback?.key === "edu" && (
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                        savedFeedback.isError ? "text-red-400" : "text-emerald-400"
                      }`}
                    >
                      {savedFeedback.isError ? (
                        <AlertCircle className="h-3.5 w-3.5" />
                      ) : (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      )}
                      {savedFeedback.text}
                    </span>
                  )}
                  <button
                    type="submit"
                    disabled={savingKey === "edu"}
                    className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[var(--accent)] px-5 text-xs font-medium text-white hover:bg-[var(--accent-hover)] disabled:opacity-60"
                  >
                    {savingKey === "edu" ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Save className="h-3.5 w-3.5" />
                    )}
                    {savingKey === "edu"
                      ? "Saving..."
                      : editingEduId
                      ? "Update Education"
                      : "Add Education"}
                  </button>
                </div>
              </div>
            </form>
          </section>

          {/* Stack */}
          <section className="space-y-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <h2 className="text-sm font-semibold text-[var(--fg)]">
              Technical Stack (/about)
            </h2>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <SearchPicker
                items={snapshot.skillGroups.map((s) => ({
                  id: s.id,
                  title: s.label,
                  meta: s.items.slice(0, 32),
                }))}
                selectedId={editingSkillId}
                placeholder="Search or select a stack category to edit..."
                onSelect={(id) => {
                  const found = snapshot.skillGroups.find((s) => s.id === id);
                  if (found) loadSkillForEdit(found);
                }}
              />
              <button
                type="button"
                onClick={resetSkillForm}
                className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3.5 text-xs font-medium text-[var(--fg)] hover:border-[var(--border-strong)]"
              >
                <Plus className="h-3.5 w-3.5" />
                New Category
              </button>
            </div>

            <form
              onSubmit={saveSkillGroup}
              className="grid grid-cols-1 gap-3"
            >
              <input
                required
                value={skillLabel}
                onChange={(e) => setSkillLabel(e.target.value)}
                placeholder="Category label (e.g. Languages)"
                className="h-9 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)]"
              />
              <textarea
                required
                rows={2}
                value={skillItemsText}
                onChange={(e) => setSkillItemsText(e.target.value)}
                placeholder="Comma-separated items (e.g. C++, Python, TypeScript)"
                className="rounded-md border border-[var(--border)] bg-[var(--bg)] p-3 text-xs text-[var(--fg)]"
              />
              <div className="flex items-center justify-between">
                <div>
                  {editingSkillId && (
                    <button
                      type="button"
                      onClick={() => deleteSkillGroup(editingSkillId)}
                      className="inline-flex items-center gap-1 text-xs text-red-500 hover:underline"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  {savedFeedback?.key === "skill" && (
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                        savedFeedback.isError ? "text-red-400" : "text-emerald-400"
                      }`}
                    >
                      {savedFeedback.isError ? (
                        <AlertCircle className="h-3.5 w-3.5" />
                      ) : (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      )}
                      {savedFeedback.text}
                    </span>
                  )}
                  <button
                    type="submit"
                    disabled={savingKey === "skill"}
                    className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[var(--accent)] px-5 text-xs font-medium text-white hover:bg-[var(--accent-hover)] disabled:opacity-60"
                  >
                    {savingKey === "skill" ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Save className="h-3.5 w-3.5" />
                    )}
                    {savingKey === "skill"
                      ? "Saving..."
                      : editingSkillId
                      ? "Update Stack"
                      : "Add Stack"}
                  </button>
                </div>
              </div>
            </form>
          </section>
        </div>
      )}

      {/* TAB 5: PROFILE & HERO */}
      {tab === "profile" && profile && (
        <form
          onSubmit={saveProfile}
          className="mt-6 space-y-6 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6"
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block font-mono text-[11px] text-[var(--fg-muted)]">
                Name
              </label>
              <input
                required
                value={profile.name}
                onChange={(e) =>
                  setProfile({ ...profile, name: e.target.value })
                }
                className="h-9 w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)]"
              />
            </div>
            <div>
              <label className="mb-1 block font-mono text-[11px] text-[var(--fg-muted)]">
                Email
              </label>
              <input
                required
                type="email"
                value={profile.email}
                onChange={(e) =>
                  setProfile({ ...profile, email: e.target.value })
                }
                className="h-9 w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)]"
              />
            </div>
            <div>
              <label className="mb-1 block font-mono text-[11px] text-[var(--fg-muted)]">
                Current Role
              </label>
              <input
                required
                value={profile.currentRole}
                onChange={(e) =>
                  setProfile({ ...profile, currentRole: e.target.value })
                }
                className="h-9 w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)]"
              />
            </div>
            <div>
              <label className="mb-1 block font-mono text-[11px] text-[var(--fg-muted)]">
                Current Company
              </label>
              <input
                required
                value={profile.currentCompany}
                onChange={(e) =>
                  setProfile({ ...profile, currentCompany: e.target.value })
                }
                className="h-9 w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)]"
              />
            </div>
            <div>
              <label className="mb-1 block font-mono text-[11px] text-[var(--fg-muted)]">
                Location
              </label>
              <input
                required
                value={profile.location}
                onChange={(e) =>
                  setProfile({ ...profile, location: e.target.value })
                }
                className="h-9 w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)]"
              />
            </div>
            <div>
              <label className="mb-1 block font-mono text-[11px] text-[var(--fg-muted)]">
                Hero Eyebrow Tag (e.g. IIT Madras &apos;27)
              </label>
              <input
                required
                value={profile.statusText}
                onChange={(e) =>
                  setProfile({ ...profile, statusText: e.target.value })
                }
                className="h-9 w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)]"
              />
            </div>
            <div>
              <label className="mb-1 block font-mono text-[11px] text-[var(--fg-muted)]">
                GitHub URL
              </label>
              <input
                required
                value={profile.githubUrl}
                onChange={(e) =>
                  setProfile({ ...profile, githubUrl: e.target.value })
                }
                className="h-9 w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 font-mono text-xs text-[var(--fg)]"
              />
            </div>
            <div>
              <label className="mb-1 block font-mono text-[11px] text-[var(--fg-muted)]">
                LinkedIn URL
              </label>
              <input
                required
                value={profile.linkedinUrl}
                onChange={(e) =>
                  setProfile({ ...profile, linkedinUrl: e.target.value })
                }
                className="h-9 w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 font-mono text-xs text-[var(--fg)]"
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-1 block font-mono text-[11px] text-[var(--fg-muted)]">
                Home Hero Headline
              </label>
              <input
                value={profile.headline}
                onChange={(e) =>
                  setProfile({ ...profile, headline: e.target.value })
                }
                className="h-9 w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)]"
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-1 block font-mono text-[11px] text-[var(--fg-muted)]">
                Home Hero Intro Paragraph
              </label>
              <textarea
                rows={3}
                value={profile.subheadline}
                onChange={(e) =>
                  setProfile({ ...profile, subheadline: e.target.value })
                }
                className="w-full rounded-md border border-[var(--border)] bg-[var(--bg)] p-3 text-sm text-[var(--fg)]"
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-1 block font-mono text-[11px] text-[var(--fg-muted)]">
                Bio (Markdown)
              </label>
              <textarea
                rows={7}
                value={profile.bio}
                onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                className="w-full rounded-md border border-[var(--border)] bg-[var(--bg)] p-3 font-mono text-xs text-[var(--fg)]"
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-1 block font-mono text-[11px] text-[var(--fg-muted)]">
                /now Section (Markdown)
              </label>
              <textarea
                rows={7}
                value={profile.nowContent}
                onChange={(e) =>
                  setProfile({ ...profile, nowContent: e.target.value })
                }
                className="w-full rounded-md border border-[var(--border)] bg-[var(--bg)] p-3 font-mono text-xs text-[var(--fg)]"
              />
            </div>
          </div>

          {/* Competitive Programming */}
          <div className="border-t border-[var(--border)] pt-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-sm font-semibold text-[var(--fg)]">
                Competitive Programming Stats
              </h2>
              <button
                type="button"
                disabled={syncingCf}
                onClick={syncCodeforces}
                className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--surface-muted)] px-3 font-mono text-xs text-[var(--fg)] hover:border-[var(--accent)]"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${syncingCf ? "animate-spin" : ""}`}
                />
                Sync from Codeforces API
              </button>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div>
                <label className="mb-1 block font-mono text-[11px] text-[var(--fg-subtle)]">
                  CF Handle
                </label>
                <input
                  value={profile.codeforcesHandle}
                  onChange={(e) =>
                    setProfile({ ...profile, codeforcesHandle: e.target.value })
                  }
                  className="h-9 w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 font-mono text-xs text-[var(--fg)]"
                />
              </div>
              <div>
                <label className="mb-1 block font-mono text-[11px] text-[var(--fg-subtle)]">
                  CF Rating
                </label>
                <input
                  type="number"
                  value={profile.codeforcesRating}
                  onChange={(e) =>
                    setProfile({
                      ...profile,
                      codeforcesRating: Number(e.target.value),
                    })
                  }
                  className="h-9 w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 font-mono text-xs text-[var(--fg)]"
                />
              </div>
              <div>
                <label className="mb-1 block font-mono text-[11px] text-[var(--fg-subtle)]">
                  CF Rank
                </label>
                <input
                  value={profile.codeforcesRank}
                  onChange={(e) =>
                    setProfile({ ...profile, codeforcesRank: e.target.value })
                  }
                  className="h-9 w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 font-mono text-xs text-[var(--fg)]"
                />
              </div>
              <div>
                <label className="mb-1 block font-mono text-[11px] text-[var(--fg-subtle)]">
                  DSA Total
                </label>
                <input
                  value={profile.dsaTotalSolved}
                  onChange={(e) =>
                    setProfile({ ...profile, dsaTotalSolved: e.target.value })
                  }
                  className="h-9 w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 font-mono text-xs text-[var(--fg)]"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3">
            {savedFeedback?.key === "profile" && (
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                  savedFeedback.isError ? "text-red-400" : "text-emerald-400"
                }`}
              >
                {savedFeedback.isError ? (
                  <AlertCircle className="h-3.5 w-3.5" />
                ) : (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                )}
                {savedFeedback.text}
              </span>
            )}
            <button
              type="submit"
              disabled={savingKey === "profile"}
              className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[var(--accent)] px-5 text-xs font-medium text-white hover:bg-[var(--accent-hover)] disabled:opacity-60"
            >
              {savingKey === "profile" ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Save className="h-3.5 w-3.5" />
              )}
              {savingKey === "profile" ? "Saving..." : "Save Profile Settings"}
            </button>
          </div>

          {/* Resume PDF Upload / Override */}
          <div className="border-t border-[var(--border)] pt-5">
            <h2 className="text-sm font-semibold text-[var(--fg)]">
              Resume PDF (/resume &amp; Save PDF)
            </h2>
            <p className="mt-1 text-xs text-[var(--fg-muted)]">
              {hasCustomResume
                ? "Currently serving your uploaded custom PDF on /resume."
                : "Currently generating /resume and Save PDF from your live database sections (Experience, Projects, Education, Honors). Upload a custom PDF below to override it."}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3.5 text-xs font-medium text-[var(--fg)] hover:border-[var(--border-strong)]">
                <input
                  type="file"
                  accept="application/pdf"
                  disabled={uploadingResume}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) uploadResumePdf(file);
                    e.target.value = "";
                  }}
                  className="hidden"
                />
                {uploadingResume ? "Uploading..." : "Upload Custom PDF"}
              </label>

              {hasCustomResume && (
                <button
                  type="button"
                  disabled={uploadingResume}
                  onClick={clearResumePdf}
                  className="inline-flex h-9 items-center gap-1.5 rounded-md border border-red-500/30 px-3 text-xs font-medium text-red-400 hover:bg-red-500/10"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Use Editable Resume Instead
                </button>
              )}

              {savedFeedback?.key === "resume" && (
                <span
                  className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                    savedFeedback.isError ? "text-red-400" : "text-emerald-400"
                  }`}
                >
                  {savedFeedback.text}
                </span>
              )}
            </div>
          </div>
        </form>
      )}

      {/* TAB 5: CONTACT INBOX */}
      {tab === "inbox" && (
        <div className="mt-6 space-y-3">
          {snapshot.messages.length === 0 ? (
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-10 text-center text-sm text-[var(--fg-muted)]">
              No contact messages yet.
            </div>
          ) : (
            snapshot.messages.map((msg) => (
              <div
                key={msg.id}
                className={`rounded-xl border p-5 ${
                  msg.read
                    ? "border-[var(--border)] bg-[var(--surface)]"
                    : "border-[var(--accent)]/40 bg-[var(--accent-soft)]/40"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold text-[var(--fg)]">
                      {msg.subject}
                    </h3>
                    <div className="mt-0.5 font-mono text-xs text-[var(--fg-muted)]">
                      {msg.name} &lt;{msg.email}&gt; · {formatDate(msg.createdAt)}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleMessageRead(msg.id, msg.read)}
                      className="rounded border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 font-mono text-[11px] text-[var(--fg-muted)]"
                    >
                      {msg.read ? "Mark unread" : "Mark read"}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteMessage(msg.id)}
                      className="rounded border border-[var(--border)] p-1.5 text-[var(--fg-subtle)] hover:text-red-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <p className="mt-3 whitespace-pre-line text-sm text-[var(--fg-muted)]">
                  {msg.message}
                </p>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
