import { NextResponse } from "next/server";
import { db } from "@/db";
import { fables, exercises } from "@/db/schema";
import { eq, desc, and } from "drizzle-orm";
import { requireSession, genId } from "@/lib/auth";
import { generateExercisesForFable, analyzeFable } from "@/lib/exercise-generator";
import { withDb } from "@/lib/api-wrapper";

export async function GET(req: Request) {
  return withDb(async () => {
    const user = await requireSession();
    const url = new URL(req.url);
    const level = url.searchParams.get("level");

    // Enseignant : voit uniquement ses propres fables
    if (user.role === "teacher") {
      const rows = await db
        .select()
        .from(fables)
        .where(eq(fables.teacherId, user.id))
        .orderBy(desc(fables.createdAt));
      const withCounts = await Promise.all(
        rows.map(async (f) => {
          const exs = await db
            .select({ id: exercises.id, type: exercises.type })
            .from(exercises)
            .where(eq(exercises.fableId, f.id));
          return { ...f, exerciseCount: exs.length };
        })
      );
      return NextResponse.json({ fables: withCounts });
    }

    // Élève : voit uniquement les fables de son enseignant
    if (user.role === "student" && user.teacherId) {
      let query;
      if (level) {
        query = db
          .select()
          .from(fables)
          .where(and(eq(fables.teacherId, user.teacherId), eq(fables.level, level as any), eq(fables.published, true)))
          .orderBy(desc(fables.createdAt));
      } else {
        query = db
          .select()
          .from(fables)
          .where(and(eq(fables.teacherId, user.teacherId), eq(fables.published, true)))
          .orderBy(desc(fables.createdAt));
      }
      const rows = await query;
      return NextResponse.json({ fables: rows });
    }

    return NextResponse.json({ fables: [] });
  });
}

export async function POST(req: Request) {
  return withDb(async () => {
    const user = await requireSession(["teacher"]);
    const body = await req.json();
    if (!body.title || !body.content) {
      return NextResponse.json({ error: "Titre et contenu requis" }, { status: 400 });
    }
    const id = genId();
    const analysis = analyzeFable(body.content);
    await db.insert(fables).values({
      id,
      teacherId: user.id,
      title: body.title,
      author: body.author || "Jean de La Fontaine",
      content: body.content,
      level: body.level || "4",
      morale: body.morale ?? analysis.morale,
      characters: body.characters ?? analysis.characters,
      places: body.places ?? analysis.places,
      animals: body.animals ?? analysis.animals,
      verbs: analysis.verbs,
      adjectives: analysis.adjectives,
      nouns: analysis.nouns,
      imageUrl: body.imageUrl || null,
      difficulty: body.difficulty || 1,
      published: true,
    });

    // Générer exercices automatiquement si demandé
    let exercisesGenerated = 0;
    if (body.generateExercises !== false) {
      const generated = generateExercisesForFable(body.content, body.level || "4");
      if (generated.length > 0) {
        await db.insert(exercises).values(
          generated.map((ex, i) => ({
            id: genId(),
            fableId: id,
            type: ex.type as any,
            title: ex.title,
            instruction: ex.instruction,
            content: ex.content,
            difficulty: ex.difficulty,
            xpReward: ex.xpReward,
            orderIndex: i,
          }))
        );
        exercisesGenerated = generated.length;
      }
    }

    return NextResponse.json({ id, exercisesGenerated }, { status: 201 });
  });
}
