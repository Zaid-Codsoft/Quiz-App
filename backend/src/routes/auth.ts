import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(1),
});

router.post("/register", async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }
  const { email, password, name } = parsed.data;
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    res.status(409).json({ error: "Email already registered" });
    return;
  }
  const passwordHash = await bcrypt.hash(password, 12);
  const user = await prisma.user.create({
    data: { email, passwordHash, name, streakDays: 1, lastActiveAt: new Date() },
    select: { id: true, email: true, name: true, streakDays: true },
  });
  const token = signToken(user.id);
  res.status(201).json({ user, token });
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

router.post("/login", async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }
  const user = await prisma.user.findUnique({
    where: { email: parsed.data.email },
  });
  if (!user || !(await bcrypt.compare(parsed.data.password, user.passwordHash))) {
    res.status(401).json({ error: "Invalid credentials" });
    return;
  }
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  let streakDays = user.streakDays;
  if (user.lastActiveAt) {
    const last = new Date(user.lastActiveAt);
    last.setHours(0, 0, 0, 0);
    const diff = Math.round((today.getTime() - last.getTime()) / 86400000);
    if (diff === 0) {
      streakDays = user.streakDays;
    } else if (diff === 1) {
      streakDays = user.streakDays + 1;
    } else {
      streakDays = 1;
    }
  }
  await prisma.user.update({
    where: { id: user.id },
    data: { lastActiveAt: new Date(), streakDays },
  });
  const token = signToken(user.id);
  res.json({
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      streakDays,
    },
    token,
  });
});

router.get("/me", requireAuth, async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.userId! },
    select: { id: true, email: true, name: true, streakDays: true, lastActiveAt: true },
  });
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  const weekStart = new Date();
  weekStart.setDate(weekStart.getDate() - weekStart.getDay());
  weekStart.setHours(0, 0, 0, 0);
  const completedThisWeek = await prisma.quizAttempt.count({
    where: {
      userId: req.userId!,
      submittedAt: { gte: weekStart },
    },
  });
  const weeklyGoal = 4;
  const weeklyProgressPercent = Math.min(
    100,
    Math.round((completedThisWeek / weeklyGoal) * 100),
  );
  res.json({
    user,
    dashboard: {
      completedThisWeek,
      weeklyGoal,
      weeklyProgressPercent,
    },
  });
});

function signToken(userId: string): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is not set");
  return jwt.sign({ userId }, secret, { expiresIn: "7d" });
}

export default router;
