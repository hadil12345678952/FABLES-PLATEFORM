import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { requireSession } from "@/lib/auth";
import { NextResponse } from "next/server";

// Wrapper pour les API routes qui attrape les erreurs DB proprement
export async function withDb<T>(
  handler: () => Promise<Response>
): Promise<Response> {
  try {
    return await handler();
  } catch (err: any) {
    // Si c'est déjà une Response (depuis requireSession), la laisser passer
    if (err instanceof Response) return err;

    const code = err.code;
    let hint = "Vérifiez votre installation.";
    let message = err.message || "Erreur serveur";
    let details = "";

    if (code === "3D000") {
      message = "Base de données inexistante";
      hint = "Lancez le script d'installation (start-windows.bat ou install.sh) pour créer la base.";
    } else if (code === "ECONNREFUSED") {
      message = "PostgreSQL n'est pas démarré";
      hint = "Démarrez le service PostgreSQL puis rechargez la page.";
    } else if (code === "28P01") {
      message = "Authentification PostgreSQL échouée";
      hint = 'Exécutez : psql -U postgres -c "ALTER USER postgres WITH PASSWORD \'postgres\';"';
    } else if (code === "42P01") {
      message = "Tables manquantes";
      hint = "Exécutez : npx drizzle-kit push";
      details = "La table 'users' n'existe pas. Le schéma Drizzle n'a pas été appliqué.";
    } else if (code === "42703") {
      message = "Colonne manquante dans la base";
      hint = "Exécutez : reset-db.bat (Windows) ou ./reset-db.sh (Linux/Mac)";
      details = "La structure de la base ne correspond pas au code. Réinitialisation nécessaire.";
    }

    console.error("[API Error]", {
      message,
      code,
      hint,
      details,
      fullError: err.message,
      stack: err.stack?.split("\n").slice(0, 3).join("\n"),
    });

    return NextResponse.json(
      {
        error: message,
        code,
        hint,
        details: details || err.message,
        solution: `Code PostgreSQL: ${code || "inconnu"}. ${hint}`,
      },
      { status: code === "ECONNREFUSED" || code === "3D000" ? 503 : 500 }
    );
  }
}

// Ré-export pour compatibilité
export { requireSession };
export { db };
export { users };
export { eq };
