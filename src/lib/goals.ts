import { db } from "@/db";
import { weeklyGoals } from "@/db/schema";
import { genId } from "@/lib/auth";
import { and, eq, gte, lte } from "drizzle-orm";

// Génère les objectifs hebdomadaires pour un utilisateur
export async function generateWeeklyGoals(userId: string) {
  const now = new Date();
  // Trouver le lundi de la semaine en cours
  const dayOfWeek = now.getDay(); // 0=dim, 1=lun...
  const diff = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const monday = new Date(now);
  monday.setDate(now.getDate() + diff);
  monday.setHours(0, 0, 0, 0);

  // Vérifier si déjà créés
  const existing = await db
    .select()
    .from(weeklyGoals)
    .where(and(eq(weeklyGoals.userId, userId), eq(weeklyGoals.weekStart, monday)))
    .limit(1);

  if (existing.length > 0) return;

  const goals = [
    { type: "read_fables", title: "Lire 2 fables cette semaine", target: 2, xpReward: 50 },
    { type: "complete_exercises", title: "Compléter 10 exercices", target: 10, xpReward: 75 },
    { type: "earn_xp", title: "Gagner 100 XP", target: 100, xpReward: 100 },
    { type: "perfect_scores", title: "Obtenir 3 scores parfaits", target: 3, xpReward: 60 },
  ];

  for (const g of goals) {
    await db.insert(weeklyGoals).values({
      id: genId(),
      userId,
      weekStart: monday,
      type: g.type,
      title: g.title,
      target: g.target,
      current: 0,
      xpReward: g.xpReward,
    });
  }
}

// Met à jour les objectifs en fonction d'une action
export async function updateWeeklyGoals(
  userId: string,
  action: "read_fable" | "complete_exercise" | "earn_xp" | "perfect_score",
  xpAmount: number = 0
) {
  const now = new Date();
  const dayOfWeek = now.getDay();
  const diff = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const monday = new Date(now);
  monday.setDate(now.getDate() + diff);
  monday.setHours(0, 0, 0, 0);

  const goals = await db
    .select()
    .from(weeklyGoals)
    .where(and(eq(weeklyGoals.userId, userId), eq(weeklyGoals.weekStart, monday)));

  for (const goal of goals) {
    if (goal.completed) continue;
    let matches = false;
    let increment = 1;

    if (action === "read_fable" && goal.type === "read_fables") matches = true;
    if (action === "complete_exercise" && goal.type === "complete_exercises") matches = true;
    if (action === "earn_xp" && goal.type === "earn_xp") {
      matches = true;
      increment = xpAmount;
    }
    if (action === "perfect_score" && goal.type === "perfect_scores") matches = true;

    if (matches) {
      const newCurrent = goal.current + increment;
      const completed = newCurrent >= goal.target;
      await db
        .update(weeklyGoals)
        .set({
          current: newCurrent,
          completed,
          completedAt: completed ? new Date() : null,
        })
        .where(eq(weeklyGoals.id, goal.id));
      if (completed) {
        return { goalCompleted: goal, xpReward: goal.xpReward };
      }
    }
  }
  return { goalCompleted: null, xpReward: 0 };
}
