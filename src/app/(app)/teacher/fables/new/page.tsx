"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Card, Button, Input, Label, Textarea, Select } from "@/components/ui";
import { useToast } from "@/components/toaster";

const EXERCISE_TYPES = [
  { value: "lecture", label: "📖 Lecture", color: "blue" },
  { value: "comprehension", label: "🧠 Compréhension", color: "purple" },
  { value: "conjugaison", label: "✏️ Conjugaison", color: "pink" },
  { value: "grammaire", label: "📚 Grammaire", color: "indigo" },
  { value: "vocabulaire", label: "📝 Vocabulaire", color: "teal" },
  { value: "orthographe", label: "🔤 Orthographe", color: "amber" },
  { value: "morale", label: "💭 Morale", color: "rose" },
  { value: "chronologie", label: "⏱️ Chronologie", color: "emerald" },
];

export default function NewFablePage() {
  const router = useRouter();
  const { push } = useToast();
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("Jean de La Fontaine");
  const [content, setContent] = useState("");
  const [level, setLevel] = useState("4");
  const [morale, setMorale] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [generateExercises, setGenerateExercises] = useState(true);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  const handleImageUpload = async (file: File) => {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setImageUrl(data.url);
      push({ type: "success", message: "Image téléchargée" });
    } catch (e: any) {
      push({ type: "error", message: e.message || "Erreur d'upload" });
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !content) {
      push({ type: "error", message: "Titre et contenu requis" });
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/fables", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          author,
          content,
          level,
          morale: morale || null,
          imageUrl: imageUrl || null,
          generateExercises,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        push({ type: "error", message: data.error || "Erreur" });
        return;
      }
      push({
        type: "success",
        message: generateExercises
          ? `Fable créée ! ${data.exercisesGenerated} exercices générés.`
          : "Fable créée ! Ajoutez des exercices manuellement.",
      });
      router.push(`/teacher/fables/${data.id}`);
    } catch {
      push({ type: "error", message: "Erreur réseau" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <Link href="/dashboard" className="text-sm text-indigo-600 hover:underline">
          ← Retour au tableau de bord
        </Link>
      </div>

      <Card>
        <h1 className="text-3xl font-extrabold text-slate-900 mb-6">📖 Nouvelle fable</h1>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <Label>Titre de la fable *</Label>
            <Input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Le Corbeau et le Renard"
              required
            />
          </div>

          <div>
            <Label>Auteur</Label>
            <Input
              type="text"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="Jean de La Fontaine"
            />
          </div>

          <div>
            <Label>Niveau scolaire *</Label>
            <Select value={level} onChange={(e) => setLevel(e.target.value)}>
              <option value="3">3ème année</option>
              <option value="4">4ème année</option>
              <option value="5">5ème année</option>
              <option value="6">6ème année</option>
            </Select>
          </div>

          <div>
            <Label>Image de la fable</Label>
            {imageUrl ? (
              <div className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={imageUrl} alt="Preview" className="w-full max-h-64 object-cover rounded-xl" />
                <button
                  type="button"
                  onClick={() => setImageUrl("")}
                  className="absolute top-2 right-2 bg-red-500 text-white px-3 py-1 rounded-lg text-sm hover:bg-red-600"
                >
                  ✕ Supprimer
                </button>
              </div>
            ) : (
              <div className="border-2 border-dashed border-slate-300 rounded-xl p-8 text-center">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleImageUpload(file);
                  }}
                  className="hidden"
                  id="image-upload"
                  disabled={uploading}
                />
                <label htmlFor="image-upload" className="cursor-pointer">
                  <div className="text-5xl mb-3">🖼️</div>
                  <div className="font-semibold text-slate-700 mb-1">
                    {uploading ? "Téléchargement..." : "Cliquer pour télécharger une image"}
                  </div>
                  <div className="text-sm text-slate-500">JPG, PNG, GIF (max 5MB)</div>
                </label>
              </div>
            )}
          </div>

          <div>
            <Label>Contenu de la fable *</Label>
            <Textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Collez le texte de la fable ici..."
              rows={15}
              required
            />
          </div>

          <div>
            <Label>Morale (optionnelle)</Label>
            <Textarea
              value={morale}
              onChange={(e) => setMorale(e.target.value)}
              placeholder="La morale sera extraite automatiquement si laissée vide..."
              rows={3}
            />
          </div>

          <div className="bg-indigo-50 border-2 border-indigo-200 rounded-xl p-5">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={generateExercises}
                onChange={(e) => setGenerateExercises(e.target.checked)}
                className="mt-1 w-5 h-5"
              />
              <div>
                <div className="font-bold text-indigo-900">🤖 Générer des exercices automatiquement</div>
                <div className="text-sm text-indigo-700 mt-1">
                  L'IA analysera la fable et créera des exercices de compréhension, vocabulaire, grammaire, etc.
                  Vous pourrez les modifier ou en ajouter manuellement après.
                </div>
              </div>
            </label>
          </div>

          <div className="bg-slate-50 rounded-xl p-5">
            <div className="font-bold text-slate-900 mb-3">📝 Types d'exercices disponibles</div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {EXERCISE_TYPES.map((t) => (
                <div key={t.value} className="text-sm px-3 py-2 bg-white rounded-lg border border-slate-200">
                  {t.label}
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <Button type="submit" size="lg" disabled={loading || uploading}>
              {loading ? "Création..." : "Créer la fable"}
            </Button>
            <Link href="/dashboard">
              <Button type="button" variant="secondary" size="lg">
                Annuler
              </Button>
            </Link>
          </div>
        </form>
      </Card>
    </div>
  );
}
