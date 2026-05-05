import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../api/client.ts";
import { AppShell } from "../components/AppShell.tsx";

interface SessionPayload {
  attempt: {
    id: string;
    startedAt: string;
    submittedAt: string | null;
    submitted: boolean;
  };
  quiz: {
    title: string;
    courseName: string;
    moduleSummary: string | null;
  };
  questions: Array<{
    id: string;
    orderIndex: number;
    text: string;
    answer: {
      optionId: string | null;
      flagged: boolean;
    } | null;
  }>;
}

export function ReviewSubmitPage() {
  const { attemptId } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState<SessionPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [tick, setTick] = useState(0);

  const load = useCallback(async () => {
    if (!attemptId) return;
    try {
      const res = await api<SessionPayload>(`/api/attempts/${attemptId}`);
      if (res.attempt.submitted) {
        navigate(`/results/${attemptId}`, { replace: true });
        return;
      }
      setData(res);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load attempt");
    }
  }, [attemptId, navigate]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    const id = window.setInterval(() => setTick((t) => t + 1), 1000);
    return () => window.clearInterval(id);
  }, []);

  const elapsedSeconds = useMemo(() => {
    if (!data?.attempt.startedAt) return 0;
    const start = new Date(data.attempt.startedAt).getTime();
    return Math.max(0, Math.floor((Date.now() - start) / 1000));
  }, [data?.attempt.startedAt, tick]);

  const stats = useMemo(() => {
    if (!data) return { answered: 0, flagged: 0, unanswered: 0, total: 0 };
    const total = data.questions.length;
    const answered = data.questions.filter((q) => q.answer?.optionId).length;
    const flagged = data.questions.filter((q) => q.answer?.flagged).length;
    return {
      answered,
      flagged,
      unanswered: total - answered,
      total,
    };
  }, [data]);

  async function submit() {
    if (!attemptId) return;
    setBusy(true);
    setError(null);
    try {
      await api(`/api/attempts/${attemptId}/submit`, {
        method: "POST",
        body: JSON.stringify({ timeSeconds: elapsedSeconds }),
      });
      navigate(`/results/${attemptId}`, { replace: true });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Submit failed");
    } finally {
      setBusy(false);
    }
  }

  if (!attemptId) return null;

  return (
    <AppShell
      sidebarActive="quiz"
      eyebrow={`Learning Path · ${data?.quiz.courseName ?? "…"}`}
      title="Review & Submit"
      subtitle={
        data?.quiz.moduleSummary ??
        "Once submitted, you will not be able to change your answers. Review flagged and unanswered questions."
      }
      rightSlot={
        <Link
          to={`/quiz/${attemptId}`}
          className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          Back to Quiz
        </Link>
      }
    >
      {error ? <p className="text-sm text-red-700">{error}</p> : null}

      {!data && !error ? (
        <p className="text-sm text-slate-600">Loading summary…</p>
      ) : null}

      {data ? (
        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap gap-4">
              <div className="rounded-xl bg-teal-50 px-4 py-3">
                <p className="text-xs font-semibold uppercase text-teal-900">Questions completed</p>
                <p className="mt-1 text-2xl font-semibold text-teal-950">
                  {stats.answered}/{stats.total}
                </p>
              </div>
              <div className="rounded-xl bg-amber-50 px-4 py-3">
                <p className="text-xs font-semibold uppercase text-amber-900">Flagged</p>
                <p className="mt-1 text-2xl font-semibold text-amber-950">{stats.flagged}</p>
              </div>
              <div className="rounded-xl bg-slate-50 px-4 py-3">
                <p className="text-xs font-semibold uppercase text-slate-600">Unanswered</p>
                <p className="mt-1 text-2xl font-semibold text-slate-900">{stats.unanswered}</p>
              </div>
            </div>

            <h2 className="mt-8 font-display text-lg font-semibold text-slate-900">Question breakdown</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {data.questions.map((q, i) => {
                const answered = !!q.answer?.optionId;
                const flagged = q.answer?.flagged;
                return (
                  <Link
                    key={q.id}
                    to={`/quiz/${attemptId}`}
                    state={{ questionIndex: i }}
                    className={`flex h-11 w-11 items-center justify-center rounded-lg text-xs font-bold ${
                      flagged
                        ? "border-2 border-amber-400 bg-amber-50 text-amber-900"
                        : answered
                          ? "bg-emerald-100 text-emerald-900"
                          : "border border-slate-200 bg-slate-50 text-slate-700"
                    }`}
                  >
                    Q{i + 1}
                  </Link>
                );
              })}
            </div>

            <div className="mt-10 rounded-2xl border border-amber-100 bg-amber-50/60 p-5">
              <h3 className="font-semibold text-amber-950">Ready to finish?</h3>
              <p className="mt-2 text-sm text-amber-950/90">
                Once submitted, you will not be able to change your answers. Ensure you have reviewed all flagged and
                unanswered questions.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void submit()}
                  className="rounded-xl bg-teal-700 px-6 py-3 text-sm font-semibold text-white shadow hover:bg-teal-800 disabled:opacity-60"
                >
                  {busy ? "Submitting…" : "Submit quiz"}
                </button>
                <Link
                  to="/"
                  className="inline-flex items-center rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50"
                >
                  Return to Dashboard
                </Link>
              </div>
            </div>
          </section>

          <aside className="space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-xs font-semibold uppercase text-slate-500">{data.quiz.title}</p>
              <p className="mt-2 text-sm text-slate-600">
                Session time <span className="font-semibold text-slate-900">{elapsedSeconds}s</span>
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 text-sm text-slate-700">
              Need another pass? Use the numbered tiles to jump back into the quiz before submitting.
            </div>
          </aside>
        </div>
      ) : null}
    </AppShell>
  );
}
