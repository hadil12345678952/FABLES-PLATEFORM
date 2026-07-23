"use client";

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const code = (error as any).code;
  const isDbError =
    code === "3D000" ||
    code === "ECONNREFUSED" ||
    code === "28P01" ||
    code === "42P01" ||
    (error.message &&
      (error.message.includes("database") ||
        error.message.includes("postgres") ||
        error.message.includes("ECONNREFUSED")));

  return (
    <div className="max-w-2xl mx-auto my-8">
      <div className="bg-white rounded-2xl shadow-xl p-8 border border-rose-200">
        <div className="text-5xl mb-4 text-center">
          {isDbError ? "🗄️" : "⚠️"}
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900 mb-2 text-center">
          {isDbError ? "Base de données indisponible" : "Erreur"}
        </h1>
        <div className="bg-slate-50 p-3 rounded-lg mb-4 font-mono text-sm text-slate-700 break-words">
          {error.message}
        </div>
        {isDbError && (
          <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4 mb-4 text-sm text-indigo-800">
            <strong>💡 Solution :</strong> Relancez le script d'installation :{" "}
            <code className="bg-indigo-100 px-1 rounded">start-windows.bat</code> ou{" "}
            <code className="bg-indigo-100 px-1 rounded">./install.sh</code>
          </div>
        )}
        <div className="flex gap-3">
          <button
            onClick={reset}
            className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700"
          >
            🔄 Réessayer
          </button>
          <a
            href="/dashboard"
            className="px-4 py-2 bg-white border-2 border-slate-200 text-slate-700 rounded-xl font-semibold hover:border-slate-300 text-center"
          >
            🏠 Dashboard
          </a>
        </div>
      </div>
    </div>
  );
}
