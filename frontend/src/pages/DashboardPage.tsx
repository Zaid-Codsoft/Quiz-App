import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api/client.ts";
import { AppShell } from "../components/AppShell.tsx";
import { useAuth } from "../context/AuthContext.tsx";

interface QuizRow {
  id: string;
  title: string;
  courseName: string;
  moduleSummary: string | null;
  estimatedMinutes: number;
  difficulty: string;
  questionCount: number;
  lastAttempt: {
    id: string;
    score: number;
    maxScore: number;
    submittedAt: string;
  } | null;
  inProgressAttempt: { id: string; startedAt: string } | null;
}

export function DashboardPage() {
  const navigate = useNavigate();
  const { user, dashboard, logout } = useAuth();
  const [quizzes, setQuizzes] = useState<QuizRow[]>([]);
  const [tab, setTab] = useState<"all" | "active" | "completed">("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api<{ quizzes: QuizRow[] }>("/api/quizzes");
      setQuizzes(res.quizzes);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load quizzes");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const nextUp = useMemo(() => {
    const pending = quizzes.find((q) => !q.lastAttempt && !q.inProgressAttempt);
    return pending ?? quizzes[0] ?? null;
  }, [quizzes]);

  const filtered = useMemo(() => {
    if (tab === "active") return quizzes.filter((q) => q.inProgressAttempt);
    if (tab === "completed") return quizzes.filter((q) => q.lastAttempt && !q.inProgressAttempt);
    return quizzes;
  }, [quizzes, tab]);

  async function startOrResume(quizId: string) {
    const row = quizzes.find((q) => q.id === quizId);
    if (row?.inProgressAttempt) {
      navigate(`/quiz/${row.inProgressAttempt.id}`);
      return;
    }
    const res = await api<{ attempt: { id: string } }>("/api/attempts", {
      method: "POST",
      body: JSON.stringify({ quizId }),
    });
    navigate(`/quiz/${res.attempt.id}`);
  }

  const firstName = user?.name?.split(" ")[0] ?? "Scholar";

  return (
    <AppShell
      sidebarActive="dashboard"
      eyebrow="Learning Path · Modern Scholar"
      title={`Welcome back, ${firstName}.`}
      subtitle={
        dashboard
          ? `You have fresh assessments ready. ${dashboard.completedThisWeek} of ${dashboard.weeklyGoal} weekly quizzes completed.`
          : undefined
      }
      rightSlot={
        <div className="flex items-center gap-3">
          <div className="hidden text-right text-xs sm:block">
            <p className="font-semibold text-slate-800">{user?.streakDays ?? 0} Day Streak</p>
            <p className="text-slate-500">{user?.email}</p>
          </div>
          <button
            type="button"
            onClick={() => logout()}
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Sign out
          </button>
        </div>
      }
    >
      {loading ? (
        <p className="text-sm text-slate-600">Loading your workspace…</p>
      ) : error ? (
        <p className="text-sm text-red-700">{error}</p>
      ) : (
        <div className="space-y-8">
          <section className="grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-teal-100 bg-gradient-to-br from-teal-50 to-white p-5 shadow-sm md:col-span-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-teal-900">Next Up</p>
              {nextUp ? (
                <>
                  <h2 className="mt-2 font-display text-xl font-semibold text-slate-900">
                    {nextUp.courseName}
                  </h2>
                  <p className="mt-2 text-sm text-slate-600">{nextUp.moduleSummary}</p>
                  <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-slate-600">
                    <span className="rounded-full bg-white px-3 py-1 font-semibold shadow-sm">
                      {nextUp.questionCount} Questions
                    </span>
                    <span className="rounded-full bg-white px-3 py-1 font-semibold shadow-sm">
                      {nextUp.estimatedMinutes} min
                    </span>
                    <span className="rounded-full bg-white px-3 py-1 font-semibold shadow-sm">
                      {nextUp.difficulty} Difficulty
                    </span>
                  </div>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => void startOrResume(nextUp.id)}
                      className="rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-teal-800"
                    >
                      {nextUp.inProgressAttempt ? "Resume Quiz" : "Start Quiz"}
                    </button>
                    <span className="inline-flex items-center rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm text-slate-600">
                      Review Materials
                    </span>
                  </div>
                </>
              ) : (
                <p className="mt-2 text-sm text-slate-600">No quizzes available.</p>
              )}
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Weekly Progress
              </p>
              <p className="mt-3 text-3xl font-semibold text-slate-900">
                {dashboard?.weeklyProgressPercent ?? 0}%
              </p>
              <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-teal-600 transition-all"
                  style={{ width: `${dashboard?.weeklyProgressPercent ?? 0}%` }}
                />
              </div>
              <p className="mt-3 text-xs text-slate-500">
                {dashboard?.completedThisWeek ?? 0} of {dashboard?.weeklyGoal ?? 4} quizzes finished
                this week.
              </p>
            </div>
          </section>

          <section>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-lg font-semibold text-slate-900">My Quizzes</h2>
              <div className="flex gap-1 rounded-xl bg-slate-100/80 p-1">
                {(
                  [
                    ["all", "All"],
                    ["active", "Active"],
                    ["completed", "Completed"],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setTab(key)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                      tab === key ? "bg-white text-teal-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              {filtered.map((q) => {
                const status = q.inProgressAttempt
                  ? "IN PROGRESS"
                  : q.lastAttempt
                    ? "COMPLETED"
                    : "UPCOMING";
                const tone =
                  status === "IN PROGRESS"
                    ? "border-amber-200 bg-amber-50/50"
                    : status === "COMPLETED"
                      ? "border-emerald-200 bg-emerald-50/40"
                      : "border-slate-200 bg-white";
                return (
                  <div
                    key={q.id}
                    className={`flex flex-col gap-4 rounded-2xl border p-5 shadow-sm md:flex-row md:items-center md:justify-between ${tone}`}
                  >
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                        {status}
                      </p>
                      <h3 className="mt-1 font-semibold text-slate-900">{q.courseName}</h3>
                      <p className="mt-1 text-sm text-slate-600">{q.moduleSummary}</p>
                      <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-600">
                        <span className="rounded-md bg-white/80 px-2 py-1 font-medium shadow-sm">
                          {q.questionCount} items
                        </span>
                        <span className="rounded-md bg-white/80 px-2 py-1 font-medium shadow-sm">
                          {q.estimatedMinutes} min
                        </span>
                        <span className="rounded-md bg-white/80 px-2 py-1 font-medium shadow-sm">
                          {q.difficulty}
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2 md:flex-col md:items-end">
                      {q.inProgressAttempt ? (
                        <Link
                          to={`/quiz/${q.inProgressAttempt.id}`}
                          className="rounded-xl bg-teal-700 px-4 py-2 text-center text-sm font-semibold text-white hover:bg-teal-800"
                        >
                          Continue
                        </Link>
                      ) : q.lastAttempt ? (
                        <>
                          <p className="text-sm font-semibold text-emerald-900">
                            Score: {Math.round((q.lastAttempt.score / q.lastAttempt.maxScore) * 100)}%
                          </p>
                          <Link
                            to={`/results/${q.lastAttempt.id}`}
                            className="rounded-xl border border-emerald-300 bg-white px-4 py-2 text-center text-sm font-semibold text-emerald-900 hover:bg-emerald-50"
                          >
                            Review Answers
                          </Link>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => void startOrResume(q.id)}
                          className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
                        >
                          Start Quiz
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
              {filtered.length === 0 ? (
                <p className="text-sm text-slate-600">No quizzes in this tab.</p>
              ) : null}
            </div>
          </section>
        </div>
      )}
    </AppShell>
  );
}
