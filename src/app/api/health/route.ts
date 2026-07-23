import { NextResponse } from "next/server";
import { pool } from "@/db";
import { users, fables, exercises } from "@/db/schema";
import { sql } from "drizzle-orm";
import { db } from "@/db";

export async function GET() {
  const result: {
    status: "ok" | "error";
    database: "connected" | "disconnected";
    error?: string;
    errorCode?: string;
    data?: {
      users: number;
      fables: number;
      exercises: number;
    };
    needsSetup?: boolean;
    ts: number;
  } = {
    status: "ok",
    database: "disconnected",
    ts: Date.now(),
  };

  try {
    // Test de connexion brute
    const client = await pool.connect();
    try {
      await client.query("SELECT 1");
    } finally {
      client.release();
    }

    // Compter les entités
    const [usersCount, fablesCount, exercisesCount] = await Promise.all([
      db.select({ c: sql<number>`count(*)::int` }).from(users),
      db.select({ c: sql<number>`count(*)::int` }).from(fables),
      db.select({ c: sql<number>`count(*)::int` }).from(exercises),
    ]);

    result.database = "connected";
    result.data = {
      users: usersCount[0]?.c ?? 0,
      fables: fablesCount[0]?.c ?? 0,
      exercises: exercisesCount[0]?.c ?? 0,
    };
    result.needsSetup = result.data.users === 0 || result.data.fables === 0;

    return NextResponse.json(result);
  } catch (err: any) {
    result.status = "error";
    result.database = "disconnected";
    result.error = err.message;
    result.errorCode = err.code;
    result.needsSetup = true;

    // Messages d'aide selon l'erreur
    if (err.code === "3D000") {
      result.error = `Base de données inexistante. Lancez le script d'installation (start-windows.bat ou install.sh).`;
    } else if (err.code === "ECONNREFUSED") {
      result.error = `PostgreSQL n'est pas démarré. Lancez le service PostgreSQL puis rechargez la page.`;
    } else if (err.code === "28P01") {
      result.error = `Mot de passe PostgreSQL incorrect. Réinitialisez avec: psql -U postgres -c "ALTER USER postgres WITH PASSWORD 'postgres';"`;
    } else if (err.code === "42P01") {
      result.error = `Tables manquantes. Lancez: npx drizzle-kit push`;
    }

    return NextResponse.json(result, { status: 503 });
  }
}
