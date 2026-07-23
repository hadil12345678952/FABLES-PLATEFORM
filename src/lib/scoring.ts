import { db } from "@/db";
import * as schema from "@/db/schema";
import { eq, sql, and } from "drizzle-orm";

// ==================== BADGE CHECKER ====================
export async function checkAndAwardBadges(userId: string) {
  const allBadges = await db.select().from(schema.badges);
  const earnedBadgeIds = (
    await db
      .select({ badgeId: schema.userBadges.badgeId })
      .from(schema.userBadges)
      .where(eq(schema.userBadges.userId, userId))
  ).map((r) => r.badgeId);

  const user = await db
    .select()
    .from(schema.users)
    .where(eq(schema.users.id, userId))
    .limit(1);
  if (user.length === 0) return [];
  const u = user[0];

  const fablesReadCount = await db
    .select({ c: sql<number>`count(*)::int` })
    .from(schema.fableReadings)
    .where(eq(schema.fableReadings.userId, userId));
  const fablesRead = fablesReadCount[0]?.c ?? 0;

  const perfectAttemptsCount = await db
    .select({ c: sql<number>`count(*)::int` })
    .from(schema.attempts)
    .where(and(eq(schema.attempts.userId, userId), eq(schema.attempts.correct, true), eq(schema.attempts.score, 100)));
  const perfectAttempts = perfectAttemptsCount[0]?.c ?? 0;

  const weeklyGoalsDone = await db
    .select({ c: sql<number>`count(*)::int` })
    .from(schema.weeklyGoals)
    .where(and(eq(schema.weeklyGoals.userId, userId), eq(schema.weeklyGoals.completed, true)));
  const weeklyGoals = weeklyGoalsDone[0]?.c ?? 0;

  const awarded: string[] = [];

  for (const badge of allBadges) {
    if (earnedBadgeIds.includes(badge.id)) continue;
    const req = badge.requirement as { type: string; count: number; skill?: string };
    let qualifies = false;

    if (req.type === "fables_read" && fablesRead >= req.count) qualifies = true;
    if (req.type === "perfect_attempt" && perfectAttempts >= req.count) qualifies = true;
    if (req.type === "streak" && u.currentStreak >= req.count) qualifies = true;
    if (req.type === "xp" && u.xp >= req.count) qualifies = true;
    if (req.type === "weekly_goal" && weeklyGoals >= req.count) qualifies = true;
    if (req.type === "exercises_completed" && u.exercisesCompletedCount >= req.count) qualifies = true;

    if (req.type === "skill") {
      const sp = await db
        .select()
        .from(schema.skillProgress)
        .where(
          and(
            eq(schema.skillProgress.userId, userId),
            eq(schema.skillProgress.skill, req.skill ?? "")
          )
        );
      if (sp[0] && sp[0].successCount >= req.count) qualifies = true;
    }

    if (qualifies) {
      await db.insert(schema.userBadges).values({
        id: crypto.randomUUID(),
        userId,
        badgeId: badge.id,
      });
      awarded.push(badge.name);
    }
  }

  // Check banners too
  await checkAndAwardBanners(userId, { fablesRead, perfectAttempts, weeklyGoals, streak: u.currentStreak, exercises: u.exercisesCompletedCount });

  return awarded;
}

async function checkAndAwardBanners(
  userId: string,
  stats: { fablesRead: number; perfectAttempts: number; weeklyGoals: number; streak: number; exercises: number }
) {
  const allBanners = await db.select().from(schema.banners);
  const earned = (
    await db
      .select({ bannerId: schema.userBanners.bannerId })
      .from(schema.userBanners)
      .where(eq(schema.userBanners.userId, userId))
  ).map((r) => r.bannerId);

  for (const banner of allBanners) {
    if (earned.includes(banner.id)) continue;
    const req = banner.requirement as { type: string; count?: number };
    let qualifies = false;

    if (req.type === "signup") qualifies = true;
    if (req.type === "fables_read" && stats.fablesRead >= (req.count || 1)) qualifies = true;
    if (req.type === "exercises_completed" && stats.exercises >= (req.count || 1)) qualifies = true;
    if (req.type === "streak" && stats.streak >= (req.count || 1)) qualifies = true;

    if (qualifies) {
      await db.insert(schema.userBanners).values({
        id: crypto.randomUUID(),
        userId,
        bannerId: banner.id,
      });
    }
  }
}

// ==================== SCORING ====================
export function gradeAttempt(
  exerciseType: string,
  content: Record<string, unknown>,
  answer: unknown
): { correct: boolean; score: number } {
  switch (exerciseType) {
    case "comprehension":
    case "vocabulaire":
    case "grammaire":
    case "conjugaison":
    case "morale": {
      const c = content as { correctIndex?: number; correctAnswer?: string; choices?: string[] };
      if (typeof answer === "number") {
        const ci = c.correctIndex !== undefined ? c.correctIndex : (c.choices?.indexOf(c.correctAnswer ?? "") ?? -1);
        return { correct: answer === ci, score: answer === ci ? 100 : 0 };
      }
      if (typeof answer === "string" && c.correctAnswer) {
        const ok = answer.toLowerCase().trim() === c.correctAnswer.toLowerCase().trim();
        return { correct: ok, score: ok ? 100 : 0 };
      }
      return { correct: false, score: 0 };
    }
    case "lecture": {
      const score = typeof answer === "number" ? answer : 0;
      return { correct: score >= 70, score };
    }
    case "chronologie": {
      const c = content as { correctOrder: string[] };
      const arr = (answer as string[]) || [];
      const correct = JSON.stringify(arr) === JSON.stringify(c.correctOrder);
      return { correct, score: correct ? 100 : 0 };
    }
    case "orthographe": {
      const items = (content as { items: Array<{ word: string }> }).items;
      const answers = (answer as Record<number, string>) || {};
      let ok = 0;
      items.forEach((it, i) => {
        if ((answers[i] || "").toLowerCase().trim() === it.word.toLowerCase()) ok++;
      });
      const score = items.length ? Math.round((ok / items.length) * 100) : 0;
      return { correct: ok === items.length, score };
    }
    default:
      return { correct: false, score: 0 };
  }
}
