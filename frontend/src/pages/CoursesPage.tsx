import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client.ts";
import { AppShell } from "../components/AppShell.tsx";

interface CourseItem {
  id: string;
  slug: string;
  name: string;
  tagline: string | null;
  description: string;
  outcomes: string[];
  quizzes: Array<{
    id: string;
    title: string;
    questionCount: number;
    estimatedMinutes: number;
    difficulty: string;
  }>;
}

export function CoursesPage() {
  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api<{ courses: CourseItem[] }>("/api/courses");
      setCourses(res.courses);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load courses");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <AppShell
      sidebarActive="courses"
      eyebrow="Catalog"
      title="Courses"
      subtitle="Structured learning paths with assessments matched to each syllabus."
    >
      {loading ? (
        <p className="text-sm text-slate-600">Loading courses…</p>
      ) : error ? (
        <p className="text-sm text-red-700">{error}</p>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {courses.map((c) => (
            <article
              key={c.id}
              className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-teal-200 hover:shadow-md"
            >
              <h2 className="font-display text-xl font-semibold text-slate-900">{c.name}</h2>
              {c.tagline ? <p className="mt-1 text-sm font-medium text-teal-800">{c.tagline}</p> : null}
              <p className="mt-3 text-sm leading-relaxed text-slate-600">{c.description}</p>
              <ul className="mt-4 space-y-2 text-sm text-slate-700">
                {c.outcomes.slice(0, 4).map((o) => (
                  <li key={o} className="flex gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-600" />
                    <span>{o}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex flex-wrap gap-2 text-xs text-slate-600">
                <span className="rounded-full bg-slate-100 px-3 py-1 font-medium">
                  {c.quizzes.length} assessment{c.quizzes.length === 1 ? "" : "s"}
                </span>
              </div>
              <Link
                to={`/courses/${c.slug}`}
                className="mt-6 inline-flex w-fit items-center rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800"
              >
                View course &amp; quizzes
              </Link>
            </article>
          ))}
        </div>
      )}
    </AppShell>
  );
}
