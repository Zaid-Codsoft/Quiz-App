import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client.ts";
import { AppShell } from "../components/AppShell.tsx";

interface HistoryRow {
  attemptId: string;
  quizId: string;
  title: string;
  courseName: string;
  submittedAt: string | null;
  score: number;
  maxScore: number;
  percent: number;
  timeSeconds: number | null;
}

function formatDuration(sec: number | null) {
  if (sec == null) return "—";
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}m ${String(s).padStart(2, "0")}s`;
}

export function HistoryPage() {
  const [items, setItems] = useState<HistoryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api<{ items: HistoryRow[] }>("/api/attempts/history");
      setItems(res.items);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load history");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <AppShell
      sidebarActive="history"
      eyebrow="Past Results"
      title="History"
      subtitle="Submitted quizzes with scores and quick access to full review."
    >
      {loading ? (
        <p className="text-sm text-slate-600">Loading your history…</p>
      ) : error ? (
        <p className="text-sm text-red-700">{error}</p>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-10 text-center shadow-sm">
          <p className="font-display text-lg font-semibold text-slate-900">No completed quizzes yet</p>
          <p className="mt-2 text-sm text-slate-600">Finish an assessment to see it listed here.</p>
          <Link
            to="/courses"
            className="mt-6 inline-flex rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800"
          >
            Explore courses
          </Link>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Course / Quiz</th>
                <th className="hidden px-4 py-3 sm:table-cell">Submitted</th>
                <th className="px-4 py-3">Score</th>
                <th className="hidden px-4 py-3 md:table-cell">Time</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((row) => (
                <tr key={row.attemptId} className="hover:bg-slate-50/80">
                  <td className="px-4 py-4">
                    <p className="font-semibold text-slate-900">{row.courseName}</p>
                    <p className="text-slate-600">{row.title}</p>
                  </td>
                  <td className="hidden px-4 py-4 text-slate-600 sm:table-cell">
                    {row.submittedAt
                      ? new Date(row.submittedAt).toLocaleString(undefined, {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })
                      : "—"}
                  </td>
                  <td className="px-4 py-4">
                    <span className="font-semibold text-emerald-900">{row.percent}%</span>
                    <span className="text-slate-500">
                      {" "}
                      ({row.score}/{row.maxScore})
                    </span>
                  </td>
                  <td className="hidden px-4 py-4 text-slate-600 md:table-cell">
                    {formatDuration(row.timeSeconds)}
                  </td>
                  <td className="px-4 py-4 text-right">
                    <Link
                      to={`/results/${row.attemptId}`}
                      className="inline-flex rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-900 hover:bg-emerald-100"
                    >
                      Review
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AppShell>
  );
}
