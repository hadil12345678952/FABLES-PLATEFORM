import { db } from "@/db";
import { fables, exercises, users } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { getSession } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { Card, Badge, Button } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function FableDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getSession();
  if (!user || user.role !== "teacher") redirect("/dashboard");

  const { id } = await params;
  const rows = await db.select().from(fables).where(eq(fables.id, id));
  if (rows.length === 0) notFound();
  const fable = rows[0];

  if (fable.teacherId !== user.id) redirect("/dashboard");

  const exs = await db
    .select()
    .from(exercises)
    .where(eq(exercises.fableId, id))
    .orderBy(exercises.orderIndex);

  const paragraphs = fable.content.split("\n").filter((p) => p.trim().length > 0);

  const exercisesByType: Record<string, typeof exs> = {};
  for (const ex of exs) {
    if (!exercisesByType[ex.type]) exercisesByType[ex.type] = [];
    exercisesByType[ex.type].push(ex);
  }

  const TYPE_LABELS: Record<string, string> = {
    lecture: "📖 Lecture",
    comprehension: "🧠 Compréhension",
    conjugaison: "✏️ Conjugaison",
    grammaire: "📚 Grammaire",
    vocabulaire: "📝 Vocabulaire",
    orthographe: "🔤 Orthographe",
    morale: "💭 Morale",
    chronologie: "⏱️ Chronologie",
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <Link href="/dashboard" className="text-sm text-indigo-600 hover:underline">
          ← Retour
        </Link>
        <div className="flex gap-2">
          <Link href={`/fable/${fable.id}`}>
            <Button variant="secondary" size="sm">👁️ Voir comme élève</Button>
          </Link>
          <Link href={`/teacher/fables/${id}/edit`}>
            <Button size="sm">✏️ Modifier</Button>
          </Link>
        </div>
      </div>

      <Card className="overflow-hidden p-0">
        {fable.imageUrl && (
          <div className="aspect-video max-h-96 bg-gradient-to-br from-indigo-100 to-purple-100 overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={fable.imageUrl} alt={fable.title} className="w-full h-full object-cover" />
          </div>
        )}
        <div className="p-6">
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="info">Niveau {fable.level}</Badge>
            <span className="text-slate-500 text-sm">{fable.author}</span>
          </div>
          <h1 className="text-4xl font-extrabold text-slate-900 mb-4">{fable.title}</h1>
          <div className="fable-text text-slate-800 bg-gradient-to-br from-amber-50 to-orange-50 p-6 rounded-2xl border border-amber-100">
            {paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
          {fable.morale && (
            <div className="mt-4 p-4 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl border border-indigo-200">
              <div className="font-bold text-indigo-900 mb-1">💡 Morale :</div>
              <p className="text-indigo-800 italic">{fable.morale}</p>
            </div>
          )}
        </div>
      </Card>

      <Card>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold">🎮 Exercices ({exs.length})</h2>
          <Link href={`/teacher/fables/${id}/add-exercise`}>
            <Button size="sm">+ Ajouter un exercice</Button>
          </Link>
        </div>

        {exs.length === 0 ? (
          <div className="text-center py-8">
            <div className="text-5xl mb-3">📝</div>
            <h3 className="font-bold text-slate-800 mb-2">Aucun exercice</h3>
            <p className="text-slate-500 mb-4">Ajoutez des exercices manuellement ou générez-les automatiquement.</p>
            <Link href={`/teacher/fables/${id}/add-exercise`}>
              <Button>+ Ajouter un exercice</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {Object.entries(exercisesByType).map(([type, exercises]) => (
              <div key={type}>
                <h3 className="text-lg font-bold text-slate-800 mb-3">{TYPE_LABELS[type] || type}</h3>
                <div className="space-y-2">
                  {exercises.map((ex, i) => (
                    <div key={ex.id} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
                      <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center font-bold text-slate-700">
                        {i + 1}
                      </div>
                      <div className="flex-1">
                        <div className="font-semibold text-slate-900">{ex.title}</div>
                        <div className="text-xs text-slate-500">
                          Difficulté {"⭐".repeat(ex.difficulty)} • +{ex.xpReward} XP
                        </div>
                      </div>
                      <Link href={`/teacher/fables/${id}/exercise/${ex.id}`}>
                        <Button variant="secondary" size="sm">Modifier</Button>
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
