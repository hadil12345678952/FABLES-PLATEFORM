// Seed minimal : uniquement badges et bannières (pas de fables, pas d'utilisateurs)
import { db } from "./index";
import * as schema from "./schema";
import { genId } from "@/lib/auth";
import { eq } from "drizzle-orm";

const BADGES = [
  { type: "first_fable", name: "Première fable", description: "Tu as lu ta première fable !", icon: "📖", color: "emerald", requirement: { type: "fables_read", count: 1 } },
  { type: "perfect_score", name: "Sans faute", description: "Réussir un exercice du premier coup.", icon: "⭐", color: "amber", requirement: { type: "perfect_attempt", count: 1 } },
  { type: "streak_3", name: "3 jours d'affilée", description: "Connexion 3 jours consécutifs.", icon: "🔥", color: "orange", requirement: { type: "streak", count: 3 } },
  { type: "streak_7", name: "Une semaine", description: "Connexion 7 jours consécutifs.", icon: "🔥", color: "red", requirement: { type: "streak", count: 7 } },
  { type: "streak_30", name: "Un mois", description: "Connexion 30 jours consécutifs.", icon: "🔥", color: "rose", requirement: { type: "streak", count: 30 } },
  { type: "speed_reader", name: "Lecteur rapide", description: "Lire 5 fables.", icon: "⚡", color: "yellow", requirement: { type: "fables_read", count: 5 } },
  { type: "vocabulary_master", name: "Maître du vocabulaire", description: "Réussir 10 exercices de vocabulaire.", icon: "📚", color: "indigo", requirement: { type: "skill", skill: "vocabulaire", count: 10 } },
  { type: "grammar_expert", name: "Expert en grammaire", description: "Réussir 10 exercices de grammaire.", icon: "🎓", color: "purple", requirement: { type: "skill", skill: "grammaire", count: 10 } },
  { type: "level_up", name: "Niveau supérieur", description: "Atteindre 100 XP.", icon: "🚀", color: "sky", requirement: { type: "xp", count: 100 } },
  { type: "top_student", name: "Champion", description: "Atteindre 500 XP.", icon: "🏆", color: "amber", requirement: { type: "xp", count: 500 } },
  { type: "weekly_goal", name: "Objectif atteint", description: "Compléter un objectif hebdomadaire.", icon: "🎯", color: "teal", requirement: { type: "weekly_goal", count: 1 } },
  { type: "completionist", name: "Perfectionniste", description: "Lire 10 fables.", icon: "🌟", color: "pink", requirement: { type: "fables_read", count: 10 } },
] as const;

const BANNERS = [
  { type: "welcome", name: "Bienvenue !", description: "Tu as rejoint la plateforme", icon: "👋", gradient: "from-indigo-500 to-purple-600", requirement: { type: "signup" } },
  { type: "first_fable", name: "Premier pas", description: "Première fable lue", icon: "📖", gradient: "from-emerald-500 to-teal-600", requirement: { type: "fables_read", count: 1 } },
  { type: "ten_fables", name: "Explorateur", description: "10 fables lues", icon: "🗺️", gradient: "from-amber-500 to-orange-600", requirement: { type: "fables_read", count: 10 } },
  { type: "perfect_week", name: "Semaine parfaite", description: "Tous les objectifs de la semaine complétés", icon: "🌟", gradient: "from-pink-500 to-rose-600", requirement: { type: "perfect_week" } },
  { type: "hundred_exercises", name: "Centurion", description: "100 exercices complétés", icon: "💯", gradient: "from-sky-500 to-blue-600", requirement: { type: "exercises_completed", count: 100 } },
  { type: "streak_master", name: "Discipline", description: "7 jours consécutifs", icon: "🔥", gradient: "from-red-500 to-orange-600", requirement: { type: "streak", count: 7 } },
] as const;

export async function seedDatabase() {
  // Créer les badges si absents
  const existingBadges = await db.select().from(schema.badges);
  if (existingBadges.length === 0) {
    for (const b of BADGES) {
      await db.insert(schema.badges).values({
        id: genId(),
        type: b.type,
        name: b.name,
        description: b.description,
        icon: b.icon,
        color: b.color,
        requirement: b.requirement as unknown as Record<string, unknown>,
      });
    }
    console.log(`✓ ${BADGES.length} badges créés`);
  }

  // Créer les bannières si absentes
  const existingBanners = await db.select().from(schema.banners);
  if (existingBanners.length === 0) {
    for (const b of BANNERS) {
      await db.insert(schema.banners).values({
        id: genId(),
        type: b.type,
        name: b.name,
        description: b.description,
        icon: b.icon,
        gradient: b.gradient,
        requirement: b.requirement as unknown as Record<string, unknown>,
      });
    }
    console.log(`✓ ${BANNERS.length} bannières créées`);
  }

  console.log("\n✓ Seed terminé. Aucun utilisateur ni fable créé par défaut.");
  console.log("  Les enseignants peuvent s'inscrire et créer leurs propres fables.");
}

if (require.main === module) {
  seedDatabase()
    .then(() => {
      console.log("Seed complete.");
      process.exit(0);
    })
    .catch((e) => {
      console.error(e);
      process.exit(1);
    });
}
