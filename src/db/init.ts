/**
 * Script de démarrage automatique
 * - Crée la base de données si elle n'existe pas
 * - Applique le schéma Drizzle
 * - Seed les données initiales
 * - Lance le serveur
 */
import { spawn, execSync } from "child_process";
import { config } from "dotenv";
import { existsSync, writeFileSync } from "fs";
import { Pool } from "pg";

// Charger les variables d'environnement
config({ path: ".env" });

const log = (msg: string, type: "info" | "ok" | "warn" | "err" = "info") => {
  const colors = { info: "\x1b[34m", ok: "\x1b[32m", warn: "\x1b[33m", err: "\x1b[31m" };
  const reset = "\x1b[0m";
  const icons = { info: "ℹ", ok: "✓", warn: "!", err: "✗" };
  console.log(`${colors[type]}[${icons[type]}]${reset} ${msg}`);
};

const banner = () => {
  console.log("\n\x1b[35m");
  console.log("╔════════════════════════════════════════════════════════════╗");
  console.log("║                                                            ║");
  console.log("║   📖 Fables & Savoir - Démarrage                          ║");
  console.log("║   Plateforme éducative pour le primaire tunisien          ║");
  console.log("║                                                            ║");
  console.log("╚════════════════════════════════════════════════════════════╝");
  console.log("\x1b[0m");
};

// Génère un .env si absent
const ensureEnv = () => {
  if (!existsSync(".env")) {
    log("Création du fichier .env", "info");
    const jwtSecret = Array.from(crypto.getRandomValues(new Uint8Array(32)))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
    const envContent = `# Configuration Fables & Savoir
DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5432/fables_db
JWT_SECRET=${jwtSecret}
NODE_ENV=development
`;
    writeFileSync(".env", envContent);
    log(".env créé", "ok");
    // Recharger
    config({ path: ".env", override: true });
  }
};

// Extrait le nom de la base depuis DATABASE_URL
const getDbInfo = () => {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL manquant dans .env");
  // Format: postgresql://user:pass@host:port/dbname
  const match = url.match(/^(postgresql:\/\/[^/]+)\/([^?]+)(\?.*)?$/);
  if (!match) throw new Error(`DATABASE_URL invalide: ${url}`);
  return {
    baseUrl: match[1], // sans le nom de la DB
    dbName: match[2],
    suffix: match[3] || "",
    fullUrl: url,
  };
};

// Crée la base si elle n'existe pas
const createDatabaseIfNeeded = async () => {
  const { baseUrl, dbName, suffix, fullUrl } = getDbInfo();
  log(`Vérification de la base '${dbName}'...`, "info");

  // Tester la connexion directe
  const testPool = new Pool({ connectionString: fullUrl, connectionTimeoutMillis: 3000 });
  try {
    const client = await testPool.connect();
    client.release();
    await testPool.end();
    log(`Base '${dbName}' accessible`, "ok");
    return;
  } catch (err: any) {
    await testPool.end().catch(() => {});
    if (err.code !== "3D000") {
      // 3D000 = database does not exist
      throw err;
    }
    log(`Base '${dbName}' absente, création...`, "info");
  }

  // Se connecter à 'postgres' (base par défaut) pour créer la nouvelle
  const adminPool = new Pool({
    connectionString: `${baseUrl}/postgres${suffix}`,
    connectionTimeoutMillis: 5000,
  });
  try {
    const client = await adminPool.connect();
    // CREATE DATABASE ne peut pas être dans une transaction
    await client.query(`CREATE DATABASE "${dbName}"`);
    client.release();
    await adminPool.end();
    log(`Base '${dbName}' créée avec succès`, "ok");
  } catch (err: any) {
    await adminPool.end().catch(() => {});
    if (err.code === "42P04") {
      // 42P04 = database already exists (race condition)
      log(`Base '${dbName}' existe déjà`, "ok");
    } else {
      throw err;
    }
  }
};

// Applique le schéma Drizzle
const applySchema = async () => {
  log("Application du schéma de base de données...", "info");
  try {
    execSync("npx drizzle-kit push", { stdio: "inherit" });
    log("Schéma appliqué", "ok");
  } catch (err) {
    log("Erreur lors de l'application du schéma", "err");
    throw err;
  }
};

// Seed si nécessaire
const seedIfNeeded = async () => {
  log("Vérification des données initiales...", "info");
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  try {
    const res = await pool.query("SELECT COUNT(*) FROM users");
    const count = parseInt(res.rows[0].count, 10);
    if (count === 0) {
      log("Aucun utilisateur, lancement du seed...", "info");
      await pool.end();
      execSync("npx tsx src/db/seed.ts", { stdio: "inherit" });
      log("Données initiales créées", "ok");
    } else {
      log(`${count} utilisateurs trouvés, seed ignoré`, "ok");
      await pool.end();
    }
  } catch (err: any) {
    await pool.end().catch(() => {});
    if (err.code === "42P01") {
      // Table inexistante
      log("Tables manquantes, réapplication du schéma...", "warn");
      await applySchema();
      await seedIfNeeded();
    } else {
      throw err;
    }
  }
};

// Lance le serveur
const startServer = (mode: "dev" | "prod") => {
  log(`Démarrage du serveur (${mode})...`, "info");
  console.log("\n\x1b[32m");
  console.log("╔════════════════════════════════════════════════════════════╗");
  console.log("║                                                            ║");
  console.log("║   🌐 URL : http://localhost:3000                          ║");
  console.log("║                                                            ║");
  console.log("║   👤 Comptes de démonstration :                           ║");
  console.log("║   ├─ Admin     : admin@fables.tn / admin123              ║");
  console.log("║   ├─ Enseignant: prof@fables.tn  / prof123               ║");
  console.log("║   └─ Élève     : eleve1@fables.tn / eleve123             ║");
  console.log("║                                                            ║");
  console.log("║   Appuyez sur Ctrl+C pour arrêter                        ║");
  console.log("║                                                            ║");
  console.log("╚════════════════════════════════════════════════════════════╝");
  console.log("\x1b[0m");

  const cmd = mode === "dev" ? "npm" : "npm";
  const args = mode === "dev" ? ["run", "dev"] : ["start"];
  const child = spawn(cmd, args, { stdio: "inherit", shell: true });
  child.on("exit", (code) => process.exit(code || 0));
};

// Point d'entrée
const main = async () => {
  banner();
  const mode = (process.argv[2] || "dev") as "dev" | "prod";

  try {
    ensureEnv();
    await createDatabaseIfNeeded();
    await applySchema();
    await seedIfNeeded();
    startServer(mode);
  } catch (err: any) {
    log(`Erreur fatale : ${err.message}`, "err");
    if (err.code === "ECONNREFUSED") {
      log("PostgreSQL n'est pas démarré. Lancez-le et réessayez.", "err");
      log("Windows : Services > postgresql-x64-*", "info");
      log("Linux   : sudo systemctl start postgresql", "info");
      log("macOS   : brew services start postgresql@15", "info");
    }
    if (err.code === "28P01") {
      log("Mot de passe PostgreSQL incorrect.", "err");
      log("Exécutez : psql -U postgres -c \"ALTER USER postgres WITH PASSWORD 'postgres';\"", "info");
    }
    process.exit(1);
  }
};

main();
