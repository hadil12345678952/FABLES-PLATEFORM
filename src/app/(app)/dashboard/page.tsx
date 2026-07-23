import { db } from "@/db";
import { users, fables, attempts, skillProgress, fableReadings, weeklyGoals, userBadges, badges, userBanners, banners, exercises } from "@/db/schema";
import { eq, sql, desc, and, gte } from "drizzle-orm";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Card, Badge, Progress } from "@/components/ui";
import { generateWeeklyGoals } from "@/lib/goals";
import { getMascotImage } from "@/lib/mascots";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await getSession();
  if (!user) redirect("/login");

  if (user.role === "teacher") {
    // Dashboard enseignant
    const myFables = await db
      .select()
      .from(fables)
      .where(eq(fables.teacherId, user.id))
      .orderBy(desc(fables.createdAt));

    const myStudents = await db
      .select()
      .from(users)
      .where(eq(users.teacherId, user.id))
      .orderBy(desc(users.xp));

    // Stats globales des élèves
    const studentIds = myStudents.map((s) => s.id);
    let totalAttempts = 0;
    let correctAttempts = 0;
    if (studentIds.length > 0) {
      const res = await db
        .select({
          total: sql<number>`count(*)::int`,
          correct: sql<number>`sum(case when ${attempts.correct} then 1 else 0 end)::int`,
        })
        .from(attempts)
        .where(sql`${attempts.userId} IN ${studentIds}`);
      totalAttempts = res[0]?.total ?? 0;
      correctAttempts = res[0]?.correct ?? 0;
    }
    const accuracy = totalAttempts ? Math.round((correctAttempts / totalAttempts) * 100) : 0;

    // Stats par type d'exercice
    const exerciseStats = studentIds.length
      ? await db
          .select({
            type: exercises.type,
            count: sql<number>`count(*)::int`,
            success: sql<number>`sum(case when ${attempts.correct} then 1 else 0 end)::int`,
          })
          .from(attempts)
          .innerJoin(exercises, eq(attempts.exerciseId, exercises.id))
          .where(sql`${attempts.userId} IN ${studentIds}`)
          .groupBy(exercises.type)
      : [];

    return (
      <div className="space-y-6">
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-8 text-white shadow-xl">
          <h1 className="text-4xl font-extrabold mb-2">Bonjour {user.fullName.split(" ")[0]} ! 👋</h1>
          <p className="text-indigo-100">Voici un aperçu de votre classe</p>
          <div className="mt-6 bg-white/10 backdrop-blur rounded-xl p-4 border border-white/20">
            <div className="text-sm text-indigo-100 mb-1">🎟️ Votre code d'invitation :</div>
            <div className="text-3xl font-mono font-extrabold tracking-widest">{user.invitationCode || "—"}</div>
            <div className="text-xs text-indigo-200 mt-1">Partagez ce code avec vos élèves pour qu'ils s'inscrivent</div>
          </div>
        </div>

        <div className="grid md:grid-cols-4 gap-4">
          <Card className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white border-0">
            <div className="text-3xl mb-2">📚</div>
            <div className="text-3xl font-extrabold">{myFables.length}</div>
            <div className="text-sm opacity-90">Fables créées</div>
          </Card>
          <Card className="bg-gradient-to-br from-emerald-500 to-teal-600 text-white border-0">
            <div className="text-3xl mb-2">👥</div>
            <div className="text-3xl font-extrabold">{myStudents.length}</div>
            <div className="text-sm opacity-90">Élèves</div>
          </Card>
          <Card className="bg-gradient-to-br from-amber-500 to-orange-600 text-white border-0">
            <div className="text-3xl mb-2">✅</div>
            <div className="text-3xl font-extrabold">{totalAttempts}</div>
            <div className="text-sm opacity-90">Exercices réalisés</div>
          </Card>
          <Card className="bg-gradient-to-br from-pink-500 to-rose-600 text-white border-0">
            <div className="text-3xl mb-2">🎯</div>
            <div className="text-3xl font-extrabold">{accuracy}%</div>
            <div className="text-sm opacity-90">Taux de réussite</div>
          </Card>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold">Mes fables</h2>
              <Link href="/teacher/fables/new" className="px-4 py-2 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 text-sm">
                + Nouvelle fable
              </Link>
            </div>
            {myFables.length === 0 ? (
              <div className="text-center py-8 text-slate-500">
                <div className="text-4xl mb-2">📖</div>
                <p>Aucune fable créée. Commencez par en créer une !</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-96 overflow-auto scrollbar-thin">
                {myFables.map((f) => (
                  <Link
                    key={f.id}
                    href={`/teacher/fables/${f.id}`}
                    className="flex items-center gap-3 p-3 rounded-lg bg-slate-50 hover:bg-indigo-50 transition"
                  >
                    {f.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={f.imageUrl} alt="" className="w-12 h-12 rounded-lg object-cover" />
                    ) : (
                      <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-2xl">📖</div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-slate-900 truncate">{f.title}</div>
                      <div className="text-xs text-slate-500">Niveau {f.level} • {f.readCount} lectures</div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </Card>

          <Card>
            <h2 className="text-2xl font-bold mb-4">Mes élèves ({myStudents.length})</h2>
            {myStudents.length === 0 ? (
              <div className="text-center py-8 text-slate-500">
                <div className="text-4xl mb-2">👥</div>
                <p>Aucun élève inscrit. Partagez votre code d'invitation !</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-96 overflow-auto scrollbar-thin">
                {myStudents.map((s, i) => (
                  <div key={s.id} className="flex items-center gap-3 p-3 rounded-lg bg-slate-50">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 text-white flex items-center justify-center font-bold">
                      {i + 1}
                    </div>
                    <div className="flex-1">
                      <div className="font-semibold text-slate-900">{s.fullName}</div>
                      <div className="text-xs text-slate-500">Niveau {s.level} • {s.xp} XP</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {exerciseStats.length > 0 && (
          <Card>
            <h2 className="text-2xl font-bold mb-4">📊 Réussite par catégorie</h2>
            <div className="space-y-3">
              {exerciseStats.map((s) => {
                const pct = s.count ? Math.round((s.success / s.count) * 100) : 0;
                return (
                  <div key={s.type}>
                    <div className="flex justify-between mb-1 text-sm">
                      <span className="font-semibold capitalize">{s.type}</span>
                      <span className="text-slate-500">{pct}% ({s.success}/{s.count})</span>
                    </div>
                    <Progress value={pct} />
                  </div>
                );
              })}
            </div>
          </Card>
        )}
      </div>
    );
  }

  // Dashboard élève
  // Générer les objectifs hebdo si absents
  await generateWeeklyGoals(user.id);

  const now = new Date();
  const dayOfWeek = now.getDay();
  const diff = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const monday = new Date(now);
  monday.setDate(now.getDate() + diff);
  monday.setHours(0, 0, 0, 0);

  const goals = await db
    .select()
    .from(weeklyGoals)
    .where(and(eq(weeklyGoals.userId, user.id), eq(weeklyGoals.weekStart, monday)));

  const completedGoalsCount = goals.filter((g) => g.completed).length;
  const totalGoals = goals.length;
  const allGoalsDone = totalGoals > 0 && completedGoalsCount === totalGoals;

  const attemptsCount = await db
    .select({ c: sql<number>`count(*)::int` })
    .from(attempts)
    .where(eq(attempts.userId, user.id));
  const correctCount = await db
    .select({ c: sql<number>`count(*)::int` })
    .from(attempts)
    .where(sql`${attempts.userId} = ${user.id} AND ${attempts.correct} = true`);
  const fablesRead = await db
    .select({ c: sql<number>`count(*)::int` })
    .from(fableReadings)
    .where(eq(fableReadings.userId, user.id));
  const skills = await db.select().from(skillProgress).where(eq(skillProgress.userId, user.id));
  const totalAttempts = attemptsCount[0]?.c ?? 0;
  const correctAttempts = correctCount[0]?.c ?? 0;
  const accuracy = totalAttempts ? Math.round((correctAttempts / totalAttempts) * 100) : 0;

  // Bannières obtenues
  const earnedBanners = await db
    .select({
      id: userBanners.id,
      name: banners.name,
      icon: banners.icon,
      gradient: banners.gradient,
      description: banners.description,
    })
    .from(userBanners)
    .innerJoin(banners, eq(userBanners.bannerId, banners.id))
    .where(eq(userBanners.userId, user.id))
    .orderBy(desc(userBanners.awardedAt))
    .limit(5);

  // Badges
  const earnedBadges = await db
    .select({
      id: userBadges.id,
      name: badges.name,
      icon: badges.icon,
      color: badges.color,
    })
    .from(userBadges)
    .innerJoin(badges, eq(userBadges.badgeId, badges.id))
    .where(eq(userBadges.userId, user.id))
    .orderBy(desc(userBadges.awardedAt))
    .limit(8);

  // Activité récente
  const recentAttempts = await db
    .select({
      id: attempts.id,
      correct: attempts.correct,
      score: attempts.score,
      xpEarned: attempts.xpEarned,
      exerciseType: exercises.type,
      exerciseTitle: exercises.title,
      fableTitle: fables.title,
      createdAt: attempts.createdAt,
    })
    .from(attempts)
    .innerJoin(exercises, eq(attempts.exerciseId, exercises.id))
    .innerJoin(fables, eq(attempts.fableId, fables.id))
    .where(eq(attempts.userId, user.id))
    .orderBy(desc(attempts.createdAt))
    .limit(5);

  // Classement
  const ranking = await db
    .select({ id: users.id, totalPoints: users.totalPoints })
    .from(users)
    .where(eq(users.role, "student"))
    .orderBy(desc(users.totalPoints))
    .limit(50);
  const rank = ranking.findIndex((r) => r.id === user.id) + 1;

  const mascotImg = getMascotImage(user.avatar);

  return (
    <div className="space-y-6">
      {/* Bannière de bienvenue */}
      <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 rounded-2xl p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 text-9xl opacity-10">🎓</div>
        <div className="relative flex items-center gap-4">
          {mascotImg ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={mascotImg} alt="" className="w-20 h-20 rounded-2xl bg-white/20 border-2 border-white/30" />
          ) : (
            <div className="w-20 h-20 rounded-2xl bg-white/20 flex items-center justify-center text-4xl">🎓</div>
          )}
          <div>
            <h1 className="text-4xl font-extrabold mb-1">Salut {user.fullName.split(" ")[0]} ! 👋</h1>
            <p className="text-white/90">Continue comme ça, tu es sur la bonne voie !</p>
            <div className="flex items-center gap-4 mt-3">
              <Badge variant="info">⭐ {user.xp} XP</Badge>
              <Badge variant="success">🏆 Rang #{rank || "—"}</Badge>
              <Badge variant="warning">🔥 {user.currentStreak} jours</Badge>
            </div>
          </div>
        </div>
      </div>

      {/* Objectifs hebdomadaires */}
      <Card className="bg-gradient-to-br from-amber-50 to-orange-50 border-amber-200">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold">🎯 Objectifs de la semaine</h2>
            <p className="text-sm text-slate-600">{completedGoalsCount}/{totalGoals} complétés</p>
          </div>
          {allGoalsDone && (
            <Badge variant="success">🎉 Semaine parfaite !</Badge>
          )}
        </div>
        <div className="grid md:grid-cols-2 gap-3">
          {goals.map((g) => {
            const pct = Math.min(100, Math.round((g.current / g.target) * 100));
            return (
              <div
                key={g.id}
                className={`p-4 rounded-xl border-2 transition ${
                  g.completed
                    ? "bg-emerald-50 border-emerald-300"
                    : "bg-white border-slate-200"
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="font-semibold text-slate-900">{g.title}</div>
                  {g.completed && <span className="text-2xl">✅</span>}
                </div>
                <div className="text-xs text-slate-500 mb-2">
                  {g.current} / {g.target} • +{g.xpReward} XP
                </div>
                <Progress value={pct} />
              </div>
            );
          })}
        </div>
      </Card>

      {/* Stats rapides */}
      <div className="grid md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white border-0">
          <div className="text-3xl mb-2">📖</div>
          <div className="text-3xl font-extrabold">{fablesRead[0]?.c ?? 0}</div>
          <div className="text-sm opacity-90">Fables lues</div>
        </Card>
        <Card className="bg-gradient-to-br from-emerald-500 to-teal-600 text-white border-0">
          <div className="text-3xl mb-2">✅</div>
          <div className="text-3xl font-extrabold">{correctAttempts}</div>
          <div className="text-sm opacity-90">Exercices réussis</div>
        </Card>
        <Card className="bg-gradient-to-br from-amber-500 to-orange-600 text-white border-0">
          <div className="text-3xl mb-2">🎯</div>
          <div className="text-3xl font-extrabold">{accuracy}%</div>
          <div className="text-sm opacity-90">Précision</div>
        </Card>
        <Card className="bg-gradient-to-br from-pink-500 to-rose-600 text-white border-0">
          <div className="text-3xl mb-2">⭐</div>
          <div className="text-3xl font-extrabold">{user.xp}</div>
          <div className="text-sm opacity-90">Points XP</div>
        </Card>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Compétences */}
        <Card>
          <h2 className="text-2xl font-bold mb-4">📚 Mes compétences</h2>
          {skills.length === 0 ? (
            <div className="text-center py-8 text-slate-500">
              <p>Commence à faire des exercices pour voir tes compétences !</p>
            </div>
          ) : (
            <div className="space-y-4">
              {skills.map((s) => (
                <div key={s.id}>
                  <div className="flex justify-between mb-1">
                    <span className="font-semibold text-slate-700 capitalize">{s.skill}</span>
                    <span className="text-sm text-slate-500">{s.mastery}%</span>
                  </div>
                  <Progress value={s.mastery} />
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Activité récente */}
        <Card>
          <h2 className="text-2xl font-bold mb-4">📝 Activité récente</h2>
          {recentAttempts.length === 0 ? (
            <div className="text-center py-8 text-slate-500">
              <p>Aucune activité pour l'instant.</p>
              <Link href="/fables" className="inline-block mt-3 text-indigo-600 font-semibold hover:underline">
                Commencer une fable →
              </Link>
            </div>
          ) : (
            <div className="space-y-2">
              {recentAttempts.map((a) => (
                <div key={a.id} className="flex items-center gap-3 p-3 rounded-lg bg-slate-50">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg ${a.correct ? "bg-emerald-100" : "bg-rose-100"}`}>
                    {a.correct ? "✅" : "❌"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-slate-900 truncate">{a.exerciseTitle}</div>
                    <div className="text-xs text-slate-500 capitalize">{a.exerciseType} • {a.fableTitle}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-slate-900">{a.score}/100</div>
                    <div className="text-xs text-amber-600">+{a.xpEarned} XP</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Badges et bannières */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <h2 className="text-2xl font-bold mb-4">🏆 Mes badges ({earnedBadges.length})</h2>
          {earnedBadges.length === 0 ? (
            <div className="text-center py-8 text-slate-500">
              <div className="text-4xl mb-2">🎖️</div>
              <p>Continue à jouer pour débloquer des badges !</p>
            </div>
          ) : (
            <div className="grid grid-cols-4 gap-3">
              {earnedBadges.map((b) => (
                <div key={b.id} className="text-center p-3 rounded-xl bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200">
                  <div className="text-3xl mb-1">{b.icon}</div>
                  <div className="text-xs font-semibold text-slate-700 truncate">{b.name}</div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card>
          <h2 className="text-2xl font-bold mb-4">🎖️ Bannières ({earnedBanners.length})</h2>
          {earnedBanners.length === 0 ? (
            <div className="text-center py-8 text-slate-500">
              <div className="text-4xl mb-2">🏅</div>
              <p>Atteins des objectifs pour débloquer des bannières !</p>
            </div>
          ) : (
            <div className="space-y-2">
              {earnedBanners.map((b) => (
                <div key={b.id} className={`bg-gradient-to-r ${b.gradient} text-white rounded-xl p-4 flex items-center gap-3`}>
                  <div className="text-3xl">{b.icon}</div>
                  <div>
                    <div className="font-bold">{b.name}</div>
                    <div className="text-xs opacity-90">{b.description}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Actions rapides */}
      <Card>
        <h2 className="text-2xl font-bold mb-4">🚀 Actions rapides</h2>
        <div className="grid md:grid-cols-3 gap-3">
          <Link
            href="/fables"
            className="block p-5 rounded-xl bg-gradient-to-br from-indigo-50 to-purple-50 hover:from-indigo-100 hover:to-purple-100 border-2 border-indigo-100 transition"
          >
            <div className="text-3xl mb-2">📚</div>
            <div className="font-bold text-slate-900">Lire une fable</div>
            <div className="text-sm text-slate-600">Découvre de nouvelles histoires</div>
          </Link>
          <Link
            href="/badges"
            className="block p-5 rounded-xl bg-gradient-to-br from-amber-50 to-orange-50 hover:from-amber-100 hover:to-orange-100 border-2 border-amber-100 transition"
          >
            <div className="text-3xl mb-2">🏆</div>
            <div className="font-bold text-slate-900">Voir mes badges</div>
            <div className="text-sm text-slate-600">Toutes mes récompenses</div>
          </Link>
          <Link
            href="/leaderboard"
            className="block p-5 rounded-xl bg-gradient-to-br from-emerald-50 to-teal-50 hover:from-emerald-100 hover:to-teal-100 border-2 border-emerald-100 transition"
          >
            <div className="text-3xl mb-2">🥇</div>
            <div className="font-bold text-slate-900">Classement</div>
            <div className="text-sm text-slate-600">Ma position parmi les autres</div>
          </Link>
        </div>
      </Card>
    </div>
  );
}
