"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Card, Button, Badge, Spinner } from "@/components/ui";
import { useToast } from "@/components/toaster";

type Fable = {
  id: string;
  title: string;
  author: string;
  content: string;
  morale: string | null;
  characters: string[];
  animals: string[];
  places: string[];
  imageUrl: string | null;
};

type Exercise = {
  id: string;
  type: string;
  title: string;
  skill: string | null;
  difficulty: number;
};

export default function FableReadPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { push } = useToast();
  const [fable, setFable] = useState<Fable | null>(null);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [loading, setLoading] = useState(true);
  const [speaking, setSpeaking] = useState(false);
  const [showMorale, setShowMorale] = useState(false);

  useEffect(() => {
    fetch(`/api/fables/${params.id}`)
      .then((r) => r.json())
      .then((d) => {
        setFable(d.fable);
        setExercises(d.exercises || []);
      })
      .finally(() => setLoading(false));
  }, [params.id]);

  const markAsRead = async () => {
    try {
      const res = await fetch(`/api/fables/${params.id}`, { method: "POST" });
      const data = await res.json();
      if (data.awarded) {
        push({ type: "success", message: `+${data.xpGained} XP pour ta lecture !` });
      }
    } catch {}
  };

  const speak = () => {
    if (!fable) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const utter = new SpeechSynthesisUtterance(fable.content);
    utter.lang = "fr-FR";
    utter.rate = 0.9;
    utter.onend = () => setSpeaking(false);
    window.speechSynthesis.speak(utter);
    setSpeaking(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!fable) {
    return <div>Fable introuvable</div>;
  }

  const paragraphs = fable.content.split("\n").filter((p) => p.trim().length > 0);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <Link href="/niveaux" className="text-sm text-indigo-600 hover:underline">← Retour aux niveaux</Link>
      </div>

      <Card className="relative overflow-hidden">
        {fable.imageUrl && (
          <div className="aspect-video bg-gradient-to-br from-indigo-100 to-purple-100 -mx-6 -mt-6 mb-6 overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={fable.imageUrl} alt={fable.title} className="w-full h-full object-cover" />
          </div>
        )}
        <div className="relative">
          <Badge variant="info">Fable</Badge>
          <h1 className="text-4xl font-extrabold text-slate-900 mt-2 mb-1">{fable.title}</h1>
          <p className="text-slate-500 mb-6">par {fable.author}</p>

          <div className="fable-text text-slate-800 mb-6 bg-gradient-to-br from-amber-50 to-orange-50 p-8 rounded-2xl border border-amber-100">
            {paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>

          <div className="flex flex-wrap gap-3 mb-6">
            <Button onClick={speak} variant={speaking ? "danger" : "secondary"}>
              {speaking ? "⏹ Arrêter la lecture" : "🔊 Écouter la fable"}
            </Button>
            <Button onClick={markAsRead} variant="success">
              ✓ J'ai lu la fable
            </Button>
            <Button onClick={() => setShowMorale(!showMorale)} variant="warning">
              {showMorale ? "Cacher la morale" : "🎭 Voir la morale"}
            </Button>
          </div>

          {showMorale && fable.morale && (
            <div className="p-5 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl border border-indigo-200 pop">
              <div className="font-bold text-indigo-900 mb-1">💡 La morale :</div>
              <p className="text-indigo-800 italic">{fable.morale}</p>
            </div>
          )}

          {(fable.characters.length > 0 || fable.animals.length > 0) && (
            <div className="mt-6 grid md:grid-cols-2 gap-4">
              {fable.characters.length > 0 && (
                <div>
                  <div className="font-bold text-slate-700 mb-2">👥 Personnages</div>
                  <div className="flex flex-wrap gap-2">
                    {fable.characters.map((c, i) => (
                      <Badge key={i} variant="info">{c}</Badge>
                    ))}
                  </div>
                </div>
              )}
              {fable.animals.length > 0 && (
                <div>
                  <div className="font-bold text-slate-700 mb-2">🐾 Animaux</div>
                  <div className="flex flex-wrap gap-2">
                    {fable.animals.map((a, i) => (
                      <Badge key={i} variant="success">{a}</Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </Card>

      {exercises.length > 0 && (
        <Card>
          <h2 className="text-2xl font-bold text-slate-900 mb-4">🎮 Exercices ({exercises.length})</h2>
          <p className="text-slate-600 mb-5">Teste ta compréhension avec ces exercices interactifs :</p>
          <div className="grid md:grid-cols-2 gap-3">
            {exercises.map((ex, i) => (
              <Link
                key={ex.id}
                href={`/exercise/${ex.id}`}
                className="block p-4 rounded-xl bg-gradient-to-r from-slate-50 to-indigo-50 hover:from-indigo-100 hover:to-purple-100 transition-colors border border-slate-200"
              >
                <div className="flex items-center justify-between mb-1">
                  <div className="font-bold text-slate-900">
                    {i + 1}. {ex.title}
                  </div>
                  <span className="text-xs text-slate-500">{ex.difficulty === 1 ? "⭐" : ex.difficulty === 2 ? "⭐⭐" : "⭐⭐⭐"}</span>
                </div>
                <div className="text-sm text-slate-600 capitalize">{ex.skill}</div>
              </Link>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
