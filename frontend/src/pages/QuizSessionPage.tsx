import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { api } from "../api/client.ts";
import { AppShell } from "../components/AppShell.tsx";

type Confidence = "GUESSING" | "UNSURE" | "FAIRLY_SURE" | "VERY_CONFIDENT" | null;

interface SessionPayload {
  attempt: {
    id: string;
    quizId: string;
    startedAt: string;
    submittedAt: string | null;
    score: number;
    maxScore: number;
    timeSeconds: number | null;
    submitted: boolean;
  };
  quiz: {
    id: string;
    title: string;
    courseName: string;
    moduleSummary: string | null;
    estimatedMinutes: number;
    difficulty: string;
  };
  questions: Array<{
    id: string;
    orderIndex: number;
    text: string;
    hint: string | null;
    options: Array<{ id: string; label: string; text: string }>;
    answer: {
      optionId: string | null;
      confidence: Confidence;
      flagged: boolean;
    } | null;
  }>;
}

const CONFIDENCE: { value: Exclude<Confidence, null>; label: string }[] = [
  { value: "GUESSING", label: "Just guessing" },
  { value: "UNSURE", label: "Uncertain" },
  { value: "FAIRLY_SURE", label: "Fairly sure" },
  { value: "VERY_CONFIDENT", label: "Very confident" },
];

