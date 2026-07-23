"use client";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ReactNode } from "react";

type HealthStatus = {
  status: "ok" | "error";
  database: "connected" | "disconnected";
  error?: string;
  errorCode?: string;
  data?: { users: number; fables: number; exercises: number };
  needsSetup?: boolean;
};

// Routes publiques qui n'ont pas besoin de DB
const PUBLIC_PATHS = ["/", "/login", "/register"];

export function DbGate({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [retrying, setRetrying] = useState(false);

  const isPublic = PUBLIC_PATHS.some((p) => pathname === p);

  useEffect(() => {
    if (isPublic) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    const check = async () => {
      try {
        const res = await fetch("/api/health");
        const data = await res.json();
        if (!cancelled) {
          setHealth(data);
          setLoading(false);
        }
      } catch {
        if (!cancelled) {
          setHealth({
            status: "error",
            database: "disconnected",
            error: "Impossible de contacter le serveur",
          });
          setLoading(false);
        }
      }
    };
    check();
    return () => {
      cancelled = true;
    };
  }, [isPublic]);

  const handleRetry = async () => {
    setRetrying(true);
    setLoading(true);
    try {
      const res = await fetch("/api/health");
      const data = await res.json();
      setHealth(data);
      if (data.status === "ok") {
        router.refresh();
      }
    } finally {
      setRetrying(false);
      setLoading(false);
    }
  };

  if (isPublic) return <>{children}</>;
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 to-purple-50">
        <div className="text-center">
          <div className="inline-block w-16 h-16 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mb-4"></div>
          <div className="text-slate-600 font-semibold">Vérification de la connexion...</div>
        </div>
      </div>
    );
  }

  if (health?.status === "error" || health?.database === "disconnected") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-rose-50 to-orange-50 p-4">
        <div className="max-w-2xl w-full bg-white rounded-2xl shadow-xl p-8">
          <div className="text-6xl mb-4 text-center">⚠️</div>
          <h1 className="text-3xl font-extrabold text-slate-900 mb-2 text-center">
            Problème de connexion à la base de données
          </h1>
          <p className="text-slate-600 mb-6 text-center">{health?.error || "Erreur inconnue"}</p>

          {health?.errorCode && (
            <div className="bg-slate-900 text-slate-100 p-4 rounded-lg mb-6 font-mono text-sm">
              Code erreur : <span className="text-amber-400">{health.errorCode}</span>
            </div>
          )}

          <div className="bg-indigo-50 border-2 border-indigo-200 rounded-xl p-5 mb-6">
            <h2 className="font-bold text-indigo-900 mb-3">🔧 Solutions possibles :</h2>
            <ul className="space-y-2 text-sm text-indigo-800">
              {health?.errorCode === "3D000" && (
                <>
                  <li>
                    <strong>Windows</strong> : Double-cliquez sur <code className="bg-indigo-100 px-2 py-0.5 rounded">start-windows.bat</code>
                  </li>
                  <li>
                    <strong>Linux/macOS</strong> : Exécutez <code className="bg-indigo-100 px-2 py-0.5 rounded">./install.sh</code>
                  </li>
                  <li>
                    Ou manuellement :{" "}
                    <code className="bg-indigo-100 px-2 py-0.5 rounded">
                      psql -U postgres -c "CREATE DATABASE fables_db;"
                    </code>
                  </li>
                  <li>
                    Puis : <code className="bg-indigo-100 px-2 py-0.5 rounded">npx drizzle-kit push</code>
                  </li>
                  <li>
                    Puis : <code className="bg-indigo-100 px-2 py-0.5 rounded">npx tsx src/db/seed.ts</code>
                  </li>
                </>
              )}
              {health?.errorCode === "ECONNREFUSED" && (
                <>
                  <li>
                    <strong>Windows</strong> : Services Windows → postgresql-x64-* → Démarrer
                  </li>
                  <li>
                    <strong>Linux</strong> :{" "}
                    <code className="bg-indigo-100 px-2 py-0.5 rounded">sudo systemctl start postgresql</code>
                  </li>
                  <li>
                    <strong>macOS</strong> :{" "}
                    <code className="bg-indigo-100 px-2 py-0.5 rounded">brew services start postgresql@15</code>
                  </li>
                </>
              )}
              {health?.errorCode === "28P01" && (
                <li>
                  <code className="bg-indigo-100 px-2 py-0.5 rounded">
                    psql -U postgres -c "ALTER USER postgres WITH PASSWORD 'postgres';"
                  </code>
                </li>
              )}
              {health?.errorCode === "42P01" && (
                <>
                  <li>
                    Les tables n'existent pas. Exécutez :{" "}
                    <code className="bg-indigo-100 px-2 py-0.5 rounded">npx drizzle-kit push</code>
                  </li>
                  <li>
                    Puis seed :{" "}
                    <code className="bg-indigo-100 px-2 py-0.5 rounded">npx tsx src/db/seed.ts</code>
                  </li>
                </>
              )}
              {!health?.errorCode && (
                <li>
                  Lancez le script d'installation complet :{" "}
                  <code className="bg-indigo-100 px-2 py-0.5 rounded">start-windows.bat</code>
                </li>
              )}
            </ul>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleRetry}
              disabled={retrying}
              className="flex-1 px-6 py-3 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 disabled:opacity-50"
            >
              {retrying ? "Vérification..." : "🔄 Réessayer"}
            </button>
            <a
              href="/"
              className="px-6 py-3 bg-white border-2 border-slate-200 text-slate-700 rounded-xl font-semibold hover:border-slate-300 text-center"
            >
              🏠 Accueil
            </a>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
