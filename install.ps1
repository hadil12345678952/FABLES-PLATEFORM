# ============================================================
# 📖 Fables & Savoir - Script PowerShell d'installation
# Plateforme éducative pour le primaire tunisien
# ============================================================
# Usage: Clic droit > Exécuter avec PowerShell (en admin)
#   ou : .\install.ps1
# ============================================================

$ErrorActionPreference = "Stop"
$Host.UI.RawUI.WindowTitle = "Fables & Savoir - Installation"

# Configuration
$DB_NAME = "app_db"
$DB_USER = "postgres"
$DB_PASSWORD = "postgres"
$DB_PORT = "5432"

# Fonctions utilitaires
function Write-Info { param($msg) Write-Host "[INFO] " -ForegroundColor Blue -NoNewline; Write-Host $msg }
function Write-Success { param($msg) Write-Host "[✓] " -ForegroundColor Green -NoNewline; Write-Host $msg }
function Write-Warning { param($msg) Write-Host "[!] " -ForegroundColor Yellow -NoNewline; Write-Host $msg }
function Write-Error2 { param($msg) Write-Host "[✗] " -ForegroundColor Red -NoNewline; Write-Host $msg }
function Write-Step { param($msg) Write-Host ""; Write-Host "━━━ $msg ━━━" -ForegroundColor Magenta; Write-Host "" }

Write-Host ""
Write-Host "╔════════════════════════════════════════════════════════════╗" -ForegroundColor Magenta
Write-Host "║                                                            ║" -ForegroundColor Magenta
Write-Host "║   📖 Fables & Savoir - Installation automatisée           ║" -ForegroundColor Magenta
Write-Host "║   Plateforme éducative pour le primaire tunisien          ║" -ForegroundColor Magenta
Write-Host "║                                                            ║" -ForegroundColor Magenta
Write-Host "╚════════════════════════════════════════════════════════════╝" -ForegroundColor Magenta
Write-Host ""

# Vérification des privilèges administrateur
$isAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
if (-not $isAdmin) {
    Write-Warning "Ce script doit être exécuté en tant qu'administrateur."
    Write-Warning "Clic droit sur PowerShell > Exécuter en tant qu'administrateur"
    pause
    exit 1
}

# Vérification de Node.js
Write-Step "Vérification de Node.js"
try {
    $nodeVersion = node -v
    Write-Success "Node.js $nodeVersion détecté"
} catch {
    Write-Error2 "Node.js n'est pas installé."
    Write-Warning "Téléchargez et installez Node.js 18+ depuis :"
    Write-Warning "  https://nodejs.org/"
    Write-Warning "Puis relancez ce script."
    pause
    exit 1
}

# Vérification de PostgreSQL
Write-Step "Vérification de PostgreSQL"
$psqlPaths = @(
    "C:\Program Files\PostgreSQL\16\bin",
    "C:\Program Files\PostgreSQL\15\bin",
    "C:\Program Files\PostgreSQL\14\bin",
    "C:\Program Files\PostgreSQL\13\bin"
)

$psqlExe = $null
foreach ($path in $psqlPaths) {
    if (Test-Path "$path\psql.exe") {
        $psqlExe = "$path\psql.exe"
        break
    }
}

if (-not $psqlExe) {
    if (Get-Command psql -ErrorAction SilentlyContinue) {
        $psqlExe = "psql"
    } else {
        Write-Error2 "PostgreSQL n'est pas installé."
        Write-Warning "Téléchargez et installez PostgreSQL depuis :"
        Write-Warning "  https://www.postgresql.org/download/windows/"
        Write-Warning "Lors de l'installation :"
        Write-Warning "  - Mot de passe utilisateur 'postgres' : postgres"
        Write-Warning "  - Port : 5432"
        pause
        exit 1
    }
}

$psqlVersion = & $psqlExe --version
Write-Success "PostgreSQL détecté : $psqlVersion"

# Ajout au PATH pour la session
$psqlDir = Split-Path $psqlExe
$env:Path = "$psqlDir;$env:Path"

# Démarrage du service PostgreSQL
Write-Step "Démarrage du service PostgreSQL"
$services = Get-Service | Where-Object { $_.Name -like "postgresql*" }
foreach ($svc in $services) {
    if ($svc.Status -ne "Running") {
        Write-Info "Démarrage du service $($svc.Name)..."
        Start-Service $svc.Name -ErrorAction SilentlyContinue
    }
}
Start-Sleep -Seconds 2
Write-Success "Service PostgreSQL démarré"

