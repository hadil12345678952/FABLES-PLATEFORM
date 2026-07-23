"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button, Card, Input, Label } from "@/components/ui";
import { useToast } from "@/components/toaster";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { push } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        push({ type: "error", message: data.error || "Erreur de connexion" });
        return;
      }
      push({ type: "success", message: "Connexion réussie !" });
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
          <h1 className="text-3xl font-extrabold text-slate-900 mb-2">Connexion</h1>
          <p className="text-slate-600">Accède à ton espace Fables & Savoir</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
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
            <Label>Mot de passe</Label>
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>
          <Button type="submit" size="lg" className="w-full" disabled={loading}>
            {loading ? "Connexion..." : "Se connecter"}
          </Button>
        </form>

        <div className="mt-6 text-center text-sm text-slate-600">
          Pas encore de compte ?{" "}
          <Link href="/register" className="text-indigo-600 font-semibold hover:underline">
            S'inscrire
          </Link>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-200">
          <p className="text-xs text-slate-500 text-center mb-3">Comptes de démonstration :</p>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between bg-slate-50 p-2 rounded">
              <span className="font-semibold">Admin</span>
              <span className="text-slate-600">admin@fables.tn / admin123</span>
            </div>
            <div className="flex justify-between bg-slate-50 p-2 rounded">
              <span className="font-semibold">Enseignant</span>
              <span className="text-slate-600">prof@fables.tn / prof123</span>
            </div>
            <div className="flex justify-between bg-slate-50 p-2 rounded">
              <span className="font-semibold">Élève</span>
              <span className="text-slate-600">eleve1@fables.tn / eleve123</span>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
