import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "fables-tunisie-secret-change-me-in-prod-2026"
);

export type SessionUser = {
  id: string;
  email: string;
  fullName: string;
  role: "teacher" | "student";
  avatar: string | null;
  level: "3" | "4" | "5" | "6" | null;
  teacherId: string | null;
  xp: number;
  totalPoints: number;
  currentStreak: number;
  invitationCode?: string | null;
};

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function createSessionToken(user: SessionUser): Promise<string> {
  return new SignJWT({
    sub: user.id,
    email: user.email,
    role: user.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(JWT_SECRET);
}

export async function verifySessionToken(
  token: string
): Promise<{ sub: string; email: string; role: string } | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return payload as { sub: string; email: string; role: string };
  } catch {
    return null;
  }
}

export async function setSessionCookie(token: string) {
  const c = await cookies();
  c.set("session", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearSessionCookie() {
  const c = await cookies();
  c.delete("session");
}

export async function getSession(): Promise<SessionUser | null> {
  const c = await cookies();
  const token = c.get("session")?.value;
  if (!token) return null;
  const payload = await verifySessionToken(token);
  if (!payload) return null;
  const rows = await db
    .select()
    .from(users)
    .where(eq(users.id, payload.sub))
    .limit(1);
  const u = rows[0];
  if (!u) return null;
  return {
    id: u.id,
    email: u.email,
    fullName: u.fullName,
    role: u.role,
    avatar: u.avatar,
    level: u.level,
    teacherId: u.teacherId,
    xp: u.xp,
    totalPoints: u.totalPoints,
    currentStreak: u.currentStreak,
    invitationCode: u.invitationCode,
  };
}

export async function requireSession(
  allowedRoles?: Array<SessionUser["role"]>
): Promise<SessionUser> {
  const user = await getSession();
  if (!user) {
    throw new Response(JSON.stringify({ error: "Non authentifié" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    throw new Response(JSON.stringify({ error: "Accès refusé" }), {
      status: 403,
      headers: { "Content-Type": "application/json" },
    });
  }
  return user;
}

export function genId(): string {
  return crypto.randomUUID();
}
