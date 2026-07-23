import { NextResponse } from "next/server";
import { db } from "@/db";
import { attempts, exercises, users, fables, skillProgress } from "@/db/schema";
import { eq, and, sql } from "drizzle-orm";
import { requireSession, genId } from "@/lib/auth";
import { gradeAttempt, checkAndAwardBadges } from "@/lib/scoring";
import { withDb } from "@/lib/api-wrapper";
import { updateWeeklyGoals } from "@/lib/goals";

export async function POST(req: Request) {
  return withDb(async () => {
    const user = await requireSession(["student"]);
    const body = await req.json();
    const { exerciseId, answer, timeSpentMs } = body;
    if (!exerciseId) return NextResponse.json({ error: "exerciseId requis" }, { status: 400 });

    const exRows = await db.select().from(exercises).where(eq(exercises.id, exerciseId));
    if (exRows.length === 0) return NextResponse.json({ error: "Exercice introuvable" }, { status: 404 });
    const ex = exRows[0];

    // Vérifier que la fable appartient à l'enseignant de l'élève
    const fableRows = await db.select().from(fables).where(eq(fables.id, ex.fableId));
    if (fableRows.length === 0 || fableRows[0].teacherId !== user.teacherId) {
      return NextResponse.json({ error: "Accès refusé" }, { status: 403 });
    }

    const { correct, score } = gradeAttempt(ex.type, ex.content as Record<string, unknown>, answer);
    const xpEarned = correct ? ex.xpReward : Math.round(ex.xpReward * (score / 100) * 0.5);

    const id = genId();
    await db.insert(attempts).values({
      id,
      userId: user.id,
      exerciseId,
      fableId: ex.fableId,
      answer: answer as never,
      correct,
      score,
      xpEarned,
      timeSpentMs: timeSpentMs ?? null,
    });

    await db
      .update(users)
      .set({
        xp: sql`${users.xp} + ${xpEarned}`,
        totalPoints: sql`${users.totalPoints} + ${score}`,
        lastActiveAt: new Date(),
        exercisesCompletedCount: sql`${users.exercisesCompletedCount} + 1`,
      })
      .where(eq(users.id, user.id));

    await db
      .update(fables)
      .set({ readCount: sql`${fables.readCount} + 1` })
      .where(eq(fables.id, ex.fableId));

    // Skill progress = type d'exercice
    // Compétence = type d'exercice (lecture, comprehension, etc.)
    const skill = ex.type as string;
    const sp = await db
      .select()
      .from(skillProgress)
      .where(and(eq(skillProgress.userId, user.id), eq(skillProgress.skill, skill)))
      .limit(1);
    if (sp.length === 0) {
      await db.insert(skillProgress).values({
        id: genId(),
        userId: user.id,
        skill,
        successCount: correct ? 1 : 0,
        totalCount: 1,
        mastery: correct ? 100 : 0,
      });
    } else {
      await db
        .update(skillProgress)
        .set({
          successCount: sql`${skillProgress.successCount} + ${correct ? 1 : 0}`,
          totalCount: sql`${skillProgress.totalCount} + 1`,
          mastery: sql`LEAST(100, ROUND((${skillProgress.successCount} + ${correct ? 1 : 0})::numeric / (${skillProgress.totalCount} + 1) * 100))`,
          updatedAt: new Date(),
        })
        .where(eq(skillProgress.id, sp[0].id));
    }

    // Mise à jour des objectifs hebdo
    const goalUpdates: Array<{ action: any; xp?: number }> = [
      { action: "complete_exercise" },
      { action: "earn_xp", xp: xpEarned },
    ];
    if (correct && score === 100) goalUpdates.push({ action: "perfect_score" });

    const completedGoals: any[] = [];
    let totalXpFromGoals = 0;
    for (const upd of goalUpdates) {
      const res = await updateWeeklyGoals(user.id, upd.action, upd.xp || 0);
      if (res.goalCompleted) {
        completedGoals.push(res.goalCompleted);
        totalXpFromGoals += res.xpReward;
      }
    }
    if (totalXpFromGoals > 0) {
      await db
        .update(users)
        .set({ xp: sql`${users.xp} + ${totalXpFromGoals}`, totalPoints: sql`${users.totalPoints} + ${totalXpFromGoals}` })
        .where(eq(users.id, user.id));
    }

    const newBadges = await checkAndAwardBadges(user.id);

    return NextResponse.json({
      attempt: { id, correct, score, xpEarned },
      explanation: (ex.content as Record<string, unknown>).explanation || null,
      correctAnswer: (ex.content as Record<string, unknown>).correctAnswer || null,
      newBadges,
      completedGoals,
      bonusXp: totalXpFromGoals,
    });
  });
}
