import { NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { verifyPassword, createSessionToken, setSessionCookie } from "@/lib/auth";
import { withDb } from "@/lib/api-wrapper";

export async function POST(req: Request) {
  return withDb(async () => {
    const { email, password } = await req.json();
    if (!email || !password) {
      return NextResponse.json({ error: "Email et mot de passe requis" }, { status: 400 });
    }
    const rows = await db
      .select()
      .from(users)
      .where(eq(users.email, email.toLowerCase().trim()))
      .limit(1);
    const user = rows[0];
    if (!user || !(await verifyPassword(password, user.passwordHash))) {
      return NextResponse.json({ error: "Identifiants invalides" }, { status: 401 });
    }
    const session = {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      avatar: user.avatar,
      level: user.level,
      teacherId: user.teacherId,
      xp: user.xp,
      totalPoints: user.totalPoints,
      currentStreak: user.currentStreak,
      invitationCode: user.invitationCode,
    };
    const token = await createSessionToken(session);
    await setSessionCookie(token);
    await db
      .update(users)
      .set({ lastActiveAt: new Date() })
      .where(eq(users.id, user.id));
    return NextResponse.json({ user: session, redirectTo: "/dashboard" });
  });
}
