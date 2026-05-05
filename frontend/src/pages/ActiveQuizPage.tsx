import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client.ts";
import { AppShell } from "../components/AppShell.tsx";

interface ActiveRow {
  attemptId: string;
  quizId: string;
  title: string;
  courseName: string;
  moduleSummary: string | null;
  startedAt: string;
  estimatedMinutes: number;
  difficulty: string;
  questionCount: number;
  answeredCount: number;
}

export function ActiveQuizPage() {
  const [items, setItems] = useState<ActiveRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api<{ items: ActiveRow[] }>("/api/attempts/active");
      setItems(res.items);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load active quizzes");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <AppShell
      sidebarActive="quiz"
      eyebrow="Sessions"
      title="Active Quiz"
      subtitle="Resume in-progress assessments. Your answers are saved automatically."
    >
      {loading ? (
        <p className="text-sm text-slate-600">Checking for active sessions…</p>
      ) : error ? (
        <p className="text-sm text-red-700">{error}</p>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-10 text-center shadow-sm">
          <p className="font-display text-lg font-semibold text-slate-900">No quiz in progress</p>
          <p className="mt-2 text-sm text-slate-600">
            Start an assessment from the dashboard or a course page.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/"
              className="rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800"
            >
              Go to Dashboard
            </Link>
            <Link
              to="/courses"
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
            >
              Browse courses
            </Link>
          </div>
        </div>
      ) : (
        <ul className="space-y-4">
          {items.map((a) => {
            const pct =
              a.questionCount > 0 ? Math.round((a.answeredCount / a.questionCount) * 100) : 0;
            return (
              <li
                key={a.attemptId}
                className="rounded-2xl border border-amber-200 bg-amber-50/50 p-5 shadow-sm"
              >
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide text-amber-900">In progress</p>
                    <h2 className="mt-1 font-display text-xl font-semibold text-slate-900">{a.courseName}</h2>
                    <p className="text-sm font-medium text-slate-800">{a.title}</p>
                    {a.moduleSummary ? (
                      <p className="mt-2 text-sm text-slate-600">{a.moduleSummary}</p>
                    ) : null}
                    <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-600">
                      <span className="rounded-full bg-white px-2 py-1 font-medium shadow-sm">
                        {a.answeredCount}/{a.questionCount} answered
                      </span>
                      <span className="rounded-full bg-white px-2 py-1 font-medium shadow-sm">
                        {a.estimatedMinutes} min est.
                      </span>
                      <span className="rounded-full bg-white px-2 py-1 font-medium shadow-sm">
                        {a.difficulty}
                      </span>
                    </div>
                    <div className="mt-4 h-2 max-w-md overflow-hidden rounded-full bg-white">
                      <div className="h-full rounded-full bg-teal-600" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                  <Link
                    to={`/quiz/${a.attemptId}`}
                    className="shrink-0 rounded-xl bg-teal-700 px-5 py-2.5 text-center text-sm font-semibold text-white hover:bg-teal-800"
                  >
                    Resume
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </AppShell>
  );
}
