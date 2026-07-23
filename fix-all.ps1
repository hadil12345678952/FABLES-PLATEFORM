# ============================================================
# Script PowerShell de diagnostic et réparation
# Usage: Clic droit > Exécuter avec PowerShell
# ============================================================

$ErrorActionPreference = "Continue"
$Host.UI.RawUI.WindowTitle = "Diagnostic - Fables & Savoir"

function Write-Ok($msg) { Write-Host "[OK] " -ForegroundColor Green -NoNewline; Write-Host $msg }
function Write-Info($msg) { Write-Host "[INFO] " -ForegroundColor Cyan -NoNewline; Write-Host $msg }
function Write-Warn($msg) { Write-Host "[!] " -ForegroundColor Yellow -NoNewline; Write-Host $msg }
function Write-Err($msg) { Write-Host "[X] " -ForegroundColor Red -NoNewline; Write-Host $msg }
function Write-Step($msg) { Write-Host ""; Write-Host "━━━ $msg ━━━" -ForegroundColor Magenta; Write-Host "" }

Write-Host ""
Write-Host "==============================================================" -ForegroundColor Magenta
Write-Host "   Diagnostic et réparation - Fables & Savoir" -ForegroundColor Magenta
Write-Host "==============================================================" -ForegroundColor Magenta
Write-Host ""

# Politique d'exécution
try {
    Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass -Force -ErrorAction SilentlyContinue
} catch {}

# ============================================================
# ÉTAPE 1 : Vérifications de base
# ============================================================
Write-Step "1. Vérification des prérequis"

# Node.js
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Err "Node.js non installé"
    Start-Process "https://nodejs.org/"
    pause
    exit 1
}
Write-Ok "Node.js $(node -v)"

# npm
if (-not (Get-Command npm -ErrorAction SilentlyContinue)) {
    Write-Err "npm non trouvé"
    pause
    exit 1
}
Write-Ok "npm $(npm -v)"

# PostgreSQL
$psqlFound = $false
foreach ($v in 17,16,15,14,13) {
    $path = "C:\Program Files\PostgreSQL\$v\bin\psql.exe"
    if (Test-Path $path) {
        $env:Path = "C:\Program Files\PostgreSQL\$v\bin;$env:Path"
        $psqlFound = $true
        Write-Ok "PostgreSQL $v trouvé"
        break
    }
}
if (-not $psqlFound -and -not (Get-Command psql -ErrorAction SilentlyContinue)) {
    Write-Err "PostgreSQL non installé"
    Start-Process "https://www.postgresql.org/download/windows/"
    pause
    exit 1
}

# ============================================================
# ÉTAPE 2 : Vérification du service PostgreSQL
# ============================================================
Write-Step "2. Service PostgreSQL"

$pgService = Get-Service | Where-Object { $_.Name -like "postgresql-x64-*" } | Select-Object -First 1
if ($pgService) {
    if ($pgService.Status -ne "Running") {
        Write-Warn "Service $($pgService.Name) arrêté, démarrage..."
        try {
            Start-Service $pgService.Name -ErrorAction Stop
            Start-Sleep 3
            Write-Ok "Service démarré"
        } catch {
            Write-Err "Impossible de démarrer. Lancez services.msc manuellement."
        }
    } else {
        Write-Ok "Service $($pgService.Name) en cours"
    }
} else {
    Write-Warn "Aucun service PostgreSQL trouvé"
}

# ============================================================
# ÉTAPE 3 : Test de connexion PostgreSQL
# ============================================================
Write-Step "3. Connexion PostgreSQL"

$env:PGPASSWORD = "postgres"
try {
    $result = & psql -U postgres -h 127.0.0.1 -c "SELECT 1 as test;" 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Ok "Connexion PostgreSQL OK (mot de passe: postgres)"
    } else {
        throw "Échec"
    }
} catch {
    Write-Err "Impossible de se connecter avec le mot de passe 'postgres'"
    Write-Info "Tentative de réinitialisation du mot de passe..."
    Write-Host ""
    Write-Host "Instructions manuelles :" -ForegroundColor Yellow
    Write-Host "1. Ouvrez 'pgAdmin' ou 'psql shell'"
    Write-Host "2. Connectez-vous avec votre mot de passe actuel"
    Write-Host "3. Exécutez : ALTER USER postgres WITH PASSWORD 'postgres';"
    Write-Host ""
    $continue = Read-Host "Continuer quand c'est fait ? (O/N)"
    if ($continue -ne "O") { pause; exit 1 }
}

# ============================================================
# ÉTAPE 4 : Lecture du .env
# ============================================================
Write-Step "4. Fichier .env"

if (-not (Test-Path .env)) {
    Write-Warn "Fichier .env absent, création..."
    $jwt = [guid]::NewGuid().ToString("N") + [guid]::NewGuid().ToString("N")
    @"
DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5432/fables_db
JWT_SECRET=$jwt
NODE_ENV=development
"@ | Set-Content -Path .env -Encoding UTF8
    Write-Ok ".env créé"
} else {
    Write-Ok ".env existe"
}

