"use client";
import { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Card, Button, Badge, Spinner, Input } from "@/components/ui";
import { useToast } from "@/components/toaster";

type Exercise = {
  id: string;
  type: string;
  title: string;
  instruction: string;
  content: Record<string, any>;
  skill: string | null;
  xpReward: number;
  fableId: string;
};

export default function ExercisePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { push } = useToast();
  const [exercise, setExercise] = useState<Exercise | null>(null);
  const [loading, setLoading] = useState(true);
  const [answer, setAnswer] = useState<any>(null);
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState<{ correct: boolean; score: number; xpEarned: number; explanation?: string } | null>(null);
  const [timeSpent, setTimeSpent] = useState(0);
  const startTimeRef = useRef<number>(Date.now());

  useEffect(() => {
    fetch(`/api/exercises?id=${params.id}`)
      .then((r) => r.json())
      .then((d) => {
        setExercise(d.exercise);
        setLoading(false);
        startTimeRef.current = Date.now();
      });
  }, [params.id]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (!submitted) setTimeSpent(Math.floor((Date.now() - startTimeRef.current) / 1000));
    }, 1000);
    return () => clearInterval(interval);
  }, [submitted]);

  const handleSubmit = async () => {
    if (!exercise || answer === null) return;
    setSubmitted(true);
    const timeSpentMs = Date.now() - startTimeRef.current;
    try {
      const res = await fetch("/api/attempts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ exerciseId: exercise.id, answer, timeSpentMs }),
      });
      const data = await res.json();
      setResult({
        correct: data.attempt.correct,
        score: data.attempt.score,
        xpEarned: data.attempt.xpEarned,
        explanation: data.explanation,
      });
      if (data.attempt.correct) {
        push({ type: "success", message: `Bravo ! +${data.attempt.xpEarned} XP` });
      } else {
        push({ type: "error", message: "Pas tout à fait... Réessaie !" });
      }
      if (data.newBadges && data.newBadges.length > 0) {
        setTimeout(() => {
          push({ type: "info", message: `🏆 Nouveau badge : ${data.newBadges.join(", ")}` });
        }, 1500);
      }
    } catch (e) {
      push({ type: "error", message: "Erreur lors de la soumission" });
      setSubmitted(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!exercise) {
    return <div>Exercice introuvable</div>;
  }

  const content = exercise.content;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <Link href={`/fable/${exercise.fableId}`} className="text-sm text-indigo-600 hover:underline">
          ← Retour à la fable
        </Link>
      </div>

      <Card>
        <div className="flex items-center justify-between mb-4">
          <Badge variant="info">{exercise.type}</Badge>
          <div className="text-sm text-slate-500">⏱ {timeSpent}s</div>
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 mb-2">{exercise.title}</h1>
        <p className="text-lg text-slate-700 mb-6">{exercise.instruction}</p>

        {/* QCM */}
        {exercise.type === "qcm" && (
          <div className="space-y-3">
            <div className="text-xl font-semibold text-slate-800 mb-4">{content.question}</div>
            {content.choices.map((choice: string, i: number) => (
              <button
                key={i}
                onClick={() => !submitted && setAnswer(i)}
                disabled={submitted}
                className={`w-full text-left p-4 rounded-xl border-2 transition-all ${
                  submitted && i === content.correctIndex
                    ? "bg-emerald-100 border-emerald-500"
                    : submitted && answer === i && i !== content.correctIndex
                    ? "bg-rose-100 border-rose-500"
                    : answer === i
                    ? "bg-indigo-100 border-indigo-500"
                    : "bg-white border-slate-200 hover:border-indigo-300"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${answer === i ? "bg-indigo-500 text-white" : "bg-slate-200 text-slate-600"}`}>
                    {String.fromCharCode(65 + i)}
                  </div>
                  <div className="flex-1">{choice}</div>
                  {submitted && i === content.correctIndex && <span className="text-2xl">✅</span>}
                  {submitted && answer === i && i !== content.correctIndex && <span className="text-2xl">❌</span>}
                </div>
              </button>
            ))}
          </div>
        )}

        {/* True/False */}
        {exercise.type === "true_false" && (
          <div>
            <div className="p-6 bg-slate-50 rounded-xl mb-6 text-lg">{content.statement}</div>
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => !submitted && setAnswer(true)}
                disabled={submitted}
                className={`p-6 rounded-xl border-2 font-bold text-lg transition-all ${
                  submitted && content.correct === true
                    ? "bg-emerald-100 border-emerald-500"
                    : submitted && answer === true && content.correct !== true
                    ? "bg-rose-100 border-rose-500"
                    : answer === true
                    ? "bg-indigo-100 border-indigo-500"
                    : "bg-white border-slate-200 hover:border-indigo-300"
                }`}
              >
                ✓ Vrai
              </button>
              <button
                onClick={() => !submitted && setAnswer(false)}
                disabled={submitted}
                className={`p-6 rounded-xl border-2 font-bold text-lg transition-all ${
                  submitted && content.correct === false
                    ? "bg-emerald-100 border-emerald-500"
                    : submitted && answer === false && content.correct !== false
                    ? "bg-rose-100 border-rose-500"
                    : answer === false
                    ? "bg-indigo-100 border-indigo-500"
                    : "bg-white border-slate-200 hover:border-indigo-300"
                }`}
              >
                ✗ Faux
              </button>
            </div>
          </div>
        )}

        {/* Fill blank */}
        {exercise.type === "fill_blank" && (
          <div>
            <div className="p-6 bg-slate-50 rounded-xl mb-6 text-lg">{content.sentence}</div>
            <div className="grid grid-cols-2 gap-3">
              {content.choices.map((choice: string, i: number) => (
                <button
                  key={i}
                  onClick={() => !submitted && setAnswer(choice)}
                  disabled={submitted}
                  className={`p-4 rounded-xl border-2 font-semibold transition-all ${
                    submitted && choice === content.correctAnswer
                      ? "bg-emerald-100 border-emerald-500"
                      : submitted && answer === choice && choice !== content.correctAnswer
                      ? "bg-rose-100 border-rose-500"
                      : answer === choice
                      ? "bg-indigo-100 border-indigo-500"
                      : "bg-white border-slate-200 hover:border-indigo-300"
                  }`}
                >
                  {choice}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Reorder */}
        {exercise.type === "reorder" && (
          <ReorderExercise
            items={content.items}
            correctOrder={content.correctOrder}
            onAnswer={setAnswer}
            disabled={submitted}
          />
        )}

        {/* Match */}
        {exercise.type === "match" && (
          <MatchExercise
            left={content.left}
            right={content.right}
            pairs={content.pairs}
            onAnswer={setAnswer}
            disabled={submitted}
          />
        )}

        {/* Scrambled */}
        {exercise.type === "scrambled" && (
          <ScrambledExercise
            items={content.items}
            onAnswer={setAnswer}
            disabled={submitted}
          />
        )}

        {/* Grammar/Conjugation/Vocabulary */}
        {(exercise.type === "grammar" || exercise.type === "conjugation" || exercise.type === "vocabulary") && (
          <div className="space-y-3">
            {content.word && <div className="text-xl font-semibold text-slate-800 mb-4">Mot : <span className="text-indigo-600">{content.word}</span></div>}
            {content.sentence && <div className="text-xl font-semibold text-slate-800 mb-4">{content.sentence}</div>}
            {content.choices.map((choice: string, i: number) => (
              <button
                key={i}
                onClick={() => !submitted && setAnswer(choice)}
                disabled={submitted}
                className={`w-full text-left p-4 rounded-xl border-2 transition-all ${
                  submitted && choice === content.correctAnswer
                    ? "bg-emerald-100 border-emerald-500"
                    : submitted && answer === choice && choice !== content.correctAnswer
                    ? "bg-rose-100 border-rose-500"
                    : answer === choice
                    ? "bg-indigo-100 border-indigo-500"
                    : "bg-white border-slate-200 hover:border-indigo-300"
                }`}
              >
                {choice}
              </button>
            ))}
          </div>
        )}

        {/* Dictation */}
        {exercise.type === "dictation" && (
          <DictationExercise
            sentence={content.sentence}
            onAnswer={setAnswer}
            disabled={submitted}
          />
        )}

        {/* Pronunciation */}
        {exercise.type === "pronunciation" && (
          <PronunciationExercise
            sentence={content.sentence}
            onAnswer={setAnswer}
            disabled={submitted}
          />
        )}

        {/* Morale */}
        {exercise.type === "morale" && (
          <div className="space-y-3">
            {content.choices.map((choice: string, i: number) => (
              <button
                key={i}
                onClick={() => !submitted && setAnswer(choice)}
                disabled={submitted}
                className={`w-full text-left p-4 rounded-xl border-2 transition-all ${
                  submitted && choice === content.correctMorale
                    ? "bg-emerald-100 border-emerald-500"
                    : submitted && answer === choice && choice !== content.correctMorale
                    ? "bg-rose-100 border-rose-500"
                    : answer === choice
                    ? "bg-indigo-100 border-indigo-500"
                    : "bg-white border-slate-200 hover:border-indigo-300"
                }`}
              >
                {choice}
              </button>
            ))}
          </div>
        )}

        {/* Submit */}
        {!submitted && answer !== null && (
          <div className="mt-8">
            <Button onClick={handleSubmit} size="lg" className="w-full">
              Valider ma réponse
            </Button>
          </div>
        )}

        {/* Result */}
        {submitted && result && (
          <div className={`mt-8 p-6 rounded-xl ${result.correct ? "bg-emerald-50 border-2 border-emerald-200" : "bg-rose-50 border-2 border-rose-200"}`}>
            <div className="flex items-center gap-3 mb-3">
              <div className="text-4xl">{result.correct ? "🎉" : "💪"}</div>
              <div>
                <div className="text-2xl font-bold text-slate-900">
                  {result.correct ? "Excellent !" : "Pas tout à fait..."}
                </div>
                <div className="text-slate-600">
                  Score : {result.score}/100 • +{result.xpEarned} XP
                </div>
              </div>
            </div>
            {result.explanation && (
              <div className="mt-3 p-3 bg-white rounded-lg text-sm text-slate-700">
                💡 {result.explanation}
              </div>
            )}
            <div className="mt-6 flex gap-3">
              <Link href={`/fable/${exercise.fableId}`}>
                <Button variant="secondary">← Retour à la fable</Button>
              </Link>
              <Link href="/dashboard">
                <Button>Tableau de bord →</Button>
              </Link>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}

// Sub-components for complex exercise types
function ReorderExercise({ items, correctOrder, onAnswer, disabled }: any) {
  const [order, setOrder] = useState<string[]>(items);

  const move = (from: number, to: number) => {
    if (disabled) return;
    const newOrder = [...order];
    const [item] = newOrder.splice(from, 1);
    newOrder.splice(to, 0, item);
    setOrder(newOrder);
    onAnswer(newOrder);
  };

  return (
    <div className="space-y-2">
      {order.map((item: string, i: number) => (
        <div key={i} className="flex items-center gap-3 p-4 bg-white border-2 border-slate-200 rounded-xl">
          <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold">
            {i + 1}
          </div>
          <div className="flex-1">{item}</div>
          <div className="flex flex-col gap-1">
            <button
              onClick={() => move(i, Math.max(0, i - 1))}
              disabled={disabled || i === 0}
              className="p-1 text-slate-400 hover:text-slate-600 disabled:opacity-30"
            >
              ↑
            </button>
            <button
              onClick={() => move(i, Math.min(order.length - 1, i + 1))}
              disabled={disabled || i === order.length - 1}
              className="p-1 text-slate-400 hover:text-slate-600 disabled:opacity-30"
            >
              ↓
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

function MatchExercise({ left, right, onAnswer, disabled }: any) {
  const [matches, setMatches] = useState<Record<string, string>>({});

  const select = (l: string, r: string) => {
    if (disabled) return;
    const newMatches = { ...matches, [l]: r };
    setMatches(newMatches);
    onAnswer(newMatches);
  };

  return (
    <div className="grid grid-cols-2 gap-6">
      <div className="space-y-2">
        <div className="font-bold text-slate-700 mb-3">Personnages</div>
        {left.map((l: string) => (
          <div key={l} className="p-3 bg-indigo-50 rounded-lg font-semibold">{l}</div>
        ))}
      </div>
      <div className="space-y-2">
        <div className="font-bold text-slate-700 mb-3">Actions</div>
        {right.map((r: string) => (
          <button
            key={r}
            onClick={() => {
              const unmatched = left.find((l: string) => !matches[l]);
              if (unmatched) select(unmatched, r);
            }}
            disabled={disabled || Object.values(matches).includes(r)}
            className={`w-full text-left p-3 rounded-lg border-2 transition-all ${
              Object.values(matches).includes(r)
                ? "bg-emerald-100 border-emerald-500"
                : "bg-white border-slate-200 hover:border-indigo-300"
            } disabled:opacity-50`}
          >
            {r}
          </button>
        ))}
      </div>
    </div>
  );
}

function ScrambledExercise({ items, onAnswer, disabled }: any) {
  const [answers, setAnswers] = useState<Record<number, string>>({});

  const update = (i: number, val: string) => {
    if (disabled) return;
    const newAnswers = { ...answers, [i]: val };
    setAnswers(newAnswers);
    onAnswer(newAnswers);
  };

  return (
    <div className="space-y-4">
      {items.map((item: any, i: number) => (
        <div key={i} className="p-4 bg-slate-50 rounded-xl">
          <div className="text-sm text-slate-500 mb-2">Lettres mélangées :</div>
          <div className="text-2xl font-bold text-indigo-600 mb-3">{item.scrambled}</div>
          <div className="text-xs text-slate-500 mb-2">💡 {item.hint}</div>
          <Input
            type="text"
            value={answers[i] || ""}
            onChange={(e) => update(i, e.target.value)}
            placeholder="Ta réponse"
            disabled={disabled}
          />
        </div>
      ))}
    </div>
  );
}

function DictationExercise({ sentence, onAnswer, disabled }: any) {
  const [text, setText] = useState("");
  const [speaking, setSpeaking] = useState(false);

  const speak = () => {
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const utter = new SpeechSynthesisUtterance(sentence);
    utter.lang = "fr-FR";
    utter.rate = 0.85;
    utter.onend = () => setSpeaking(false);
    window.speechSynthesis.speak(utter);
    setSpeaking(true);
  };

  return (
    <div>
      <Button onClick={speak} variant={speaking ? "danger" : "secondary"} className="mb-4">
        {speaking ? "⏹ Arrêter" : "🔊 Écouter la phrase"}
      </Button>
      <textarea
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          onAnswer(e.target.value);
        }}
        disabled={disabled}
        className="w-full p-4 border-2 border-slate-200 rounded-xl focus:border-indigo-400 focus:outline-none"
        rows={4}
        placeholder="Écris la phrase que tu entends..."
      />
    </div>
  );
}

function PronunciationExercise({ sentence, onAnswer, disabled }: any) {
  const [listening, setListening] = useState(false);
  const [score, setScore] = useState<number | null>(null);

  const startListening = () => {
    if (!("webkitSpeechRecognition" in window) && !("SpeechRecognition" in window)) {
      alert("Ton navigateur ne supporte pas la reconnaissance vocale.");
      return;
    }
    const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.lang = "fr-FR";
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript.toLowerCase();
      const expected = sentence.toLowerCase();
      // Simple similarity check
      const words1 = transcript.split(/\s+/);
      const words2 = expected.split(/\s+/);
      let matches = 0;
      for (const w of words1) {
        if (words2.some((w2: string) => w2.includes(w) || w.includes(w2))) matches++;
      }
      const similarity = Math.round((matches / Math.max(words1.length, words2.length)) * 100);
      setScore(similarity);
      onAnswer(similarity);
    };

    recognition.start();
  };

  return (
    <div>
      <div className="p-6 bg-slate-50 rounded-xl mb-4 text-lg">{sentence}</div>
      <Button onClick={startListening} disabled={disabled || listening} variant={listening ? "danger" : "primary"} className="mb-4">
        {listening ? "🎤 Écoute en cours..." : "🎤 Commencer à lire"}
      </Button>
      {score !== null && (
        <div className="mt-4 p-4 bg-indigo-50 rounded-xl">
          <div className="font-bold text-slate-900">Score de prononciation : {score}%</div>
        </div>
      )}
    </div>
  );
}
