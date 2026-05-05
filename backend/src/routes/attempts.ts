import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../middleware/auth.js";
import type { Confidence } from "@prisma/client";

const router = Router();
router.use(requireAuth);

function stripCorrect(options: { id: string; label: string; text: string }[]) {
  return options.map((o) => ({ id: o.id, label: o.label, text: o.text }));
}

router.get("/active", async (req, res) => {
  const rows = await prisma.quizAttempt.findMany({
    where: { userId: req.userId!, submittedAt: null },
    orderBy: { startedAt: "desc" },
    include: {
      quiz: { include: { _count: { select: { questions: true } } } },
      answers: { select: { optionId: true } },
    },
  });
  res.json({
    items: rows.map((a) => ({
      attemptId: a.id,
      quizId: a.quizId,
      title: a.quiz.title,
      courseName: a.quiz.courseName,
      moduleSummary: a.quiz.moduleSummary,
      startedAt: a.startedAt,
      estimatedMinutes: a.quiz.estimatedMinutes,
      difficulty: a.quiz.difficulty,
      questionCount: a.quiz._count.questions,
      answeredCount: a.answers.filter((x) => x.optionId != null).length,
    })),
  });
});

router.get("/history", async (req, res) => {
  const rows = await prisma.quizAttempt.findMany({
    where: { userId: req.userId!, submittedAt: { not: null } },
    orderBy: { submittedAt: "desc" },
    take: 100,
    include: { quiz: true },
  });
  res.json({
    items: rows.map((a) => ({
      attemptId: a.id,
      quizId: a.quizId,
      title: a.quiz.title,
      courseName: a.quiz.courseName,
      submittedAt: a.submittedAt,
      score: a.score,
      maxScore: a.maxScore,
      percent:
        a.maxScore > 0 ? Math.round((a.score / a.maxScore) * 100) : 0,
      timeSeconds: a.timeSeconds,
    })),
  });
});

router.post("/", async (req, res) => {
  const schema = z.object({ quizId: z.string().uuid() });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }
  const quiz = await prisma.quiz.findUnique({
    where: { id: parsed.data.quizId },
    include: {
      questions: {
        orderBy: { orderIndex: "asc" },
        include: { options: { orderBy: { label: "asc" } } },
      },
    },
  });
  if (!quiz || quiz.questions.length === 0) {
    res.status(404).json({ error: "Quiz not found or has no questions" });
    return;
  }

  const existing = await prisma.quizAttempt.findFirst({
    where: { userId: req.userId!, quizId: quiz.id, submittedAt: null },
    include: {
      answers: true,
      quiz: {
        include: {
          questions: {
            orderBy: { orderIndex: "asc" },
            include: { options: { orderBy: { label: "asc" } } },
          },
        },
      },
    },
  });

  if (existing) {
    res.json(formatAttemptResponse(existing));
    return;
  }

  const attempt = await prisma.quizAttempt.create({
    data: {
      userId: req.userId!,
      quizId: quiz.id,
      maxScore: quiz.questions.length,
      answers: {
        create: quiz.questions.map((q) => ({
          questionId: q.id,
        })),
      },
    },
    include: {
      answers: { include: { question: { include: { options: true } } } },
      quiz: {
        include: {
          questions: {
            orderBy: { orderIndex: "asc" },
            include: { options: { orderBy: { label: "asc" } } },
          },
        },
      },
    },
  });

  res.status(201).json(formatAttemptResponse(attempt));
});

router.get("/:id/results", async (req, res) => {
  const attempt = await prisma.quizAttempt.findFirst({
    where: { id: req.params.id, userId: req.userId! },
    include: {
      quiz: true,
      answers: {
        include: {
          question: { include: { options: true } },
        },
      },
    },
  });
  if (!attempt || !attempt.submittedAt) {
    res.status(404).json({ error: "Results not available" });
    return;
  }
  res.json(formatResults(attempt));
});

router.get("/:id", async (req, res) => {
  const attempt = await prisma.quizAttempt.findFirst({
    where: { id: req.params.id, userId: req.userId! },
    include: {
      answers: { include: { question: { include: { options: true } } } },
      quiz: {
        include: {
          questions: {
            orderBy: { orderIndex: "asc" },
            include: { options: { orderBy: { label: "asc" } } },
          },
        },
      },
    },
  });
  if (!attempt) {
    res.status(404).json({ error: "Attempt not found" });
    return;
  }
  res.json(formatAttemptResponse(attempt));
});

const patchSchema = z.object({
  questionId: z.string().uuid(),
  optionId: z.string().uuid().nullable().optional(),
  confidence: z.enum(["GUESSING", "UNSURE", "FAIRLY_SURE", "VERY_CONFIDENT"]).nullable().optional(),
  flagged: z.boolean().optional(),
});

