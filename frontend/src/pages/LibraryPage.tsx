import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client.ts";
import { AppShell } from "../components/AppShell.tsx";

interface Resource {
  id: string;
  title: string;
  kind: string;
  summary: string;
  durationMinutes: number | null;
  courseName: string | null;
  courseSlug: string | null;
  tags: string[];
}

const KIND_STYLES: Record<string, string> = {
  "Study Guide": "bg-teal-100 text-teal-900 ring-teal-200",
  Reading: "bg-sky-100 text-sky-900 ring-sky-200",
  Flashcards: "bg-violet-100 text-violet-900 ring-violet-200",
  Video: "bg-rose-100 text-rose-900 ring-rose-200",
  Guide: "bg-amber-100 text-amber-900 ring-amber-200",
};

export function LibraryPage() {
  const [resources, setResources] = useState<Resource[]>([]);
  const [filter, setFilter] = useState<string | "all">("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api<{ resources: Resource[] }>("/api/library");
      setResources(res.resources);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load library");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const kinds = useMemo(() => {
    const s = new Set(resources.map((r) => r.kind));
    return ["all", ...Array.from(s).sort()];
  }, [resources]);

  const filtered = useMemo(() => {
    if (filter === "all") return resources;
    return resources.filter((r) => r.kind === filter);
  }, [resources, filter]);

  return (
    <AppShell
      sidebarActive="library"
      eyebrow="Resources"
      title="Library"
      subtitle="Study guides, readings, flashcards, and cross-cutting strategies—organized by type and linked to courses where relevant."
    >
      {loading ? (
        <p className="text-sm text-slate-600">Opening your library…</p>
      ) : error ? (
        <p className="text-sm text-red-700">{error}</p>
      ) : (
        <>
          <div className="mb-6 flex flex-wrap gap-2">
            {kinds.map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setFilter(k)}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                  filter === k ? "bg-slate-900 text-white" : "bg-white text-slate-700 ring-1 ring-slate-200"
                }`}
              >
                {k === "all" ? "All" : k}
              </button>
            ))}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {filtered.map((r) => (
              <article
                key={r.id}
                className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <span
                    className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ring-1 ${KIND_STYLES[r.kind] ?? "bg-slate-100 text-slate-800 ring-slate-200"}`}
                  >
                    {r.kind}
                  </span>
                  {r.durationMinutes != null ? (
                    <span className="text-xs font-medium text-slate-500">{r.durationMinutes} min</span>
                  ) : null}
                </div>
                <h2 className="mt-3 font-display text-lg font-semibold text-slate-900">{r.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{r.summary}</p>
                {r.courseName ? (
                  <p className="mt-3 text-xs font-semibold text-teal-800">
                    Linked course:{" "}
                    {r.courseSlug ? (
                      <Link to={`/courses/${r.courseSlug}`} className="underline hover:text-teal-950">
                        {r.courseName}
                      </Link>
                    ) : (
                      <Link to="/courses" className="underline hover:text-teal-950">
                        {r.courseName}
                      </Link>
                    )}
                  </p>
                ) : (
                  <p className="mt-3 text-xs text-slate-500">Applies across courses</p>
                )}
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {r.tags.map((t) => (
                    <span key={t} className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] text-slate-700">
                      {t}
                    </span>
                  ))}
                </div>
                <span className="mt-4 inline-flex items-center text-xs font-semibold text-slate-400">
                  Open in ScholarMind reader (preview)
                </span>
              </article>
            ))}
          </div>

          {filtered.length === 0 ? (
            <p className="text-sm text-slate-600">No items match this filter.</p>
          ) : null}
        </>
      )}
    </AppShell>
  );
}
