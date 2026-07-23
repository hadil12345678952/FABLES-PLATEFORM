import { db } from "@/db";
import { users } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Card, Avatar } from "@/components/ui";
import { getMascotImage } from "@/lib/mascots";

export const dynamic = "force-dynamic";

export default async function LeaderboardPage() {
  const user = await getSession();
  if (!user) redirect("/login");

  const students = await db
    .select({
      id: users.id,
      fullName: users.fullName,
      avatar: users.avatar,
      level: users.level,
      xp: users.xp,
      totalPoints: users.totalPoints,
      currentStreak: users.currentStreak,
      fablesReadCount: users.fablesReadCount,
    })
    .from(users)
    .where(eq(users.role, "student"))
    .orderBy(desc(users.totalPoints))
    .limit(50);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-4xl font-extrabold text-slate-900 mb-2">🥇 Classement</h1>
        <p className="text-slate-600">Les meilleurs élèves de la plateforme</p>
      </div>

      <Card>
        <div className="space-y-2">
          {students.map((s, i) => {
            const mascotImg = getMascotImage(s.avatar);
            const isMe = s.id === user.id;
            return (
              <div
                key={s.id}
                className={`flex items-center gap-4 p-4 rounded-xl transition ${
                  i === 0
                    ? "bg-gradient-to-r from-amber-100 to-orange-100 border-2 border-amber-300"
                    : i === 1
                    ? "bg-gradient-to-r from-slate-100 to-gray-100 border-2 border-slate-300"
                    : i === 2
                    ? "bg-gradient-to-r from-orange-100 to-amber-100 border-2 border-orange-300"
                    : isMe
                    ? "bg-indigo-50 border-2 border-indigo-300"
                    : "bg-slate-50"
                }`}
              >
                <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center font-extrabold text-xl text-slate-700 shadow">
                  {i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : i + 1}
                </div>
                <Avatar name={s.fullName} image={mascotImg} emoji={s.fullName[0]} />
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-slate-900">
                    {s.fullName} {isMe && <span className="text-xs text-indigo-600">(moi)</span>}
                  </div>
                  <div className="text-sm text-slate-500">
                    Niveau {s.level} • {s.fablesReadCount} fables lues • 🔥 {s.currentStreak}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-slate-900 text-lg">{s.totalPoints} pts</div>
                  <div className="text-xs text-amber-600">⭐ {s.xp} XP</div>
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