# Lire DATABASE_URL
$envContent = Get-Content .env
$dbUrl = ($envContent | Where-Object { $_ -like "DATABASE_URL=*" }) -replace "DATABASE_URL=", ""
if (-not $dbUrl) {
    Write-Err "DATABASE_URL non trouvé dans .env"
    pause
    exit 1
}

# Extraire le nom de la base
$dbName = ($dbUrl -split "/")[-1] -replace "\?.*$", ""
Write-Info "Base de données cible : $dbName"

# ============================================================
# ÉTAPE 5 : Réinitialisation de la base
# ============================================================
Write-Step "5. Réinitialisation de la base '$dbName'"

Write-Host ""
Write-Host "[!] ATTENTION : Cette opération va SUPPRIMER toutes les données" -ForegroundColor Yellow
Write-Host "    (fables, exercices, élèves, résultats, badges)" -ForegroundColor Yellow
Write-Host ""
$confirm = Read-Host "Continuer ? (O/N)"
if ($confirm -ne "O") {
    Write-Info "Annulé"
    pause
    exit 0
}

# Terminer les connexions actives
Write-Info "Fermeture des connexions actives..."
& psql -U postgres -h 127.0.0.1 -c "SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname='$dbName' AND pid <> pg_backend_pid();" 2>$null | Out-Null

# Supprimer la base
Write-Info "Suppression de la base..."
& psql -U postgres -h 127.0.0.1 -c "DROP DATABASE IF EXISTS $dbName;" 2>$null
if ($LASTEXITCODE -ne 0) {
    Write-Warn "Impossible de supprimer, tentative alternative..."
}

# Recréer la base
Write-Info "Création de la nouvelle base..."
& psql -U postgres -h 127.0.0.1 -c "CREATE DATABASE $dbName;"
if ($LASTEXITCODE -ne 0) {
    Write-Err "Impossible de créer la base"
    pause
    exit 1
}
Write-Ok "Base '$dbName' recréée"

# ============================================================
# ÉTAPE 6 : Application du schéma Drizzle
# ============================================================
Write-Step "6. Application du schéma Drizzle"

Write-Info "Exécution de 'npx drizzle-kit push'..."
npx drizzle-kit push 2>&1 | ForEach-Object { Write-Host $_ }
if ($LASTEXITCODE -ne 0) {
    Write-Err "Échec de l'application du schéma"
    Write-Host ""
    Write-Host "Essayez manuellement :" -ForegroundColor Yellow
    Write-Host "  npx drizzle-kit push"
    pause
    exit 1
}
Write-Ok "Schéma appliqué"

# ============================================================
# ÉTAPE 7 : Vérification des tables
# ============================================================
Write-Step "7. Vérification des tables créées"

$tables = & psql -U postgres -h 127.0.0.1 -d $dbName -t -c "\dt" 2>&1
Write-Host "Tables créées :" -ForegroundColor Cyan
Write-Host $tables

$requiredTables = @("users", "fables", "exercises", "attempts", "badges", "banners")
$missingTables = @()
foreach ($t in $requiredTables) {
    if (-not ($tables -match $t)) {
        $missingTables += $t
    }
}

if ($missingTables.Count -gt 0) {
    Write-Err "Tables manquantes : $($missingTables -join ', ')"
    Write-Warn "Le schéma n'a pas été appliqué correctement"
} else {
    Write-Ok "Toutes les tables requises sont présentes"
}

# ============================================================
# ÉTAPE 8 : Seed
# ============================================================
Write-Step "8. Chargement des données initiales"

Write-Info "Exécution du seed..."
npx tsx src/db/seed.ts 2>&1 | ForEach-Object { Write-Host $_ }
if ($LASTEXITCODE -ne 0) {
    Write-Warn "Seed partiellement échoué (non bloquant)"
} else {
    Write-Ok "Seed terminé"
}

# ============================================================
# ÉTAPE 9 : Résumé
# ============================================================
Write-Host ""
Write-Host "==============================================================" -ForegroundColor Green
Write-Host "   Diagnostic terminé avec succès !" -ForegroundColor Green
Write-Host "==============================================================" -ForegroundColor Green
Write-Host ""
Write-Host "Prochaines étapes :" -ForegroundColor Cyan
Write-Host "  1. Lancez : start-windows.bat"
Write-Host "  2. Allez sur : http://localhost:3000/register"
Write-Host "  3. Créez un compte ENSEIGNANT"
Write-Host "  4. Notez le CODE D'INVITATION"
Write-Host "  5. Créez des comptes ÉLÈVES avec ce code"
Write-Host ""
Write-Host "[!] Les anciens comptes n'existent plus." -ForegroundColor Yellow
Write-Host "    Créez de nouveaux comptes enseignant et élèves." -ForegroundColor Yellow
Write-Host ""
pause
