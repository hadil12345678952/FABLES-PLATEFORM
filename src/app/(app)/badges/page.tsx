import { db } from "@/db";
import { userBadges, badges, userBanners, banners } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Card } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function BadgesPage() {
  const user = await getSession();
  if (!user) redirect("/login");

  const allBadges = await db.select().from(badges);
  const earned = await db
    .select({ badgeId: userBadges.badgeId, awardedAt: userBadges.awardedAt })
    .from(userBadges)
    .where(eq(userBadges.userId, user.id));
  const earnedMap = new Map(earned.map((e) => [e.badgeId, e.awardedAt]));
  const badgesList = allBadges.map((b) => ({
    ...b,
    earned: earnedMap.has(b.id),
    awardedAt: earnedMap.get(b.id) || null,
  }));

  const allBanners = await db.select().from(banners);
  const earnedBanners = await db
    .select({ bannerId: userBanners.bannerId, awardedAt: userBanners.awardedAt })
    .from(userBanners)
    .where(eq(userBanners.userId, user.id));
  const bannerMap = new Map(earnedBanners.map((e) => [e.bannerId, e.awardedAt]));
  const bannersList = allBanners.map((b) => ({
    ...b,
    earned: bannerMap.has(b.id),
    awardedAt: bannerMap.get(b.id) || null,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-4xl font-extrabold text-slate-900 mb-2">🏆 Mes récompenses</h1>
        <p className="text-slate-600">Badges et bannières débloqués</p>
      </div>

      <div>
        <h2 className="text-2xl font-bold mb-4">🎖️ Bannières</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {bannersList.map((b) => (
            <div
              key={b.id}
              className={`rounded-2xl p-6 transition ${
                b.earned
                  ? `bg-gradient-to-r ${b.gradient} text-white shadow-lg`
                  : "bg-slate-100 text-slate-400 grayscale opacity-60"
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="text-5xl">{b.icon}</div>
                <div>
                  <div className="text-xl font-bold">{b.name}</div>
                  <div className="text-sm opacity-90">{b.description}</div>
                </div>
              </div>
              {b.earned && b.awardedAt && (
                <div className="text-xs mt-3 opacity-80">
                  Débloqué le {new Date(b.awardedAt).toLocaleDateString("fr-FR")}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div>
        <h2 className="text-2xl font-bold mb-4">🏅 Badges</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {badgesList.map((b) => (
            <Card
              key={b.id}
              className={`text-center transition ${
                b.earned
                  ? "bg-gradient-to-br from-amber-50 to-orange-50 border-amber-200"
                  : "opacity-40 grayscale"
              }`}
            >
              <div className="text-5xl mb-2">{b.icon}</div>
              <div className="font-bold text-sm text-slate-900 mb-1">{b.name}</div>
              <div className="text-xs text-slate-600">{b.description}</div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
