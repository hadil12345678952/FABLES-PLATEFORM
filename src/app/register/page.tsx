"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button, Card, Input, Label, Select } from "@/components/ui";
import { useToast } from "@/components/toaster";

export default function RegisterPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("student");
  const [level, setLevel] = useState("4");
  const [invitationCode, setInvitationCode] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { push } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          password,
          role,
          level: role === "student" ? level : null,
          invitationCode: role === "student" ? invitationCode : null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        push({ type: "error", message: data.error || "Erreur d'inscription" });
        return;
      }
      push({ type: "success", message: "Inscription réussie ! Bienvenue !" });
      router.push(data.redirectTo || "/dashboard");
    } catch (err) {
      push({ type: "error", message: "Erreur réseau" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 fable-bg">
      <Card className="max-w-md w-full">
        <div className="text-center mb-8">
          <Link href="/" className="inline-block mb-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-3xl shadow-lg mx-auto">
              📖
            </div>
          </Link>
          <h1 className="text-3xl font-extrabold text-slate-900 mb-2">Inscription</h1>
          <p className="text-slate-600">Rejoins la communauté Fables & Savoir</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label>Nom complet</Label>
            <Input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Ton nom"
              required
            />
          </div>
          <div>
            <Label>Email</Label>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ton.email@fables.tn"
              required
            />
          </div>
          <div>
            <Label>Mot de passe (min. 6 caractères)</Label>
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              minLength={6}
            />
          </div>
          <div>
            <Label>Je suis</Label>
            <Select value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="student">Élève</option>
              <option value="teacher">Enseignant</option>
            </Select>
          </div>
          {role === "student" && (
            <>
              <div>
                <Label>Niveau scolaire</Label>
                <Select value={level} onChange={(e) => setLevel(e.target.value)}>
                  <option value="3">3ème année</option>
                  <option value="4">4ème année</option>
                  <option value="5">5ème année</option>
                  <option value="6">6ème année</option>
                </Select>
              </div>
              <div>
                <Label>Code d'invitation de votre enseignant *</Label>
                <Input
                  type="text"
                  value={invitationCode}
                  onChange={(e) => setInvitationCode(e.target.value.toUpperCase())}
                  placeholder="FAB-ABC123"
                  required
                />
                <p className="text-xs text-slate-500 mt-1">
                  Demandez ce code à votre enseignant. Il commence par "FAB-".
                </p>
              </div>
            </>
          )}
          {role === "teacher" && (
            <div className="bg-indigo-50 border-2 border-indigo-200 rounded-xl p-4 text-sm text-indigo-900">
              💡 En tant qu'enseignant, un <strong>code d'invitation unique</strong> vous sera attribué automatiquement.
              Vous pourrez le partager avec vos élèves pour qu'ils s'inscrivent.
            </div>
          )}
          <Button type="submit" size="lg" className="w-full" disabled={loading}>
            {loading ? "Inscription..." : "Créer mon compte"}
          </Button>
        </form>

        <div className="mt-6 text-center text-sm text-slate-600">
          Déjà inscrit ?{" "}
          <Link href="/login" className="text-indigo-600 font-semibold hover:underline">
            Se connecter
          </Link>
        </div>
      </Card>
    </div>
  );
}
