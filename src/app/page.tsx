import Link from "next/link";
import { Button, Card } from "@/components/ui";

export default function HomePage() {
  return (
    <div className="min-h-screen fable-bg">
      {/* Header */}
      <header className="container mx-auto px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-2xl shadow-lg">
            📖
          </div>
          <div>
            <div className="font-extrabold text-xl text-slate-900">Fables & Savoir</div>
            <div className="text-xs text-slate-500">Primaire tunisien</div>
          </div>
        </div>
        <div className="flex gap-3">
          <Link href="/login">
            <Button variant="secondary">Connexion</Button>
          </Link>
          <Link href="/register">
            <Button>Inscription</Button>
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="container mx-auto px-6 py-16 md:py-24">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <div className="inline-block mb-4 px-4 py-1.5 rounded-full bg-indigo-100 text-indigo-700 text-sm font-semibold">
              🎓 Plateforme éducative officielle
            </div>
            <h1 className="text-5xl md:text-6xl font-extrabold text-slate-900 leading-tight mb-6">
              Apprends le français
              <br />
              <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                avec les fables
              </span>
            </h1>
            <p className="text-xl text-slate-600 mb-8 leading-relaxed">
              Une plateforme interactive pour les élèves du primaire tunisien.
              Compréhension, grammaire, vocabulaire, conjugaison et dictées à travers
              les plus belles fables de La Fontaine.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link href="/register">
                <Button size="xl">
                  Commencer gratuitement →
                </Button>
              </Link>
              <Link href="/login">
                <Button variant="secondary" size="xl">
                  J'ai déjà un compte
                </Button>
              </Link>
            </div>
          </div>
          <div className="relative">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-4">
                <Card className="bg-gradient-to-br from-pink-400 to-rose-500 text-white border-0 shadow-xl float">
                  <div className="text-4xl mb-2">🦊</div>
                  <div className="font-bold">Le Renard</div>
                  <div className="text-sm opacity-90">Rusé et malin</div>
                </Card>
                <Card className="bg-gradient-to-br from-amber-400 to-orange-500 text-white border-0 shadow-xl float" style={{ animationDelay: "0.5s" }}>
                  <div className="text-4xl mb-2">🦁</div>
                  <div className="font-bold">Le Lion</div>
                  <div className="text-sm opacity-90">Fort et noble</div>
                </Card>
              </div>
              <div className="space-y-4 mt-8">
                <Card className="bg-gradient-to-br from-indigo-400 to-purple-500 text-white border-0 shadow-xl float" style={{ animationDelay: "0.3s" }}>
                  <div className="text-4xl mb-2">🐦</div>
                  <div className="font-bold">Le Corbeau</div>
                  <div className="text-sm opacity-90">Vaniteux</div>
                </Card>
                <Card className="bg-gradient-to-br from-emerald-400 to-teal-500 text-white border-0 shadow-xl float" style={{ animationDelay: "0.8s" }}>
                  <div className="text-4xl mb-2">🐢</div>
                  <div className="font-bold">La Tortue</div>
                  <div className="text-sm opacity-90">Persévérante</div>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="container mx-auto px-6 py-16 bg-white/50 backdrop-blur-sm rounded-3xl my-12">
        <h2 className="text-4xl font-extrabold text-center text-slate-900 mb-12">
          Pourquoi choisir Fables & Savoir ?
        </h2>
        <div className="grid md:grid-cols-3 gap-8">
          {[
            { icon: "📚", title: "Fables classiques", desc: "Les plus belles fables de La Fontaine adaptées au programme tunisien." },
            { icon: "🎮", title: "Exercices interactifs", desc: "QCM, textes à trous, dictées, prononciation et bien plus encore." },
            { icon: "🏆", title: "Gamification", desc: "Gagne des points, débloque des badges et grimpe dans le classement." },
            { icon: "🤖", title: "IA pédagogique", desc: "Exercices générés automatiquement et adaptés à ton niveau." },
            { icon: "📊", title: "Suivi de progression", desc: "Tableau de bord détaillé pour suivre tes compétences." },
            { icon: "🎤", title: "Lecture vocale", desc: "Écoute les fables et améliore ta prononciation." },
          ].map((f, i) => (
            <Card key={i} className="text-center hover:shadow-lg transition-shadow">
              <div className="text-5xl mb-4">{f.icon}</div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">{f.title}</h3>
              <p className="text-slate-600">{f.desc}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="container mx-auto px-6 py-16 text-center">
        <Card className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white border-0 shadow-2xl">
          <h2 className="text-4xl font-extrabold mb-4">Prêt à commencer l'aventure ?</h2>
          <p className="text-xl mb-8 opacity-90">Rejoins des centaines d'élèves tunisiens qui apprennent en s'amusant.</p>
          <Link href="/register">
            <Button variant="secondary" size="xl">
              Créer mon compte gratuitement
            </Button>
          </Link>
        </Card>
      </section>

      {/* Footer */}
      <footer className="container mx-auto px-6 py-12 text-center text-slate-500">
        <p>© 2026 Fables & Savoir — Plateforme éducative pour le primaire tunisien</p>
      </footer>
    </div>
  );
}
