import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.use(requireAuth);

router.get("/", async (req, res) => {
  const quizzes = await prisma.quiz.findMany({
    orderBy: { title: "asc" },
    include: {
      _count: { select: { questions: true } },
      attempts: {
        where: { userId: req.userId!, submittedAt: { not: null } },
        orderBy: { submittedAt: "desc" },
        take: 1,
        select: { id: true, score: true, maxScore: true, submittedAt: true },
      },
    },
  });
  const inProgress = await prisma.quizAttempt.findMany({
    where: { userId: req.userId!, submittedAt: null },
    include: { quiz: true },
  });
  const inProgressByQuiz = new Map(inProgress.map((a) => [a.quizId, a]));

  res.json({
    quizzes: quizzes.map((q) => ({
      id: q.id,
      title: q.title,
      courseName: q.courseName,
      moduleSummary: q.moduleSummary,
      estimatedMinutes: q.estimatedMinutes,
      difficulty: q.difficulty,
      questionCount: q._count.questions,
      lastAttempt: q.attempts[0] ?? null,
      inProgressAttempt: inProgressByQuiz.get(q.id)
        ? {
            id: inProgressByQuiz.get(q.id)!.id,
            startedAt: inProgressByQuiz.get(q.id)!.startedAt,
          }
        : null,
    })),
  });
});

router.get("/:id", async (req, res) => {
  const quiz = await prisma.quiz.findUnique({
    where: { id: req.params.id },
    include: {
      questions: {
        orderBy: { orderIndex: "asc" },
        include: { options: { orderBy: { label: "asc" } } },
      },
    },
  });
  if (!quiz) {
    res.status(404).json({ error: "Quiz not found" });
    return;
  }
  res.json({
    quiz: {
      id: quiz.id,
      title: quiz.title,
      courseName: quiz.courseName,
      moduleSummary: quiz.moduleSummary,
      estimatedMinutes: quiz.estimatedMinutes,
      difficulty: quiz.difficulty,
      questionCount: quiz.questions.length,
    },
  });
});

export default router;
