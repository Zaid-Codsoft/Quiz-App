import type { ReactNode } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./context/AuthContext.tsx";
import { ActiveQuizPage } from "./pages/ActiveQuizPage.tsx";
import { CourseDetailPage } from "./pages/CourseDetailPage.tsx";
import { CoursesPage } from "./pages/CoursesPage.tsx";
import { DashboardPage } from "./pages/DashboardPage.tsx";
import { HistoryPage } from "./pages/HistoryPage.tsx";
import { LibraryPage } from "./pages/LibraryPage.tsx";
import { LoginPage } from "./pages/LoginPage.tsx";
import { QuizSessionPage } from "./pages/QuizSessionPage.tsx";
import { RegisterPage } from "./pages/RegisterPage.tsx";
import { ResultsPage } from "./pages/ResultsPage.tsx";
import { ReviewSubmitPage } from "./pages/ReviewSubmitPage.tsx";

function Protected({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-slate-600">
        Loading ScholarMind…
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route
        path="/"
        element={
          <Protected>
            <DashboardPage />
          </Protected>
        }
      />
      <Route
        path="/courses"
        element={
          <Protected>
            <CoursesPage />
          </Protected>
        }
      />
      <Route
        path="/courses/:slug"
        element={
          <Protected>
            <CourseDetailPage />
          </Protected>
        }
      />
      <Route
        path="/library"
        element={
          <Protected>
            <LibraryPage />
          </Protected>
        }
      />
      <Route
        path="/active"
        element={
          <Protected>
            <ActiveQuizPage />
          </Protected>
        }
      />
      <Route
        path="/history"
        element={
          <Protected>
            <HistoryPage />
          </Protected>
        }
      />
      <Route
        path="/quiz/:attemptId"
        element={
          <Protected>
            <QuizSessionPage />
          </Protected>
        }
      />
      <Route
        path="/quiz/:attemptId/review"
        element={
          <Protected>
            <ReviewSubmitPage />
          </Protected>
        }
      />
      <Route
        path="/results/:attemptId"
        element={
          <Protected>
            <ResultsPage />
          </Protected>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