# Test de connexion
Write-Step "Test de connexion PostgreSQL"
$env:PGPASSWORD = $DB_PASSWORD
try {
    $null = & psql -U $DB_USER -h 127.0.0.1 -p $DB_PORT -c "SELECT 1;" 2>&1
    if ($LASTEXITCODE -ne 0) { throw }
    Write-Success "Connexion PostgreSQL réussie"
} catch {
    Write-Error2 "Impossible de se connecter à PostgreSQL."
    Write-Warning "Vérifiez que :"
    Write-Warning "  - PostgreSQL est démarré"
    Write-Warning "  - Le mot de passe de 'postgres' est '$DB_PASSWORD'"
    Write-Warning "  - Le port $DB_PORT est accessible"
    pause
    exit 1
}

# Création de la base
Write-Step "Création de la base '$DB_NAME'"
$databases = & psql -U $DB_USER -h 127.0.0.1 -p $DB_PORT -lqt 2>&1
if ($databases -match $DB_NAME) {
    Write-Warning "Base '$DB_NAME' existe déjà, réutilisation"
} else {
    & psql -U $DB_USER -h 127.0.0.1 -p $DB_PORT -c "CREATE DATABASE $DB_NAME;" | Out-Null
    Write-Success "Base '$DB_NAME' créée"
}

# Création du .env
Write-Step "Création du fichier .env"
if (Test-Path .env) {
    Write-Warning ".env existe déjà, sauvegarde vers .env.bak"
    Copy-Item .env .env.bak
}

$jwtSecret = [guid]::NewGuid().ToString("N") + [guid]::NewGuid().ToString("N")
$envContent = @"
# Configuration Fables & Savoir
# Généré automatiquement par install.ps1

# Base de données PostgreSQL
DATABASE_URL=postgresql://${DB_USER}:${DB_PASSWORD}@127.0.0.1:${DB_PORT}/${DB_NAME}

# Secret JWT
JWT_SECRET=$jwtSecret

# Environnement
NODE_ENV=development
"@
Set-Content -Path .env -Value $envContent -Encoding UTF8
Write-Success "Fichier .env créé"

# Installation npm
Write-Step "Installation des dépendances npm"
npm install
if ($LASTEXITCODE -ne 0) { throw "Erreur npm install" }
Write-Success "Dépendances npm installées"

# Application du schéma
Write-Step "Application du schéma Drizzle"
npx drizzle-kit push
if ($LASTEXITCODE -ne 0) { throw "Erreur drizzle push" }
Write-Success "Schéma appliqué"

# Seed
Write-Step "Initialisation des données"
$env:DATABASE_URL = "postgresql://${DB_USER}:${DB_PASSWORD}@127.0.0.1:${DB_PORT}/${DB_NAME}"
npx tsx src/db/seed.ts
if ($LASTEXITCODE -ne 0) { throw "Erreur seed" }
Write-Success "Données initiales créées"

# Build
Write-Step "Build de production"
npm run build
if ($LASTEXITCODE -ne 0) { throw "Erreur build" }
Write-Success "Build réussi"

# Démarrage
Write-Host ""
Write-Host "╔════════════════════════════════════════════════════════════╗" -ForegroundColor Green
Write-Host "║                                                            ║" -ForegroundColor Green
Write-Host "║   ✅ Installation terminée avec succès !                  ║" -ForegroundColor Green
Write-Host "║                                                            ║" -ForegroundColor Green
Write-Host "║   🌐 URL : http://localhost:3000                          ║" -ForegroundColor Green
Write-Host "║                                                            ║" -ForegroundColor Green
Write-Host "║   👤 Comptes de démonstration :                           ║" -ForegroundColor Green
Write-Host "║   ├─ Admin     : admin@fables.tn / admin123              ║" -ForegroundColor Green
Write-Host "║   ├─ Enseignant: prof@fables.tn  / prof123               ║" -ForegroundColor Green
Write-Host "║   └─ Élève     : eleve1@fables.tn / eleve123             ║" -ForegroundColor Green
Write-Host "║                                                            ║" -ForegroundColor Green
Write-Host "║   Appuyez sur Ctrl+C pour arrêter le serveur             ║" -ForegroundColor Green
Write-Host "║                                                            ║" -ForegroundColor Green
Write-Host "╚════════════════════════════════════════════════════════════╝" -ForegroundColor Green
Write-Host ""

npm start
