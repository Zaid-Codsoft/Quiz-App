import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();
router.use(requireAuth);

router.get("/", async (_req, res) => {
  const courses = await prisma.course.findMany({
    orderBy: { orderIndex: "asc" },
  });
  const quizzes = await prisma.quiz.findMany({
    include: { _count: { select: { questions: true } } },
    orderBy: { title: "asc" },
  });
  const byCourse = new Map<string, typeof quizzes>();
  for (const q of quizzes) {
    const list = byCourse.get(q.courseName) ?? [];
    list.push(q);
    byCourse.set(q.courseName, list);
  }
  res.json({
    courses: courses.map((c) => ({
      id: c.id,
      slug: c.slug,
      name: c.name,
      tagline: c.tagline,
      description: c.description,
      outcomes: c.outcomes as string[],
      quizzes: (byCourse.get(c.name) ?? []).map((q) => ({
        id: q.id,
        title: q.title,
        moduleSummary: q.moduleSummary,
        estimatedMinutes: q.estimatedMinutes,
        difficulty: q.difficulty,
        questionCount: q._count.questions,
      })),
    })),
  });
});

router.get("/:slug", async (req, res) => {
  const course = await prisma.course.findUnique({
    where: { slug: req.params.slug },
  });
  if (!course) {
    res.status(404).json({ error: "Course not found" });
    return;
  }
  const quizzes = await prisma.quiz.findMany({
    where: { courseName: course.name },
    include: { _count: { select: { questions: true } } },
    orderBy: { title: "asc" },
  });
  res.json({
    course: {
      id: course.id,
      slug: course.slug,
      name: course.name,
      tagline: course.tagline,
      description: course.description,
      outcomes: course.outcomes as string[],
    },
    quizzes: quizzes.map((q) => ({
      id: q.id,
      title: q.title,
      moduleSummary: q.moduleSummary,
      estimatedMinutes: q.estimatedMinutes,
      difficulty: q.difficulty,
      questionCount: q._count.questions,
    })),
  });
});

export default router;
