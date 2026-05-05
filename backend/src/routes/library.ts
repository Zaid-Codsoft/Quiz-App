import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();
router.use(requireAuth);

router.get("/", async (_req, res) => {
  const [resources, courses] = await Promise.all([
    prisma.libraryResource.findMany({
      orderBy: { orderIndex: "asc" },
    }),
    prisma.course.findMany({ select: { name: true, slug: true } }),
  ]);
  const slugByName = new Map(courses.map((c) => [c.name, c.slug]));
  res.json({
    resources: resources.map((r) => ({
      id: r.id,
      title: r.title,
      kind: r.kind,
      summary: r.summary,
      durationMinutes: r.durationMinutes,
      courseName: r.courseName,
      courseSlug: r.courseName ? slugByName.get(r.courseName) ?? null : null,
      tags: (r.tags as string[] | null) ?? [],
    })),
  });
});

export default router;