router.patch("/:id/answer", async (req, res) => {
  const parsed = patchSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }
  const attempt = await prisma.quizAttempt.findFirst({
    where: { id: req.params.id, userId: req.userId!, submittedAt: null },
  });
  if (!attempt) {
    res.status(404).json({ error: "Active attempt not found" });
    return;
  }
  const answer = await prisma.attemptAnswer.findFirst({
    where: { attemptId: attempt.id, questionId: parsed.data.questionId },
  });
  if (!answer) {
    res.status(404).json({ error: "Question not in this attempt" });
    return;
  }

  const data: {
    optionId?: string | null;
    confidence?: Confidence | null;
    flagged?: boolean;
  } = {};
  if (parsed.data.optionId !== undefined) data.optionId = parsed.data.optionId;
  if (parsed.data.confidence !== undefined)
    data.confidence = parsed.data.confidence as Confidence | null;
  if (parsed.data.flagged !== undefined) data.flagged = parsed.data.flagged;

  await prisma.attemptAnswer.update({
    where: { id: answer.id },
    data,
  });

  const full = await prisma.quizAttempt.findFirst({
    where: { id: attempt.id },
    include: {
      answers: { include: { question: { include: { options: true } } } },
      quiz: {
        include: {
          questions: {
            orderBy: { orderIndex: "asc" },
            include: { options: { orderBy: { label: "asc" } } },
          },
        },
      },
    },
  });
  res.json(formatAttemptResponse(full!));
});

const submitSchema = z.object({
  timeSeconds: z.number().int().min(0).optional(),
});

router.post("/:id/submit", async (req, res) => {
  const parsed = submitSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }
  const attempt = await prisma.quizAttempt.findFirst({
    where: { id: req.params.id, userId: req.userId!, submittedAt: null },
    include: {
      answers: {
        include: { question: { include: { options: true } } },
      },
    },
  });
  if (!attempt) {
    res.status(404).json({ error: "Active attempt not found" });
    return;
  }

  let score = 0;
  for (const a of attempt.answers) {
    const selected = a.optionId
      ? a.question.options.find((o) => o.id === a.optionId)
      : null;
    if (selected?.isCorrect) score += 1;
  }

  const updated = await prisma.quizAttempt.update({
    where: { id: attempt.id },
    data: {
      submittedAt: new Date(),
      score,
      timeSeconds: parsed.data.timeSeconds ?? null,
    },
    include: {
      quiz: true,
      answers: {
        include: {
          question: { include: { options: true } },
        },
      },
    },
  });

  res.json(formatResults(updated));
});

function formatAttemptResponse(attempt: {
  id: string;
  quizId: string;
  startedAt: Date;
  submittedAt: Date | null;
  score: number;
  maxScore: number;
  timeSeconds: number | null;
  answers: Array<{
    questionId: string;
    optionId: string | null;
    confidence: Confidence | null;
    flagged: boolean;
  }>;
  quiz: {
    id: string;
    title: string;
    courseName: string;
    moduleSummary: string | null;
    estimatedMinutes: number;
    difficulty: string;
    questions: Array<{
      id: string;
      orderIndex: number;
      text: string;
      hint: string | null;
      options: Array<{ id: string; label: string; text: string; isCorrect: boolean }>;
    }>;
  };
}) {
  const submitted = !!attempt.submittedAt;
  const questions = attempt.quiz.questions.map((q) => {
    const ans = attempt.answers.find((a) => a.questionId === q.id);
    return {
      id: q.id,
      orderIndex: q.orderIndex,
      text: q.text,
      hint: q.hint,
      options: submitted ? q.options : stripCorrect(q.options),
      answer: ans
        ? {
            optionId: ans.optionId,
            confidence: ans.confidence,
            flagged: ans.flagged,
          }
        : null,
    };
  });

  return {
    attempt: {
      id: attempt.id,
      quizId: attempt.quizId,
      startedAt: attempt.startedAt,
      submittedAt: attempt.submittedAt,
      score: attempt.score,
      maxScore: attempt.maxScore,
      timeSeconds: attempt.timeSeconds,
      submitted,
    },
    quiz: {
      id: attempt.quiz.id,
      title: attempt.quiz.title,
      courseName: attempt.quiz.courseName,
      moduleSummary: attempt.quiz.moduleSummary,
      estimatedMinutes: attempt.quiz.estimatedMinutes,
      difficulty: attempt.quiz.difficulty,
    },
    questions,
  };
}

function formatResults(
  attempt: {
    id: string;
    quizId: string;
    startedAt: Date;
    submittedAt: Date | null;
    score: number;
    maxScore: number;
    timeSeconds: number | null;
    quiz: {
      title: string;
      courseName: string;
      moduleSummary: string | null;
    };
    answers: Array<{
      optionId: string | null;
      question: {
        id: string;
        orderIndex: number;
        text: string;
        explanation: string | null;
        options: Array<{ id: string; label: string; text: string; isCorrect: boolean }>;
      };
    }>;
  },
) {
  const items = attempt.answers
    .map((a) => {
      const correct = a.question.options.find((o) => o.isCorrect);
      const selected = a.optionId
        ? a.question.options.find((o) => o.id === a.optionId)
        : null;
      const correctAnswer = correct?.text ?? "";
      const isCorrect = !!selected?.isCorrect;
      return {
        questionId: a.question.id,
        orderIndex: a.question.orderIndex,
        prompt: a.question.text,
        isCorrect,
        yourAnswer: selected?.text ?? null,
        correctAnswer,
        explanation: a.question.explanation,
      };
    })
    .sort((x, y) => x.orderIndex - y.orderIndex);

  return {
    attempt: {
      id: attempt.id,
      quizId: attempt.quizId,
      title: attempt.quiz.title,
      courseName: attempt.quiz.courseName,
      moduleSummary: attempt.quiz.moduleSummary,
      startedAt: attempt.startedAt,
      submittedAt: attempt.submittedAt,
      score: attempt.score,
      maxScore: attempt.maxScore,
      timeSeconds: attempt.timeSeconds,
    },
    breakdown: items,
  };
}

export default router;
