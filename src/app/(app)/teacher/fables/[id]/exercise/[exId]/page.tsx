"use client";
import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { Card, Button, Input, Label, Textarea } from "@/components/ui";
import { useToast } from "@/components/toaster";

export default function EditExercisePage() {
  const router = useRouter();
  const params = useParams<{ id: string; exId: string }>();
  const { push } = useToast();
  const [ex, setEx] = useState<any>(null);
  const [title, setTitle] = useState("");
  const [instruction, setInstruction] = useState("");
  const [contentJson, setContentJson] = useState("");
  const [difficulty, setDifficulty] = useState(1);
  const [xpReward, setXpReward] = useState(10);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/exercises?id=${params.exId}`)
      .then((r) => r.json())
      .then((d) => {
        setEx(d.exercise);
        setTitle(d.exercise.title);
        setInstruction(d.exercise.instruction);
        setContentJson(JSON.stringify(d.exercise.content, null, 2));
        setDifficulty(d.exercise.difficulty);
        setXpReward(d.exercise.xpReward);
        setLoading(false);
      });
  }, [params.exId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    let content;
    try {
      content = JSON.parse(contentJson);
    } catch {
      push({ type: "error", message: "JSON invalide" });
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/exercises/${params.exId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, instruction, content, difficulty, xpReward }),
      });
      if (!res.ok) throw new Error((await res.json()).error);
      push({ type: "success", message: "Exercice modifié" });
      router.push(`/teacher/fables/${params.id}`);
    } catch (e: any) {
      push({ type: "error", message: e.message });
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Supprimer cet exercice ?")) return;
    try {
      const res = await fetch(`/api/exercises/${params.exId}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      push({ type: "success", message: "Exercice supprimé" });
      router.push(`/teacher/fables/${params.id}`);
    } catch {
      push({ type: "error", message: "Erreur de suppression" });
    }
  };

  if (!ex) return <div className="text-center py-12">Chargement...</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Link href={`/teacher/fables/${params.id}`} className="text-sm text-indigo-600 hover:underline">
        ← Retour à la fable
      </Link>

      <Card>
        <h1 className="text-3xl font-extrabold mb-2">✏️ Modifier l'exercice</h1>
        <p className="text-slate-500 mb-6">Type : <span className="font-mono bg-slate-100 px-2 py-0.5 rounded">{ex.type}</span></p>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <Label>Titre *</Label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>
          <div>
            <Label>Instruction *</Label>
            <Textarea value={instruction} onChange={(e) => setInstruction(e.target.value)} rows={2} required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Difficulté (1-5)</Label>
              <Input type="number" min={1} max={5} value={difficulty} onChange={(e) => setDifficulty(parseInt(e.target.value))} />
            </div>
            <div>
              <Label>Récompense XP</Label>
              <Input type="number" min={1} max={100} value={xpReward} onChange={(e) => setXpReward(parseInt(e.target.value))} />
            </div>
          </div>

          <div>
            <Label>Contenu (JSON) *</Label>
            <Textarea
              value={contentJson}
              onChange={(e) => setContentJson(e.target.value)}
              rows={15}
              className="font-mono text-sm"
              required
            />
            <p className="text-xs text-slate-500 mt-1">
              Modifiez le JSON directement. La structure dépend du type d'exercice.
            </p>
          </div>

          <div className="flex gap-3 pt-4">
            <Button type="submit" disabled={loading}>
              {loading ? "Enregistrement..." : "Enregistrer"}
            </Button>
            <Button type="button" variant="danger" onClick={handleDelete}>
              🗑️ Supprimer
            </Button>
            <Link href={`/teacher/fables/${params.id}`}>
              <Button type="button" variant="secondary">Annuler</Button>
            </Link>
          </div>
        </form>
      </Card>
    </div>
  );
}
