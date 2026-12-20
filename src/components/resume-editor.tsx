"use client";

import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Eye,
  EyeOff,
  Loader2,
  Plus,
  RefreshCw,
  Save,
  Trash2,
  Upload,
} from "lucide-react";
import { useState } from "react";
import type {
  ResumeDocumentData,
  ResumeEntry,
  ResumeSection,
} from "@/lib/resume-types";

interface ResumeEditorProps {
  initialDoc: ResumeDocumentData;
  hasCustomResume: boolean;
  uploadingResume: boolean;
  onUploadPdf: (file: File) => Promise<void>;
  onClearPdf: () => Promise<void>;
  notify: (text: string, key?: string, isError?: boolean) => void;
  savedFeedback: { key: string; text: string; isError?: boolean } | null;
  onSaved: () => void;
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function moveItem<T>(list: T[], idx: number, dir: -1 | 1): T[] {
  const nextIdx = idx + dir;
  if (nextIdx < 0 || nextIdx >= list.length) return list;
  const copy = [...list];
  const [item] = copy.splice(idx, 1);
  copy.splice(nextIdx, 0, item);
  return copy;
}

export function ResumeEditor({
  initialDoc,
  hasCustomResume,
  uploadingResume,
  onUploadPdf,
  onClearPdf,
  notify,
  savedFeedback,
  onSaved,
}: ResumeEditorProps) {
  const [doc, setDoc] = useState<ResumeDocumentData>(initialDoc);
  const [saving, setSaving] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  const saveResume = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSaving(true);
    try {
      const cleaned: ResumeDocumentData = {
        ...doc,
        sections: doc.sections.map((sec) => ({
          ...sec,
          entries: sec.entries.map((entry) => ({
            ...entry,
            bullets: entry.bullets.map((b) => b.trim()).filter(Boolean),
          })),
        })),
      };

      const res = await fetch("/api/admin/resume-doc", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cleaned),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setDoc(data.resumeDocument ?? cleaned);
        notify("Resume saved! Changes are live on /resume and Save PDF.", "resume-doc");
        onSaved();
      } else {
        notify(data.error || "Failed to save resume.", "resume-doc", true);
      }
    } catch {
      notify("Network error while saving resume.", "resume-doc", true);
    } finally {
      setSaving(false);
    }
  };

  const syncFromPortfolio = async () => {
    setSyncing(true);
    try {
      const res = await fetch("/api/admin/resume-doc", { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.resumeDocument) {
        setDoc(data.resumeDocument);
        notify("Imported current portfolio items into Resume Studio.", "resume-doc");
        onSaved();
      } else {
        notify(data.error || "Failed to import from portfolio.", "resume-doc", true);
      }
    } catch {
      notify("Network error while importing defaults.", "resume-doc", true);
    } finally {
      setSyncing(false);
    }
  };

  const addSection = () => {
    const id = makeId("sec");
    const newSection: ResumeSection = {
      id,
      title: "New Section",
      visible: true,
      entries: [
        {
          id: makeId("entry"),
          title: "",
          period: "",
          subtitle: "",
          bullets: [],
          footer: "",
        },
      ],
    };
    setDoc((prev) => ({ ...prev, sections: [...prev.sections, newSection] }));
    setCollapsed((prev) => ({ ...prev, [id]: false }));
  };

  const updateSection = (
    secIdx: number,
    updater: (sec: ResumeSection) => ResumeSection
  ) => {
    setDoc((prev) => ({
      ...prev,
      sections: prev.sections.map((s, i) => (i === secIdx ? updater(s) : s)),
    }));
  };

  const addEntry = (secIdx: number) => {
    const newEntry: ResumeEntry = {
      id: makeId("entry"),
      title: "",
      period: "",
      subtitle: "",
      bullets: [],
      footer: "",
    };
    updateSection(secIdx, (sec) => ({
      ...sec,
      entries: [...sec.entries, newEntry],
    }));
  };

  const updateEntry = (
    secIdx: number,
    entryIdx: number,
    patch: Partial<ResumeEntry>
  ) => {
    updateSection(secIdx, (sec) => ({
      ...sec,
      entries: sec.entries.map((entry, i) =>
        i === entryIdx ? { ...entry, ...patch } : entry
      ),
    }));
  };

  return (
    <form onSubmit={saveResume} className="mt-6 space-y-6">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
        <div>
          <h2 className="text-sm font-semibold text-[var(--fg)]">
            Independent Resume Editor
          </h2>
          <p className="mt-0.5 text-xs text-[var(--fg-muted)]">
            Edits here apply directly to /resume and Save PDF without changing your Work or About pages.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href="/resume"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-xs font-medium text-[var(--fg)] hover:border-[var(--border-strong)]"
          >
            Preview /resume
            <ExternalLink className="h-3.5 w-3.5" />
          </a>

          <button
            type="button"
            onClick={syncFromPortfolio}
            disabled={syncing}
            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-xs font-medium text-[var(--fg-muted)] hover:border-[var(--border-strong)] hover:text-[var(--fg)] disabled:opacity-60"
          >
            {syncing ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <RefreshCw className="h-3.5 w-3.5" />
            )}
            Import Portfolio Defaults
          </button>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[var(--accent)] px-4 text-xs font-medium text-white hover:bg-[var(--accent-hover)] disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Save className="h-3.5 w-3.5" />
            )}
            {saving ? "Saving..." : "Save Resume"}
          </button>
        </div>
      </div>

      {savedFeedback?.key === "resume-doc" && (
        <div
          className={`flex items-center gap-2 rounded-lg border px-4 py-2.5 text-xs font-medium ${
            savedFeedback.isError
              ? "border-red-500/40 bg-red-950/30 text-red-400"
              : "border-emerald-500/40 bg-emerald-950/30 text-emerald-400"
          }`}
        >
          {savedFeedback.isError ? (
            <AlertCircle className="h-4 w-4" />
          ) : (
            <CheckCircle2 className="h-4 w-4" />
          )}
          <span>{savedFeedback.text}</span>
        </div>
      )}

      {/* Custom PDF Override Card */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-semibold text-[var(--fg)]">
              Custom PDF File Override
            </h3>
            <p className="mt-1 text-xs text-[var(--fg-muted)]">
              {hasCustomResume
                ? "Currently serving your uploaded custom PDF on /resume (hiding the structured sections below)."
                : "Optional: upload your own LaTeX/Canva PDF under 4MB to serve it instead of the structured resume below."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3.5 text-xs font-medium text-[var(--fg)] hover:border-[var(--border-strong)]">
              <Upload className="h-3.5 w-3.5" />
              <input
                type="file"
                accept="application/pdf"
                disabled={uploadingResume}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) onUploadPdf(file);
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
                onClick={onClearPdf}
                className="inline-flex h-9 items-center gap-1.5 rounded-md border border-red-500/30 px-3 text-xs font-medium text-red-400 hover:bg-red-500/10"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Use Editable Resume Instead
              </button>
            )}

            {savedFeedback?.key === "resume" && (
              <span
                className={`text-xs font-medium ${
                  savedFeedback.isError ? "text-red-400" : "text-emerald-400"
                }`}
              >
                {savedFeedback.text}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Resume Header Fields */}
      <div className="space-y-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <h3 className="text-sm font-semibold text-[var(--fg)]">Resume Header</h3>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block font-mono text-[11px] text-[var(--fg-subtle)]">
              Full Name
            </label>
            <input
              value={doc.fullName}
              onChange={(e) => setDoc({ ...doc, fullName: e.target.value })}
              required
              className="h-9 w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)]"
            />
          </div>

          <div>
            <label className="mb-1 block font-mono text-[11px] text-[var(--fg-subtle)]">
              Role &amp; Location Subtitle
            </label>
            <input
              value={doc.subtitle}
              onChange={(e) => setDoc({ ...doc, subtitle: e.target.value })}
              placeholder="SDE-1 at InMobi · Bengaluru, India"
              className="h-9 w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)]"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block font-mono text-[11px] text-[var(--fg-subtle)]">
            Contact &amp; Links Line
          </label>
          <input
            value={doc.contactLine}
            onChange={(e) => setDoc({ ...doc, contactLine: e.target.value })}
            placeholder="email · linkedin · github"
            className="h-9 w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 font-mono text-xs text-[var(--fg)]"
          />
        </div>

        <div>
          <label className="mb-1 block font-mono text-[11px] text-[var(--fg-subtle)]">
            Summary (optional)
          </label>
          <textarea
            rows={2}
            value={doc.summary}
            onChange={(e) => setDoc({ ...doc, summary: e.target.value })}
            placeholder="Leave blank to omit top summary paragraph."
            className="w-full rounded-md border border-[var(--border)] bg-[var(--bg)] p-3 text-xs text-[var(--fg)]"
          />
        </div>
      </div>

      {/* Sections List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[var(--fg)]">
            Resume Sections ({doc.sections.length})
          </h3>
          <button
            type="button"
            onClick={addSection}
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-medium text-[var(--fg)] hover:border-[var(--border-strong)]"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Section
          </button>
        </div>

        {doc.sections.map((section, secIdx) => {
          const isCollapsed = collapsed[section.id] ?? false;
          return (
            <div
              key={section.id}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5"
            >
              {/* Section Header Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex min-w-0 flex-1 items-center gap-2">
                  <button
                    type="button"
                    aria-label="Toggle section entries"
                    onClick={() =>
                      setCollapsed((prev) => ({
                        ...prev,
                        [section.id]: !isCollapsed,
                      }))
                    }
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--bg)] text-[var(--fg-muted)] hover:text-[var(--fg)]"
                  >
                    {isCollapsed ? (
                      <ChevronRight className="h-4 w-4" />
                    ) : (
                      <ChevronDown className="h-4 w-4" />
                    )}
                  </button>

                  <input
                    value={section.title}
                    onChange={(e) =>
                      updateSection(secIdx, (s) => ({
                        ...s,
                        title: e.target.value,
                      }))
                    }
                    aria-label="Section title"
                    className="h-8 min-w-[200px] flex-1 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm font-semibold text-[var(--fg)]"
                  />

                  <span className="hidden font-mono text-[11px] text-[var(--fg-subtle)] sm:inline">
                    {section.entries.length}{" "}
                    {section.entries.length === 1 ? "item" : "items"}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      updateSection(secIdx, (s) => ({ ...s, visible: !s.visible }))
                    }
                    className={`inline-flex h-8 items-center gap-1 rounded-md border px-2.5 text-xs ${
                      section.visible
                        ? "border-[var(--border)] bg-[var(--bg)] text-[var(--fg)]"
                        : "border-amber-500/30 bg-amber-500/10 text-amber-400"
                    }`}
                  >
                    {section.visible ? (
                      <>
                        <Eye className="h-3.5 w-3.5" />
                        Shown
                      </>
                    ) : (
                      <>
                        <EyeOff className="h-3.5 w-3.5" />
                        Hidden
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    disabled={secIdx === 0}
                    onClick={() =>
                      setDoc((prev) => ({
                        ...prev,
                        sections: moveItem(prev.sections, secIdx, -1),
                      }))
                    }
                    aria-label="Move section up"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--bg)] text-[var(--fg-muted)] hover:text-[var(--fg)] disabled:opacity-40"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>

                  <button
                    type="button"
                    disabled={secIdx === doc.sections.length - 1}
                    onClick={() =>
                      setDoc((prev) => ({
                        ...prev,
                        sections: moveItem(prev.sections, secIdx, 1),
                      }))
                    }
                    aria-label="Move section down"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--bg)] text-[var(--fg-muted)] hover:text-[var(--fg)] disabled:opacity-40"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setDoc((prev) => ({
                        ...prev,
                        sections: prev.sections.filter((_, i) => i !== secIdx),
                      }))
                    }
                    aria-label="Delete section"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--bg)] text-[var(--fg-subtle)] hover:border-red-500/40 hover:text-red-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Section Entries */}
              {!isCollapsed && (
                <div className="mt-4 space-y-3 border-t border-[var(--border)] pt-4">
                  {section.entries.map((entry, entryIdx) => (
                    <div
                      key={entry.id}
                      className="space-y-3 rounded-lg border border-[var(--border)] bg-[var(--bg)] p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--fg-subtle)]">
                          Item {entryIdx + 1}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={entryIdx === 0}
                            onClick={() =>
                              updateSection(secIdx, (s) => ({
                                ...s,
                                entries: moveItem(s.entries, entryIdx, -1),
                              }))
                            }
                            aria-label="Move item up"
                            className="inline-flex h-7 w-7 items-center justify-center rounded border border-[var(--border)] text-[var(--fg-muted)] hover:text-[var(--fg)] disabled:opacity-40"
                          >
                            <ArrowUp className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            disabled={entryIdx === section.entries.length - 1}
                            onClick={() =>
                              updateSection(secIdx, (s) => ({
                                ...s,
                                entries: moveItem(s.entries, entryIdx, 1),
                              }))
                            }
                            aria-label="Move item down"
                            className="inline-flex h-7 w-7 items-center justify-center rounded border border-[var(--border)] text-[var(--fg-muted)] hover:text-[var(--fg)] disabled:opacity-40"
                          >
                            <ArrowDown className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateSection(secIdx, (s) => ({
                                ...s,
                                entries: s.entries.filter(
                                  (_, i) => i !== entryIdx
                                ),
                              }))
                            }
                            aria-label="Delete item"
                            className="inline-flex h-7 w-7 items-center justify-center rounded border border-[var(--border)] text-[var(--fg-subtle)] hover:border-red-500/40 hover:text-red-400"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <div className="sm:col-span-2">
                          <label className="mb-1 block font-mono text-[11px] text-[var(--fg-subtle)]">
                            Title / Role / Label
                          </label>
                          <input
                            value={entry.title}
                            onChange={(e) =>
                              updateEntry(secIdx, entryIdx, {
                                title: e.target.value,
                              })
                            }
                            placeholder="e.g. SDE-1 · InMobi or Languages"
                            className="h-9 w-full rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-medium text-[var(--fg)]"
                          />
                        </div>

                        <div>
                          <label className="mb-1 block font-mono text-[11px] text-[var(--fg-subtle)]">
                            Period / Meta (right side)
                          </label>
                          <input
                            value={entry.period}
                            onChange={(e) =>
                              updateEntry(secIdx, entryIdx, {
                                period: e.target.value,
                              })
                            }
                            placeholder="e.g. Jul '27 - Present"
                            className="h-9 w-full rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 font-mono text-xs text-[var(--fg)]"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="mb-1 block font-mono text-[11px] text-[var(--fg-subtle)]">
                          Description / Details (optional)
                        </label>
                        <input
                          value={entry.subtitle}
                          onChange={(e) =>
                            updateEntry(secIdx, entryIdx, {
                              subtitle: e.target.value,
                            })
                          }
                          placeholder="Short summary line or comma-separated skill list"
                          className="h-9 w-full rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 text-xs text-[var(--fg)]"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block font-mono text-[11px] text-[var(--fg-subtle)]">
                          Bullet Points (one per line, optional)
                        </label>
                        <textarea
                          rows={entry.bullets.length > 0 ? Math.min(6, entry.bullets.length + 1) : 2}
                          value={entry.bullets.join("\n")}
                          onChange={(e) =>
                            updateEntry(secIdx, entryIdx, {
                              bullets: e.target.value.split("\n"),
                            })
                          }
                          placeholder="One bullet point per line..."
                          className="w-full rounded-md border border-[var(--border)] bg-[var(--surface)] p-2.5 text-xs leading-relaxed text-[var(--fg)]"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block font-mono text-[11px] text-[var(--fg-subtle)]">
                          Footer Line (optional, e.g. Stack: React, Node.js...)
                        </label>
                        <input
                          value={entry.footer}
                          onChange={(e) =>
                            updateEntry(secIdx, entryIdx, {
                              footer: e.target.value,
                            })
                          }
                          placeholder="Stack: ..."
                          className="h-9 w-full rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 font-mono text-xs text-[var(--fg)]"
                        />
                      </div>
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={() => addEntry(secIdx)}
                    className="inline-flex h-8 items-center gap-1.5 rounded-md border border-dashed border-[var(--border-strong)] px-3 text-xs font-medium text-[var(--fg-muted)] hover:border-[var(--accent)] hover:text-[var(--fg)]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Item to {section.title || "Section"}
                  </button>
                </div>
              )}
            </div>
          );
        })}

        <div className="flex justify-between pt-2">
          <button
            type="button"
            onClick={addSection}
            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--surface)] px-3.5 text-xs font-medium text-[var(--fg)] hover:border-[var(--border-strong)]"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Section
          </button>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[var(--accent)] px-5 text-xs font-medium text-white hover:bg-[var(--accent-hover)] disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Save className="h-3.5 w-3.5" />
            )}
            {saving ? "Saving..." : "Save Resume"}
          </button>
        </div>
      </div>
    </form>
  );
}
