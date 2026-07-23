import { NextResponse } from "next/server";
import { db } from "@/db";
import { exercises, fables } from "@/db/schema";
import { eq } from "drizzle-orm";
import { requireSession } from "@/lib/auth";
import { withDb } from "@/lib/api-wrapper";

// Modifier un exercice
export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  return withDb(async () => {
    const user = await requireSession(["teacher"]);
    const { id } = await params;
    const exRows = await db.select().from(exercises).where(eq(exercises.id, id));
    if (exRows.length === 0) return NextResponse.json({ error: "Exercice introuvable" }, { status: 404 });
    const fableRows = await db.select().from(fables).where(eq(fables.id, exRows[0].fableId));
    if (fableRows.length === 0 || fableRows[0].teacherId !== user.id) {
      return NextResponse.json({ error: "Accès refusé" }, { status: 403 });
    }
    const body = await req.json();
    const updates: Record<string, unknown> = {};
    for (const k of ["title", "instruction", "content", "difficulty", "xpReward", "orderIndex"]) {
      if (body[k] !== undefined) updates[k] = body[k];
    }
    await db.update(exercises).set(updates).where(eq(exercises.id, id));
    return NextResponse.json({ ok: true });
  });
}

// Supprimer un exercice
export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  return withDb(async () => {
    const user = await requireSession(["teacher"]);
    const { id } = await params;
    const exRows = await db.select().from(exercises).where(eq(exercises.id, id));
    if (exRows.length === 0) return NextResponse.json({ error: "Exercice introuvable" }, { status: 404 });
    const fableRows = await db.select().from(fables).where(eq(fables.id, exRows[0].fableId));
    if (fableRows.length === 0 || fableRows[0].teacherId !== user.id) {
      return NextResponse.json({ error: "Accès refusé" }, { status: 403 });
    }
    await db.delete(exercises).where(eq(exercises.id, id));
    return NextResponse.json({ ok: true });
  });
}
