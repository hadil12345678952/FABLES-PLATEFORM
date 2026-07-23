import { NextResponse } from "next/server";
import { db } from "@/db";
import { users, weeklyGoals } from "@/db/schema";
import { eq } from "drizzle-orm";
import { hashPassword, genId, createSessionToken, setSessionCookie } from "@/lib/auth";
import { withDb } from "@/lib/api-wrapper";
import { generateWeeklyGoals } from "@/lib/goals";

export async function POST(req: Request) {
  return withDb(async () => {
    const { email, password, fullName, role, level, invitationCode } = await req.json();
    if (!email || !password || !fullName) {
      return NextResponse.json({ error: "Champs manquants" }, { status: 400 });
    }
    if (password.length < 6) {
      return NextResponse.json({ error: "Mot de passe trop court (6 caractères minimum)" }, { status: 400 });
    }

    // Élève : code d'invitation obligatoire
    let teacherId: string | null = null;
    if (role === "student") {
      if (!invitationCode) {
        return NextResponse.json({ error: "Code d'invitation requis pour les élèves" }, { status: 400 });
      }
      const teacher = await db
        .select()
        .from(users)
        .where(eq(users.invitationCode, invitationCode.toUpperCase()))
        .limit(1);
      if (teacher.length === 0 || teacher[0].role !== "teacher") {
        return NextResponse.json({ error: "Code d'invitation invalide" }, { status: 400 });
      }
      teacherId = teacher[0].id;
    }

    const exists = await db
      .select()
      .from(users)
      .where(eq(users.email, email.toLowerCase().trim()))
      .limit(1);
    if (exists.length > 0) {
      return NextResponse.json({ error: "Email déjà utilisé" }, { status: 409 });
    }

    const id = genId();
    const avatars = ["fox", "rabbit", "bear", "cat", "dog", "bird", "lion", "panda"];
    const invitationCodeGen = role === "teacher" ? generateInvitationCode() : null;

    await db.insert(users).values({
      id,
      email: email.toLowerCase().trim(),
      passwordHash: await hashPassword(password),
      fullName,
      role: role === "teacher" ? "teacher" : "student",
      level: level || null,
      avatar: avatars[Math.floor(Math.random() * avatars.length)],
      teacherId,
      invitationCode: invitationCodeGen,
    });

    // Générer les objectifs hebdo pour les nouveaux élèves
    if (role === "student") {
      await generateWeeklyGoals(id);
    }

    const user = {
      id,
      email: email.toLowerCase().trim(),
      fullName,
      role: (role === "teacher" ? "teacher" : "student") as "teacher" | "student",
      avatar: null,
      level: level || null,
      teacherId,
      xp: 0,
      totalPoints: 0,
      currentStreak: 0,
      invitationCode: invitationCodeGen,
    };
    const token = await createSessionToken(user);
    await setSessionCookie(token);
    return NextResponse.json({ user, redirectTo: "/dashboard" }, { status: 201 });
  });
}

function generateInvitationCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "FAB-";
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}
