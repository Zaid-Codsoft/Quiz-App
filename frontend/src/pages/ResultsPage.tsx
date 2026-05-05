import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api/client.ts";
import { AppShell } from "../components/AppShell.tsx";

interface ResultsPayload {
  attempt: {
    id: string;
    quizId: string;
    title: string;
    courseName: string;
    moduleSummary: string | null;
    startedAt: string;
    submittedAt: string | null;
    score: number;
    maxScore: number;
    timeSeconds: number | null;
  };
  breakdown: Array<{
    questionId: string;
    orderIndex: number;
    prompt: string;
    isCorrect: boolean;
    yourAnswer: string | null;
    correctAnswer: string;
    explanation: string | null;
  }>;
}

export function ResultsPage() {
  const { attemptId } = useParams();
  const [data, setData] = useState<ResultsPayload | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!attemptId) return;
    try {
      const res = await api<ResultsPayload>(`/api/attempts/${attemptId}/results`);
      setData(res);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load results");
    }
  }, [attemptId]);

  useEffect(() => {
    void load();
  }, [load]);

  const pct =
    data && data.attempt.maxScore > 0
      ? Math.round((data.attempt.score / data.attempt.maxScore) * 100)
      : 0;

  const fmtDuration = (sec: number | null) => {
    if (sec == null) return "—";
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}m ${String(s).padStart(2, "0")}s`;
  };

  const feedback =
    pct >= 90
      ? "Excellent work. You demonstrated strong comprehension of core concepts."
      : pct >= 75
        ? "Solid performance — review missed items to deepen understanding."
        : "Keep practicing — focus on the explanations below and retry when ready.";

  if (!attemptId) return null;

  return (
    <AppShell
      sidebarActive="dashboard"
      eyebrow="Quiz completed"
      title={data?.attempt.title ?? "Results"}
      subtitle={data?.attempt.courseName}
      rightSlot={
        <Link
          to="/"
          className="rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
        >
          Return to Dashboard
        </Link>
      }
    >
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
      {!data && !error ? <p className="text-sm text-slate-600">Loading results…</p> : null}

      {data ? (
        <div className="space-y-8">
          <section className="grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-white p-6 shadow-sm md:col-span-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-emerald-900">Final Score</p>
              <p className="mt-3 font-display text-5xl font-semibold text-slate-900">
                {data.attempt.score}{" "}
                <span className="text-2xl font-medium text-slate-400">/ {data.attempt.maxScore}</span>
              </p>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-700">{feedback}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="text-xs font-semibold uppercase text-slate-500">Time taken</p>
              <p className="mt-2 text-2xl font-semibold text-slate-900">
                {fmtDuration(data.attempt.timeSeconds)}
              </p>
              <p className="mt-6 text-xs font-semibold uppercase text-slate-500">Accuracy</p>
              <p className="mt-2 text-2xl font-semibold text-slate-900">
                {data.attempt.score} / {data.attempt.maxScore} Correct
              </p>
              <p className="mt-2 text-sm text-teal-800">{pct}%</p>
            </div>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-slate-900">Question breakdown</h2>
            <div className="mt-4 space-y-4">
              {data.breakdown.map((row) => (
                <article
                  key={row.questionId}
                  className={`rounded-2xl border p-5 shadow-sm ${
                    row.isCorrect ? "border-emerald-200 bg-emerald-50/40" : "border-red-200 bg-red-50/40"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-bold uppercase tracking-wide text-slate-600">
                      Question {row.orderIndex + 1}
                    </p>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        row.isCorrect ? "bg-emerald-100 text-emerald-900" : "bg-red-100 text-red-900"
                      }`}
                    >
                      {row.isCorrect ? "Correct" : "Incorrect"}
                    </span>
                  </div>
                  <p className="mt-3 font-medium text-slate-900">{row.prompt}</p>
                  {!row.isCorrect ? (
                    <div className="mt-4 grid gap-3 md:grid-cols-2">
                      <div className="rounded-xl bg-white/80 p-3 text-sm">
                        <p className="text-xs font-semibold uppercase text-slate-500">Your answer</p>
                        <p className="mt-1 text-slate-800">{row.yourAnswer ?? "—"}</p>
                      </div>
                      <div className="rounded-xl bg-white/80 p-3 text-sm">
                        <p className="text-xs font-semibold uppercase text-slate-500">Correct answer</p>
                        <p className="mt-1 text-slate-800">{row.correctAnswer}</p>
                      </div>
                    </div>
                  ) : null}
                  {row.explanation ? (
                    <p className="mt-4 text-sm leading-relaxed text-slate-700">{row.explanation}</p>
                  ) : null}
                </article>
              ))}
            </div>
          </section>
        </div>
      ) : null}
    </AppShell>
  );
}
