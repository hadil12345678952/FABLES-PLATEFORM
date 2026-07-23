import { NextResponse } from "next/server";
import { db } from "@/db";
import { exercises, fables } from "@/db/schema";
import { eq } from "drizzle-orm";
import { requireSession, genId } from "@/lib/auth";
import { withDb } from "@/lib/api-wrapper";

export async function GET(req: Request) {
  return withDb(async () => {
    await requireSession();
    const url = new URL(req.url);
    const fableId = url.searchParams.get("fableId");
    const id = url.searchParams.get("id");
    if (id) {
      const rows = await db.select().from(exercises).where(eq(exercises.id, id));
      if (rows.length === 0) return NextResponse.json({ error: "Exercice introuvable" }, { status: 404 });
      return NextResponse.json({ exercise: rows[0] });
    }
    if (fableId) {
      const rows = await db
        .select()
        .from(exercises)
        .where(eq(exercises.fableId, fableId))
        .orderBy(exercises.orderIndex);
      return NextResponse.json({ exercises: rows });
    }
    return NextResponse.json({ error: "Paramètres manquants" }, { status: 400 });
  });
}

// Créer un exercice manuellement
export async function POST(req: Request) {
  return withDb(async () => {
    const user = await requireSession(["teacher"]);
    const body = await req.json();
    if (!body.fableId || !body.type || !body.title || !body.instruction || !body.content) {
      return NextResponse.json({ error: "Champs manquants" }, { status: 400 });
    }
    // Vérifier ownership de la fable
    const fableRows = await db.select().from(fables).where(eq(fables.id, body.fableId));
    if (fableRows.length === 0 || fableRows[0].teacherId !== user.id) {
      return NextResponse.json({ error: "Accès refusé" }, { status: 403 });
    }
    // Calculer l'ordre max
    const maxOrder = await db
      .select({ max: exercises.orderIndex })
      .from(exercises)
      .where(eq(exercises.fableId, body.fableId));
    const nextOrder = (maxOrder[0]?.max ?? -1) + 1;

    const id = genId();
    await db.insert(exercises).values({
      id,
      fableId: body.fableId,
      type: body.type,
      title: body.title,
      instruction: body.instruction,
      content: body.content,
      difficulty: body.difficulty || 1,
      xpReward: body.xpReward || 10,
      orderIndex: nextOrder,
    });
    return NextResponse.json({ id }, { status: 201 });
  });
}
