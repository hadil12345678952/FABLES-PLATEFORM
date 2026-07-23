"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const code = (error as any).code;
  const hint = (error as any).hint;
  const details = (error as any).details;
  const solution = (error as any).solution;
  const isDbError =
    code === "3D000" ||
    code === "ECONNREFUSED" ||
    code === "28P01" ||
    code === "42P01" ||
    code === "42703" ||
    code === "ENOTFOUND" ||
    (error.message &&
      (error.message.includes("database") ||
        error.message.includes("postgres") ||
        error.message.includes("connect") ||
        error.message.includes("ECONNREFUSED") ||
        error.message.includes("Failed query")));

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-rose-50 to-orange-50 p-4">
      <div className="max-w-2xl w-full bg-white rounded-2xl shadow-xl p-8">
        <div className="text-6xl mb-4 text-center">
          {isDbError ? "🗄️" : "⚠️"}
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 mb-2 text-center">
          {isDbError ? "Base de données indisponible" : "Une erreur est survenue"}
        </h1>
        <div className="bg-slate-50 p-4 rounded-lg mb-4 font-mono text-sm text-slate-700 break-words">
          {error.message}
        </div>
        {code && (
          <div className="bg-amber-50 border border-amber-200 p-3 rounded-lg mb-4 text-sm">
            <strong>Code PostgreSQL :</strong> <code className="bg-amber-100 px-2 py-0.5 rounded">{code}</code>
          </div>
        )}
        {details && (
          <div className="bg-blue-50 border border-blue-200 p-3 rounded-lg mb-4 text-sm text-blue-900">
            <strong>Détails :</strong> {details}
          </div>
        )}
        {solution && (
          <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-lg mb-4 text-sm text-emerald-900">
            <strong>💡 Solution :</strong> {solution}
          </div>
        )}

        {isDbError && (
          <div className="bg-indigo-50 border-2 border-indigo-200 rounded-xl p-5 mb-6">
            <h2 className="font-bold text-indigo-900 mb-3">🔧 Comment résoudre :</h2>
            <div className="space-y-3 text-sm text-indigo-800">
              {code === "3D000" && (
                <div>
                  <strong>La base de données n'existe pas.</strong>
                  <div className="mt-2 space-y-1">
                    <div>• <strong>Windows</strong> : double-cliquez <code className="bg-indigo-100 px-1 rounded">start-windows.bat</code></div>
                    <div>• <strong>Linux/macOS</strong> : lancez <code className="bg-indigo-100 px-1 rounded">./install.sh</code></div>
                    <div>• Ou manuellement : <code className="bg-indigo-100 px-1 rounded">npx tsx src/db/init.ts dev</code></div>
                  </div>
                </div>
              )}
              {code === "ECONNREFUSED" && (
                <div>
                  <strong>PostgreSQL n'est pas démarré.</strong>
                  <div className="mt-2 space-y-1">
                    <div>• Windows : Services → postgresql-x64-* → Démarrer</div>
                    <div>• Linux : <code className="bg-indigo-100 px-1 rounded">sudo systemctl start postgresql</code></div>
                    <div>• macOS : <code className="bg-indigo-100 px-1 rounded">brew services start postgresql@15</code></div>
                  </div>
                </div>
              )}
              {code === "28P01" && (
                <div>
                  <strong>Mot de passe PostgreSQL incorrect.</strong>
                  <div className="mt-2">
                    <code className="bg-indigo-100 px-2 py-1 rounded block">
                      psql -U postgres -c "ALTER USER postgres WITH PASSWORD 'postgres';"
                    </code>
                  </div>
                </div>
              )}
              {code === "42P01" && (
                <div>
                  <strong>Les tables n'existent pas dans la base.</strong>
                  <div className="mt-2 space-y-1">
                    <div>Le schéma Drizzle n'a pas été appliqué.</div>
                    <div className="mt-2"><strong>Solution rapide :</strong></div>
                    <div>1. Fermez le serveur (Ctrl+C)</div>
                    <div>2. Ouvrez PowerShell dans le dossier du projet</div>
                    <div>3. Exécutez : <code className="bg-indigo-100 px-1 rounded">.\fix-all.ps1</code></div>
                    <div>4. Relancez : <code className="bg-indigo-100 px-1 rounded">start-windows.bat</code></div>
                  </div>
                </div>
              )}
              {code === "42703" && (
                <div>
                  <strong>La structure de la base ne correspond pas au code.</strong>
                  <div className="mt-2">
                    Vous devez réinitialiser la base pour appliquer le nouveau schéma.
                  </div>
                  <div className="mt-2"><strong>Solution :</strong></div>
                  <div>1. Fermez le serveur (Ctrl+C)</div>
                  <div>2. Ouvrez PowerShell dans le dossier du projet</div>
                  <div>3. Exécutez : <code className="bg-indigo-100 px-1 rounded">.\fix-all.ps1</code></div>
                  <div>4. Relancez : <code className="bg-indigo-100 px-1 rounded">start-windows.bat</code></div>
                </div>
              )}
              {(!code || (code !== "3D000" && code !== "ECONNREFUSED" && code !== "28P01" && code !== "42P01" && code !== "42703")) && isDbError && (
                <div>
                  <strong>Erreur de base de données non identifiée.</strong>
                  <div className="mt-2"><strong>Solution recommandée :</strong></div>
                  <div>1. Fermez le serveur (Ctrl+C)</div>
                  <div>2. Ouvrez PowerShell (clic droit → Exécuter avec PowerShell)</div>
                  <div>3. Exécutez : <code className="bg-indigo-100 px-1 rounded">.\fix-all.ps1</code></div>
                  <div>4. Suivez les instructions à l'écran</div>
                  <div>5. Relancez : <code className="bg-indigo-100 px-1 rounded">start-windows.bat</code></div>
                  <div className="mt-3"><strong>Alternative manuelle :</strong></div>
                  <div className="font-mono text-xs bg-indigo-100 p-2 rounded mt-1">
                    $env:PGPASSWORD="postgres"<br/>
                    psql -U postgres -h 127.0.0.1 -c "DROP DATABASE IF EXISTS fables_db;"<br/>
                    psql -U postgres -h 127.0.0.1 -c "CREATE DATABASE fables_db;"<br/>
                    npx drizzle-kit push<br/>
                    npx tsx src/db/seed.ts
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        <div className="flex gap-3">
          <button
            onClick={reset}
            className="flex-1 px-6 py-3 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700"
          >
            🔄 Réessayer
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
