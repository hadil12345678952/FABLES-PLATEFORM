"use client";
import { useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { Card, Button, Input, Label, Textarea, Select } from "@/components/ui";
import { useToast } from "@/components/toaster";

const TYPES = [
  { value: "lecture", label: "📖 Lecture" },
  { value: "comprehension", label: "🧠 Compréhension (QCM)" },
  { value: "conjugaison", label: "✏️ Conjugaison" },
  { value: "grammaire", label: "📚 Grammaire" },
  { value: "vocabulaire", label: "📝 Vocabulaire" },
  { value: "orthographe", label: "🔤 Orthographe" },
  { value: "morale", label: "💭 Morale" },
  { value: "chronologie", label: "⏱️ Chronologie" },
];

// Templates de contenu par type
function buildContent(type: string, form: any): any {
  switch (type) {
    case "comprehension":
      return {
        question: form.question,
        choices: [form.choice1, form.choice2, form.choice3, form.choice4].filter(Boolean),
        correctIndex: parseInt(form.correctIndex || "0"),
        explanation: form.explanation || "",
      };
    case "lecture":
      return { sentence: form.sentence };
    case "conjugaison":
      return {
        verb: form.verb,
        tense: form.tense,
        pronoun: form.pronoun,
        sentence: `${form.pronoun} ______`,
        correctAnswer: form.answer,
        choices: [form.answer, form.distractor1, form.distractor2].filter(Boolean),
        explanation: form.explanation || "",
      };
    case "grammaire":
      return {
        word: form.word,
        correctType: form.correctType,
        choices: [form.correctType, form.wrongType1, form.wrongType2].filter(Boolean),
        explanation: form.explanation || "",
      };
    case "vocabulaire":
      return {
        word: form.word,
        kind: form.kind,
        correctAnswer: form.answer,
        choices: [form.answer, form.distractor1, form.distractor2].filter(Boolean),
        explanation: form.explanation || "",
      };
    case "orthographe":
      return {
        items: [{ word: form.word, scrambled: form.scrambled, hint: form.hint || "" }],
      };
    case "morale":
      return {
        correctMorale: form.correctMorale,
        choices: [form.correctMorale, form.distractor1, form.distractor2].filter(Boolean),
      };
    case "chronologie":
      return {
        items: (form.items || "").split("\n").filter((s: string) => s.trim()),
        correctOrder: (form.items || "").split("\n").filter((s: string) => s.trim()),
      };
    default:
      return { question: form.question || "", answer: form.answer || "" };
  }
}

export default function AddExercisePage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const { push } = useToast();
  const [type, setType] = useState("comprehension");
  const [title, setTitle] = useState("");
  const [instruction, setInstruction] = useState("");
  const [form, setForm] = useState<any>({});
  const [difficulty, setDifficulty] = useState(1);
  const [xpReward, setXpReward] = useState(15);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !instruction) {
      push({ type: "error", message: "Titre et instruction requis" });
      return;
    }
    setLoading(true);
    try {
      const content = buildContent(type, form);
      const res = await fetch("/api/exercises", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fableId: params.id,
          type,
          title,
          instruction,
          content,
          difficulty,
          xpReward,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      push({ type: "success", message: "Exercice ajouté" });
      router.push(`/teacher/fables/${params.id}`);
    } catch (e: any) {
      push({ type: "error", message: e.message });
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Link href={`/teacher/fables/${params.id}`} className="text-sm text-indigo-600 hover:underline">
        ← Retour à la fable
      </Link>

      <Card>
        <h1 className="text-3xl font-extrabold mb-6">➕ Ajouter un exercice</h1>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <Label>Catégorie *</Label>
            <Select value={type} onChange={(e) => { setType(e.target.value); setForm({}); }}>
              {TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </Select>
          </div>

          <div>
            <Label>Titre *</Label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex: Qui est le personnage principal ?" required />
          </div>

          <div>
            <Label>Instruction pour l'élève *</Label>
            <Textarea
              value={instruction}
              onChange={(e) => setInstruction(e.target.value)}
              placeholder="Ex: Choisis la bonne réponse parmi les propositions"
              rows={2}
              required
            />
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

          <div className="border-t-2 border-slate-200 pt-5">
            <h3 className="font-bold text-lg mb-3">📝 Contenu de l'exercice</h3>

            {type === "comprehension" && (
              <div className="space-y-3">
                <Input placeholder="Question" value={form.question || ""} onChange={(e) => setForm({ ...form, question: e.target.value })} />
                <Input placeholder="Choix 1 (correct)" value={form.choice1 || ""} onChange={(e) => setForm({ ...form, choice1: e.target.value })} />
                <Input placeholder="Choix 2" value={form.choice2 || ""} onChange={(e) => setForm({ ...form, choice2: e.target.value })} />
                <Input placeholder="Choix 3" value={form.choice3 || ""} onChange={(e) => setForm({ ...form, choice3: e.target.value })} />
                <Input placeholder="Choix 4" value={form.choice4 || ""} onChange={(e) => setForm({ ...form, choice4: e.target.value })} />
                <Select value={form.correctIndex || "0"} onChange={(e) => setForm({ ...form, correctIndex: e.target.value })}>
                  <option value="0">Choix 1 est correct</option>
                  <option value="1">Choix 2 est correct</option>
                  <option value="2">Choix 3 est correct</option>
                  <option value="3">Choix 4 est correct</option>
                </Select>
                <Input placeholder="Explication (optionnel)" value={form.explanation || ""} onChange={(e) => setForm({ ...form, explanation: e.target.value })} />
              </div>
            )}

            {type === "conjugaison" && (
              <div className="space-y-3">
                <Input placeholder="Verbe (infinitif)" value={form.verb || ""} onChange={(e) => setForm({ ...form, verb: e.target.value })} />
                <Select value={form.tense || "présent"} onChange={(e) => setForm({ ...form, tense: e.target.value })}>
                  <option value="présent">Présent</option>
                  <option value="imparfait">Imparfait</option>
                  <option value="futur">Futur</option>
                  <option value="passé composé">Passé composé</option>
                </Select>
                <Select value={form.pronoun || "je"} onChange={(e) => setForm({ ...form, pronoun: e.target.value })}>
                  <option value="je">je</option>
                  <option value="tu">tu</option>
                  <option value="il/elle">il/elle</option>
                  <option value="nous">nous</option>
                  <option value="vous">vous</option>
                  <option value="ils/elles">ils/elles</option>
                </Select>
                <Input placeholder="Bonne réponse" value={form.answer || ""} onChange={(e) => setForm({ ...form, answer: e.target.value })} />
                <Input placeholder="Distracteur 1" value={form.distractor1 || ""} onChange={(e) => setForm({ ...form, distractor1: e.target.value })} />
                <Input placeholder="Distracteur 2" value={form.distractor2 || ""} onChange={(e) => setForm({ ...form, distractor2: e.target.value })} />
              </div>
            )}

            {type === "grammaire" && (
              <div className="space-y-3">
                <Input placeholder="Mot à identifier" value={form.word || ""} onChange={(e) => setForm({ ...form, word: e.target.value })} />
                <Select value={form.correctType || "nom"} onChange={(e) => setForm({ ...form, correctType: e.target.value })}>
                  <option value="nom">Nom</option>
                  <option value="verbe">Verbe</option>
                  <option value="adjectif">Adjectif</option>
                  <option value="pronom">Pronom</option>
                  <option value="déterminant">Déterminant</option>
                  <option value="adverbe">Adverbe</option>
                </Select>
                <Input placeholder="Mauvaise réponse 1" value={form.wrongType1 || ""} onChange={(e) => setForm({ ...form, wrongType1: e.target.value })} />
                <Input placeholder="Mauvaise réponse 2" value={form.wrongType2 || ""} onChange={(e) => setForm({ ...form, wrongType2: e.target.value })} />
              </div>
            )}

            {type === "vocabulaire" && (
              <div className="space-y-3">
                <Input placeholder="Mot" value={form.word || ""} onChange={(e) => setForm({ ...form, word: e.target.value })} />
                <Select value={form.kind || "synonym"} onChange={(e) => setForm({ ...form, kind: e.target.value })}>
                  <option value="synonym">Synonyme</option>
                  <option value="antonym">Contraire</option>
                </Select>
                <Input placeholder="Bonne réponse" value={form.answer || ""} onChange={(e) => setForm({ ...form, answer: e.target.value })} />
                <Input placeholder="Distracteur 1" value={form.distractor1 || ""} onChange={(e) => setForm({ ...form, distractor1: e.target.value })} />
                <Input placeholder="Distracteur 2" value={form.distractor2 || ""} onChange={(e) => setForm({ ...form, distractor2: e.target.value })} />
              </div>
            )}

            {type === "orthographe" && (
              <div className="space-y-3">
                <Input placeholder="Mot à reconstituer" value={form.word || ""} onChange={(e) => setForm({ ...form, word: e.target.value })} />
                <Input placeholder="Lettres mélangées" value={form.scrambled || ""} onChange={(e) => setForm({ ...form, scrambled: e.target.value })} />
                <Input placeholder="Indice (optionnel)" value={form.hint || ""} onChange={(e) => setForm({ ...form, hint: e.target.value })} />
              </div>
            )}

            {type === "lecture" && (
              <div>
                <Textarea
                  placeholder="Phrase à lire à voix haute"
                  value={form.sentence || ""}
                  onChange={(e) => setForm({ ...form, sentence: e.target.value })}
                  rows={3}
                />
              </div>
            )}

            {type === "morale" && (
              <div className="space-y-3">
                <Textarea placeholder="La bonne morale" value={form.correctMorale || ""} onChange={(e) => setForm({ ...form, correctMorale: e.target.value })} rows={2} />
                <Input placeholder="Mauvaise réponse 1" value={form.distractor1 || ""} onChange={(e) => setForm({ ...form, distractor1: e.target.value })} />
                <Input placeholder="Mauvaise réponse 2" value={form.distractor2 || ""} onChange={(e) => setForm({ ...form, distractor2: e.target.value })} />
              </div>
            )}

            {type === "chronologie" && (
              <div>
                <Label>Événements dans l'ordre (un par ligne)</Label>
                <Textarea
                  value={form.items || ""}
                  onChange={(e) => setForm({ ...form, items: e.target.value })}
                  rows={6}
                  placeholder={"Le corbeau tient un fromage\nLe renard le flatte\nLe corbeau ouvre le bec\nLe fromage tombe"}
                />
              </div>
            )}
          </div>

          <div className="flex gap-3 pt-4">
            <Button type="submit" disabled={loading}>
              {loading ? "Ajout..." : "Ajouter l'exercice"}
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
