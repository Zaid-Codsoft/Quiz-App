import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../api/client.ts";
import { AppShell } from "../components/AppShell.tsx";

interface Payload {
  course: {
    slug: string;
    name: string;
    tagline: string | null;
    description: string;
    outcomes: string[];
  };
  quizzes: Array<{
    id: string;
    title: string;
    moduleSummary: string | null;
    estimatedMinutes: number;
    difficulty: string;
    questionCount: number;
  }>;
}

export function CourseDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState<Payload | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!slug) return;
    setError(null);
    try {
      const res = await api<Payload>(`/api/courses/${encodeURIComponent(slug)}`);
      setData(res);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Course not found");
    }
  }, [slug]);

  useEffect(() => {
    void load();
  }, [load]);

  async function startQuiz(quizId: string) {
    const res = await api<{ attempt: { id: string } }>("/api/attempts", {
      method: "POST",
      body: JSON.stringify({ quizId }),
    });
    navigate(`/quiz/${res.attempt.id}`);
  }

  return (
    <AppShell
      sidebarActive="courses"
      eyebrow="Course"
      title={data?.course.name ?? "…"}
      subtitle={data?.course.tagline ?? undefined}
    >
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
      {!data && !error ? <p className="text-sm text-slate-600">Loading…</p> : null}

      {data ? (
        <div className="space-y-10">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm leading-relaxed text-slate-700">{data.course.description}</p>
            <h2 className="mt-6 font-display text-lg font-semibold text-slate-900">Learning outcomes</h2>
            <ul className="mt-3 space-y-2 text-sm text-slate-700">
              {data.course.outcomes.map((o) => (
                <li key={o} className="flex gap-2">
                  <span className="text-teal-700">✓</span>
                  {o}
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-slate-900">Assessments</h2>
            <div className="mt-4 space-y-4">
              {data.quizzes.map((q) => (
                <div
                  key={q.id}
                  className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-slate-50/80 p-5 md:flex-row md:items-center md:justify-between"
                >
                  <div>
                    <h3 className="font-semibold text-slate-900">{q.title}</h3>
                    {q.moduleSummary ? (
                      <p className="mt-2 text-sm text-slate-600">{q.moduleSummary}</p>
                    ) : null}
                    <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-600">
                      <span className="rounded-full bg-white px-2 py-1 font-medium shadow-sm">
                        {q.questionCount} questions
                      </span>
                      <span className="rounded-full bg-white px-2 py-1 font-medium shadow-sm">
                        {q.estimatedMinutes} min
                      </span>
                      <span className="rounded-full bg-white px-2 py-1 font-medium shadow-sm">
                        {q.difficulty}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => void startQuiz(q.id)}
                      className="rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
                    >
                      Start quiz
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <Link to="/courses" className="text-sm font-semibold text-teal-800 hover:underline">
            ← All courses
          </Link>
        </div>
      ) : null}
    </AppShell>
  );
}
