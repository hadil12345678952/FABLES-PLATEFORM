import { NextResponse } from "next/server";
import { db } from "@/db";
import { users, userBadges, badges } from "@/db/schema";
import { eq } from "drizzle-orm";
import { requireSession } from "@/lib/auth";

export async function GET() {
  const user = await requireSession();
  const allBadges = await db.select().from(badges);
  const earned = await db
    .select({ badgeId: userBadges.badgeId, awardedAt: userBadges.awardedAt })
    .from(userBadges)
    .where(eq(userBadges.userId, user.id));
  const earnedMap = new Map(earned.map((e) => [e.badgeId, e.awardedAt]));
  const list = allBadges.map((b) => ({
    ...b,
    earned: earnedMap.has(b.id),
    awardedAt: earnedMap.get(b.id) || null,
  }));
  return NextResponse.json({ badges: list });
}
