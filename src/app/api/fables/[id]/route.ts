import { NextResponse } from "next/server";
import { db } from "@/db";
import { fables, exercises, fableReadings, users, attempts } from "@/db/schema";
import { eq, and, sql } from "drizzle-orm";
import { requireSession, genId } from "@/lib/auth";
import { withDb } from "@/lib/api-wrapper";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  return withDb(async () => {
    const user = await requireSession();
    const { id } = await params;
    const rows = await db.select().from(fables).where(eq(fables.id, id));
    if (rows.length === 0) return NextResponse.json({ error: "Fable introuvable" }, { status: 404 });
    const fable = rows[0];

    // Vérifier que l'élève a accès (fable de son enseignant)
    if (user.role === "student" && fable.teacherId !== user.teacherId) {
      return NextResponse.json({ error: "Accès refusé" }, { status: 403 });
    }
    // Enseignant : doit être l'auteur
    if (user.role === "teacher" && fable.teacherId !== user.id) {
      return NextResponse.json({ error: "Accès refusé" }, { status: 403 });
    }

    const exs = await db
      .select()
      .from(exercises)
      .where(eq(exercises.fableId, id))
      .orderBy(exercises.orderIndex);

    let read = false;
    if (user.role === "student") {
      const existing = await db
        .select()
        .from(fableReadings)
        .where(and(eq(fableReadings.userId, user.id), eq(fableReadings.fableId, id)))
        .limit(1);
      read = existing.length > 0;
    }

    // Récupérer l'auteur (enseignant)
    const author = await db
      .select({ fullName: users.fullName, avatar: users.avatar })
      .from(users)
      .where(eq(users.id, fable.teacherId))
      .limit(1);

    return NextResponse.json({
      fable,
      exercises: exs,
      alreadyRead: read,
      author: author[0] || { fullName: "Enseignant", avatar: "teacher" },
    });
  });
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  return withDb(async () => {
    const user = await requireSession(["teacher"]);
    const { id } = await params;
    // Vérifier ownership
    const rows = await db.select().from(fables).where(eq(fables.id, id));
    if (rows.length === 0 || rows[0].teacherId !== user.id) {
      return NextResponse.json({ error: "Accès refusé" }, { status: 403 });
    }
    const body = await req.json();
    const updates: Record<string, unknown> = { updatedAt: new Date() };
    for (const k of ["title", "author", "content", "level", "morale", "characters", "places", "animals", "difficulty", "published", "imageUrl"]) {
      if (body[k] !== undefined) updates[k] = body[k];
    }
    await db.update(fables).set(updates).where(eq(fables.id, id));
    return NextResponse.json({ ok: true });
  });
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  return withDb(async () => {
    const user = await requireSession(["teacher"]);
    const { id } = await params;
    const rows = await db.select().from(fables).where(eq(fables.id, id));
    if (rows.length === 0 || rows[0].teacherId !== user.id) {
      return NextResponse.json({ error: "Accès refusé" }, { status: 403 });
    }
    await db.delete(attempts).where(eq(attempts.fableId, id));
    await db.delete(exercises).where(eq(exercises.fableId, id));
    await db.delete(fableReadings).where(eq(fableReadings.fableId, id));
    await db.delete(fables).where(eq(fables.id, id));
    return NextResponse.json({ ok: true });
  });
}

// Marquer comme lue (élève)
export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  return withDb(async () => {
    const user = await requireSession(["student"]);
    const { id } = await params;
    const fableRows = await db.select().from(fables).where(eq(fables.id, id));
    if (fableRows.length === 0 || fableRows[0].teacherId !== user.teacherId) {
      return NextResponse.json({ error: "Accès refusé" }, { status: 403 });
    }
    const existing = await db
      .select()
      .from(fableReadings)
      .where(and(eq(fableReadings.userId, user.id), eq(fableReadings.fableId, id)))
      .limit(1);
    if (existing.length === 0) {
      await db.insert(fableReadings).values({
        id: genId(),
        userId: user.id,
        fableId: id,
      });
      await db
        .update(users)
        .set({
          xp: sql`${users.xp} + 20`,
          totalPoints: sql`${users.totalPoints} + 20`,
          fablesReadCount: sql`${users.fablesReadCount} + 1`,
        })
        .where(eq(users.id, user.id));
      return NextResponse.json({ awarded: true, xpGained: 20 });
    }
    return NextResponse.json({ awarded: false, xpGained: 0 });
  });
}
