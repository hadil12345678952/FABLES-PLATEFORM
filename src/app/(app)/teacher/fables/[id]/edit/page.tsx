"use client";
import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { Card, Button, Input, Label, Textarea, Select } from "@/components/ui";
import { useToast } from "@/components/toaster";

export default function EditFablePage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const { push } = useToast();
  const [form, setForm] = useState<any>(null);
  const [imageUrl, setImageUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/fables/${params.id}`)
      .then((r) => r.json())
      .then((d) => {
        setForm({
          title: d.fable.title,
          author: d.fable.author || "",
          content: d.fable.content,
          level: d.fable.level,
          morale: d.fable.morale || "",
        });
        setImageUrl(d.fable.imageUrl || "");
        setLoading(false);
      });
  }, [params.id]);

  const handleImageUpload = async (file: File) => {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setImageUrl(data.url);
      push({ type: "success", message: "Image mise à jour" });
    } catch (e: any) {
      push({ type: "error", message: e.message });
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`/api/fables/${params.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, imageUrl: imageUrl || null }),
      });
      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.error);
      }
      push({ type: "success", message: "Fable mise à jour" });
      router.push(`/teacher/fables/${params.id}`);
    } catch (e: any) {
      push({ type: "error", message: e.message });
      setLoading(false);
    }
  };

  if (!form) {
    return <div className="text-center py-12">Chargement...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Link href={`/teacher/fables/${params.id}`} className="text-sm text-indigo-600 hover:underline">
        ← Retour
      </Link>

      <Card>
        <h1 className="text-3xl font-extrabold mb-6">✏️ Modifier la fable</h1>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <Label>Titre *</Label>
            <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          </div>
          <div>
            <Label>Auteur</Label>
            <Input value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} />
          </div>
          <div>
            <Label>Niveau *</Label>
            <Select value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })}>
              <option value="3">3ème année</option>
              <option value="4">4ème année</option>
              <option value="5">5ème année</option>
              <option value="6">6ème année</option>
            </Select>
          </div>

          <div>
            <Label>Image</Label>
            {imageUrl ? (
              <div className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={imageUrl} alt="" className="w-full max-h-64 object-cover rounded-xl" />
                <button type="button" onClick={() => setImageUrl("")} className="absolute top-2 right-2 bg-red-500 text-white px-3 py-1 rounded-lg text-sm">
                  ✕ Supprimer
                </button>
              </div>
            ) : (
              <div className="border-2 border-dashed border-slate-300 rounded-xl p-8 text-center">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => e.target.files?.[0] && handleImageUpload(e.target.files[0])}
                  className="hidden"
                  id="img-edit"
                />
                <label htmlFor="img-edit" className="cursor-pointer">
                  <div className="text-5xl mb-3">🖼️</div>
                  <div className="font-semibold">{uploading ? "Téléchargement..." : "Télécharger une image"}</div>
                </label>
              </div>
            )}
          </div>

          <div>
            <Label>Contenu *</Label>
            <Textarea value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} rows={15} required />
          </div>
          <div>
            <Label>Morale</Label>
            <Textarea value={form.morale} onChange={(e) => setForm({ ...form, morale: e.target.value })} rows={3} />
          </div>

          <div className="flex gap-3 pt-4">
            <Button type="submit" disabled={loading}>
              {loading ? "Enregistrement..." : "Enregistrer"}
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
