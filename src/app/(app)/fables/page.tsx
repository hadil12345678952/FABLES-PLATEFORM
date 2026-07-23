import { db } from "@/db";
import { fables } from "@/db/schema";
import { eq, and, desc } from "drizzle-orm";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Card, Badge } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function FablesPage({ searchParams }: { searchParams: Promise<{ level?: string }> }) {
  const user = await getSession();
  if (!user || user.role !== "student") redirect("/dashboard");
  if (!user.teacherId) {
    return (
      <div className="max-w-2xl mx-auto">
        <Card className="text-center py-12">
          <div className="text-6xl mb-4">🎓</div>
          <h1 className="text-2xl font-bold text-slate-900 mb-2">Vous n'êtes lié à aucun enseignant</h1>
          <p className="text-slate-500">Demandez un code d'invitation à votre enseignant et reconnectez-vous.</p>
        </Card>
      </div>
    );
  }

  const { level } = await searchParams;
  let rows;
  if (level && ["3", "4", "5", "6"].includes(level)) {
    rows = await db
      .select()
      .from(fables)
      .where(and(eq(fables.teacherId, user.teacherId), eq(fables.level, level as any), eq(fables.published, true)))
      .orderBy(desc(fables.createdAt));
  } else {
    rows = await db
      .select()
      .from(fables)
      .where(and(eq(fables.teacherId, user.teacherId), eq(fables.published, true)))
      .orderBy(desc(fables.createdAt));
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-4xl font-extrabold text-slate-900 mb-2">📚 Mes fables</h1>
        <p className="text-slate-600">Fables créées par votre enseignant</p>
      </div>

      <div className="flex flex-wrap gap-2">
        <Link href="/fables">
          <Badge variant={!level ? "info" : "default"}>Tous</Badge>
        </Link>
        {["3", "4", "5", "6"].map((l) => (
          <Link key={l} href={`/fables?level=${l}`}>
            <Badge variant={level === l ? "info" : "default"}>Niveau {l}</Badge>
          </Link>
        ))}
      </div>

      {rows.length === 0 ? (
        <Card className="text-center py-12">
          <div className="text-6xl mb-4">📚</div>
          <h2 className="text-xl font-bold text-slate-800 mb-2">Aucune fable disponible</h2>
          <p className="text-slate-500">Votre enseignant n'a pas encore publié de fables pour ce niveau.</p>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {rows.map((f) => (
            <Link key={f.id} href={`/fable/${f.id}`}>
              <Card className="hover:shadow-xl transition-all hover:scale-[1.02] cursor-pointer h-full p-0 overflow-hidden">
                <div className="aspect-video bg-gradient-to-br from-indigo-100 to-purple-100 relative overflow-hidden">
                  {f.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={f.imageUrl} alt={f.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="flex items-center justify-center h-full text-6xl">📖</div>
                  )}
                  <div className="absolute top-2 right-2">
                    <Badge variant="info">Niveau {f.level}</Badge>
                  </div>
                </div>
                <div className="p-5">
                  <h2 className="text-xl font-bold text-slate-900 mb-1">{f.title}</h2>
                  <p className="text-sm text-slate-500 mb-3">{f.author}</p>
                  <p className="text-sm text-slate-600 line-clamp-2 mb-4">{f.content.slice(0, 120)}...</p>
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>👁 {f.readCount} lectures</span>
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
