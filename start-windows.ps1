# ============================================================
# Fables & Savoir - Script PowerShell One-Click
# Windows 10/11 x64
# Usage: Clic droit > Exécuter avec PowerShell
# ============================================================

$ErrorActionPreference = "Continue"
$Host.UI.RawUI.WindowTitle = "Fables & Savoir"

function Write-Ok($msg) { Write-Host "[OK] " -ForegroundColor Green -NoNewline; Write-Host $msg }
function Write-Info($msg) { Write-Host "[INFO] " -ForegroundColor Cyan -NoNewline; Write-Host $msg }
function Write-Warn($msg) { Write-Host "[!] " -ForegroundColor Yellow -NoNewline; Write-Host $msg }
function Write-Err($msg) { Write-Host "[X] " -ForegroundColor Red -NoNewline; Write-Host $msg }

Write-Host ""
Write-Host "==============================================================" -ForegroundColor Magenta
Write-Host "   Fables & Savoir - Démarrage automatique" -ForegroundColor Magenta
Write-Host "   Plateforme éducative pour le primaire tunisien" -ForegroundColor Magenta
Write-Host "==============================================================" -ForegroundColor Magenta
Write-Host ""

# Politique d'exécution (processus courant uniquement, sans admin)
try {
    Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass -Force -ErrorAction SilentlyContinue
} catch {}

# Vérification Node.js
Write-Info "Vérification de Node.js..."
$nodeOk = Get-Command node -ErrorAction SilentlyContinue
if (-not $nodeOk) {
    Write-Err "Node.js n'est pas installé."
    Write-Warn "Téléchargez depuis https://nodejs.org/ (LTS 18+)"
    Start-Process "https://nodejs.org/"
    pause
    exit 1
}
$nodeVer = node -v
Write-Ok "Node.js $nodeVer"

# Vérification PostgreSQL
Write-Host ""
Write-Info "Vérification de PostgreSQL..."
$psqlFound = $false
foreach ($v in 17,16,15,14,13) {
    $path = "C:\Program Files\PostgreSQL\$v\bin\psql.exe"
    if (Test-Path $path) {
        $env:Path = "C:\Program Files\PostgreSQL\$v\bin;$env:Path"
        $psqlFound = $true
        break
    }
}
if (-not $psqlFound -and -not (Get-Command psql -ErrorAction SilentlyContinue)) {
    Write-Err "PostgreSQL n'est pas installé."
    Write-Warn "Téléchargez depuis https://www.postgresql.org/download/windows/"
    Write-Warn "Mot de passe postgres: postgres | Port: 5432"
    Start-Process "https://www.postgresql.org/download/windows/"
    pause
    exit 1
}
$psqlVer = psql --version
Write-Ok "$psqlVer"

# Vérification du service PostgreSQL
Write-Host ""
Write-Info "Vérification du service PostgreSQL..."
$pgService = Get-Service | Where-Object { $_.Name -like "postgresql-x64-*" } | Select-Object -First 1
if ($pgService) {
    if ($pgService.Status -ne "Running") {
        Write-Info "Démarrage du service $($pgService.Name)..."
        try {
            Start-Service $pgService.Name -ErrorAction Stop
            Start-Sleep -Seconds 2
            Write-Ok "Service démarré"
        } catch {
            Write-Warn "Impossible de démarrer automatiquement. Lancez 'services.msc' et démarrez-le manuellement."
        }
    } else {
        Write-Ok "Service $($pgService.Name) en cours d'exécution"
    }
} else {
    Write-Warn "Service PostgreSQL non détecté dans les services Windows."
}

# Création du .env si absent
Write-Host ""
if (-not (Test-Path .env)) {
    Write-Info "Création du fichier .env..."
    $jwt = [guid]::NewGuid().ToString("N") + [guid]::NewGuid().ToString("N")
    @"
# Configuration Fables & Savoir
DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5432/fables_db
JWT_SECRET=$jwt
NODE_ENV=development
"@ | Set-Content -Path .env -Encoding UTF8
    Write-Ok ".env créé (base: fables_db)"
} else {
    Write-Ok ".env existant"
}

# Installation npm si nécessaire
Write-Host ""
if (-not (Test-Path node_modules)) {
    Write-Info "Installation des dépendances npm..."
    npm install
    if ($LASTEXITCODE -ne 0) {
        Write-Err "Erreur npm install"
        pause
        exit 1
    }
    Write-Ok "Dépendances installées"
} else {
    Write-Ok "node_modules présent"
}

# Lancement
Write-Host ""
Write-Info "Initialisation et démarrage..."
Write-Host ""
npx tsx src/db/init.ts dev
if ($LASTEXITCODE -ne 0) {
    Write-Host ""
    Write-Err "Erreur lors du démarrage."
    Write-Warn "Vérifiez que PostgreSQL est démarré et que le mot de passe est 'postgres'."
    Write-Warn "Commande de reset mot de passe :"
    Write-Host "   psql -U postgres -c ""ALTER USER postgres WITH PASSWORD 'postgres';"""
    pause
    exit 1
}