export function QuizSessionPage() {
  const { attemptId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [data, setData] = useState<SessionPayload | null>(null);
  const [index, setIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  const load = useCallback(async () => {
    if (!attemptId) return;
    setError(null);
    try {
      const res = await api<SessionPayload>(`/api/attempts/${attemptId}`);
      if (res.attempt.submitted) {
        navigate(`/results/${attemptId}`, { replace: true });
        return;
      }
      setData(res);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load quiz");
    }
  }, [attemptId, navigate]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    const idx = (location.state as { questionIndex?: number } | null)?.questionIndex;
    if (typeof idx === "number" && data?.questions[idx]) setIndex(idx);
  }, [location.state, data?.questions]);

  useEffect(() => {
    const id = window.setInterval(() => setTick((t) => t + 1), 1000);
    return () => window.clearInterval(id);
  }, []);

  const elapsedSeconds = useMemo(() => {
    if (!data?.attempt.startedAt) return 0;
    const start = new Date(data.attempt.startedAt).getTime();
    return Math.max(0, Math.floor((Date.now() - start) / 1000));
  }, [data?.attempt.startedAt, tick]);

  const fmtTime = (total: number) => {
    const m = Math.floor(total / 60);
    const s = total % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const q = data?.questions[index];
  const total = data?.questions.length ?? 0;

  async function patchAnswer(body: {
    questionId: string;
    optionId?: string | null;
    confidence?: Confidence;
    flagged?: boolean;
  }) {
    if (!attemptId) return;
    const res = await api<SessionPayload>(`/api/attempts/${attemptId}/answer`, {
      method: "PATCH",
      body: JSON.stringify(body),
    });
    setData(res);
  }

  const pct =
    data && total > 0
      ? Math.round(
          (data.questions.filter((x) => x.answer?.optionId).length / total) * 100,
        )
      : 0;

  if (!attemptId) return null;

  return (
    <AppShell
      sidebarActive="quiz"
      eyebrow={`Learning Path · ${data?.quiz.courseName ?? "…"}`}
      title={data?.quiz.title ?? "Assessment"}
      subtitle={data?.quiz.moduleSummary ?? undefined}
      rightSlot={
        <div className="flex items-center gap-3">
          <div className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 shadow-sm">
            <span className="text-slate-500">Timer </span>
            {fmtTime(elapsedSeconds)}
          </div>
          <Link
            to="/"
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Dashboard
          </Link>
        </div>
      }
    >
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
      {!data && !error ? (
        <p className="text-sm text-slate-600">Preparing your session…</p>
      ) : null}

      {data && q ? (
        <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Question {index + 1} of {total}
                </p>
                <div className="mt-2 h-2 max-w-md overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-teal-600 transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
              <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-900">
                {pct}% Complete
              </span>
            </div>

            {q.hint ? (
              <p className="rounded-xl border border-amber-100 bg-amber-50/80 px-4 py-3 text-sm text-amber-950">
                <span className="font-semibold">Consider: </span>
                {q.hint}
              </p>
            ) : null}

            <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="font-display text-lg font-semibold leading-relaxed text-slate-900 md:text-xl">
                {q.text}
              </h2>
              <div className="mt-6 space-y-3">
                {q.options.map((opt) => {
                  const selected = q.answer?.optionId === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        void patchAnswer({ questionId: q.id, optionId: opt.id })
                      }
                      className={`flex w-full gap-3 rounded-2xl border px-4 py-4 text-left text-sm transition ${
                        selected
                          ? "border-teal-500 bg-teal-50/90 shadow-sm"
                          : "border-slate-200 hover:border-teal-200 hover:bg-slate-50"
                      }`}
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white">
                        {opt.label}
                      </span>
                      <span className="text-slate-800">{opt.text}</span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-8 border-t border-slate-100 pt-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Confidence level
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      void patchAnswer({
                        questionId: q.id,
                        flagged: !q.answer?.flagged,
                      })
                    }
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                      q.answer?.flagged
                        ? "bg-amber-100 text-amber-900"
                        : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    Flag for Review
                  </button>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {CONFIDENCE.map((c) => {
                    const active = q.answer?.confidence === c.value;
                    return (
                      <button
                        key={c.value}
                        type="button"
                        onClick={() =>
                          void patchAnswer({
                            questionId: q.id,
                            confidence: c.value,
                          })
                        }
                        className={`rounded-xl px-2 py-2 text-center text-[11px] font-semibold uppercase tracking-wide ${
                          active
                            ? "bg-teal-700 text-white shadow"
                            : "border border-slate-200 bg-white text-slate-600 hover:border-teal-200"
                        }`}
                      >
                        {c.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <button
                  type="button"
                  disabled={index === 0}
                  onClick={() => setIndex((i) => Math.max(0, i - 1))}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-800 disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={index >= total - 1}
                  onClick={() => setIndex((i) => Math.min(total - 1, i + 1))}
                  className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white disabled:opacity-40"
                >
                  Next Question
                </button>
                <Link
                  to={`/quiz/${attemptId}/review`}
                  className="ml-auto rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
                >
                  Review &amp; Submit
                </Link>
              </div>
            </article>
          </div>

          <aside className="space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Navigator</p>
              <div className="mt-4 grid grid-cols-5 gap-2">
                {data.questions.map((item, i) => {
                  const answered = !!item.answer?.optionId;
                  const flagged = item.answer?.flagged;
                  const active = i === index;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setIndex(i)}
                      title={
                        flagged ? "Flagged" : answered ? "Answered" : "Unanswered"
                      }
                      className={`flex h-10 items-center justify-center rounded-lg text-xs font-bold ${
                        active
                          ? "bg-teal-700 text-white shadow"
                          : flagged
                            ? "border-2 border-amber-400 bg-amber-50 text-amber-900"
                            : answered
                              ? "bg-emerald-100 text-emerald-900"
                              : "border border-slate-200 bg-slate-50 text-slate-700"
                      }`}
                    >
                      {i + 1}
                    </button>
                  );
                })}
              </div>
              <div className="mt-4 space-y-2 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded bg-emerald-100 ring-1 ring-emerald-300" /> Answered
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded bg-slate-50 ring-1 ring-slate-200" /> Unanswered
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded bg-amber-50 ring-2 ring-amber-400" /> Flagged
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
              <p className="font-semibold text-slate-900">ScholarMind</p>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                Stay focused — your answers save automatically. Use flags to revisit tricky items before you submit.
              </p>
            </div>
          </aside>
        </div>
      ) : null}
    </AppShell>
  );
}
