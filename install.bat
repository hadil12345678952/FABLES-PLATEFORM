@echo off
REM ============================================================
REM 📖 Fables & Savoir - Script d'installation Windows
REM Plateforme éducative pour le primaire tunisien
REM ============================================================
REM Usage: Clic droit > Exécuter en tant qu'administrateur
REM   ou : install.bat
REM ============================================================

setlocal enabledelayedexpansion

title Fables ^& Savoir - Installation

echo.
echo ==============================================================
echo   Fables ^& Savoir - Installation automatisee
echo   Plateforme educative pour le primaire tunisien
echo ==============================================================
echo.

REM Configuration
set DB_NAME=app_db
set DB_USER=postgres
set DB_PASSWORD=postgres
set DB_PORT=5432

REM Vérification des privilèges administrateur
net session >nul 2>&1
if %errorLevel% neq 0 (
    echo [!] Ce script doit etre execute en tant qu'administrateur.
    echo [!] Clic droit sur install.bat ^> Executer en tant qu'administrateur
    pause
    exit /b 1
)

REM Vérification de Node.js
echo [INFO] Verification de Node.js...
where node >nul 2>&1
if %errorLevel% neq 0 (
    echo [!] Node.js n'est pas installe.
    echo [!] Telechargez et installez Node.js 18+ depuis :
    echo     https://nodejs.org/
    echo [!] Relancez ensuite ce script.
    pause
    exit /b 1
)

for /f "tokens=1 delims=v" %%a in ('node -v') do set NODE_VER=%%a
echo [OK] Node.js %NODE_VER% detecte

REM Vérification de PostgreSQL
echo.
echo [INFO] Verification de PostgreSQL...
where psql >nul 2>&1
if %errorLevel% neq 0 (
    REM Essayer les chemins courants
    if exist "C:\Program Files\PostgreSQL\16\bin\psql.exe" (
        set "PATH=C:\Program Files\PostgreSQL\16\bin;%PATH%"
    ) else if exist "C:\Program Files\PostgreSQL\15\bin\psql.exe" (
        set "PATH=C:\Program Files\PostgreSQL\15\bin;%PATH%"
    ) else if exist "C:\Program Files\PostgreSQL\14\bin\psql.exe" (
        set "PATH=C:\Program Files\PostgreSQL\14\bin;%PATH%"
    ) else (
        echo [!] PostgreSQL n'est pas installe.
        echo [!] Telechargez et installez PostgreSQL depuis :
        echo     https://www.postgresql.org/download/windows/
        echo [!] Lors de l'installation :
        echo     - Mot de passe utilisateur 'postgres' : postgres
        echo     - Port : 5432
        echo [!] Relancez ensuite ce script.
        pause
        exit /b 1
    )
)

for /f "tokens=*" %%v in ('psql --version') do echo [OK] %%v

REM Démarrage du service PostgreSQL
echo.
echo [INFO] Verification du service PostgreSQL...
sc query postgresql-x64-16 >nul 2>&1
if %errorLevel% equ 0 (
    sc start postgresql-x64-16 >nul 2>&1
) else (
    sc query postgresql-x64-15 >nul 2>&1
    if %errorLevel% equ 0 (
        sc start postgresql-x64-15 >nul 2>&1
    ) else (
        sc query postgresql-x64-14 >nul 2>&1
        if %errorLevel% equ 0 (
            sc start postgresql-x64-14 >nul 2>&1
        )
    )
)

REM Configuration du mot de passe postgres
echo.
echo [INFO] Configuration du mot de passe PostgreSQL...
set PGPASSWORD=%DB_PASSWORD%
psql -U %DB_USER% -h 127.0.0.1 -p %DB_PORT% -c "SELECT 1;" >nul 2>&1
if %errorLevel% neq 0 (
    echo [!] Connexion PostgreSQL echouee.
    echo [!] Verifiez que PostgreSQL est demarre et que le mot de passe est '%DB_PASSWORD%'
    pause
    exit /b 1
)
echo [OK] Connexion PostgreSQL reussie

REM Création de la base de données
echo.
echo [INFO] Creation de la base de donnees '%DB_NAME%'...
psql -U %DB_USER% -h 127.0.0.1 -p %DB_PORT% -lqt ^| findstr /C:"%DB_NAME%" >nul
if %errorLevel% equ 0 (
    echo [!] Base '%DB_NAME%' existe deja, reutilisation
) else (
    psql -U %DB_USER% -h 127.0.0.1 -p %DB_PORT% -c "CREATE DATABASE %DB_NAME%;"
    echo [OK] Base '%DB_NAME%' creee
)

REM Création du fichier .env
echo.
echo [INFO] Creation du fichier .env...

REM Génération d'un JWT secret aléatoire
for /f "delims=" %%a in ('powershell -Command "[guid]::NewGuid().ToString() + [guid]::NewGuid().ToString()"') do set JWT_SECRET=%%a

if exist .env (
    echo [!] .env existe deja, sauvegarde vers .env.bak
    copy .env .env.bak >nul
)

(
echo # Configuration Fables ^& Savoir
echo # Genere automatiquement par install.bat
echo.
echo # Base de donnees PostgreSQL
echo DATABASE_URL=postgresql://%DB_USER%:%DB_PASSWORD%@127.0.0.1:%DB_PORT%/%DB_NAME%
echo.
echo # Secret JWT
echo JWT_SECRET=%JWT_SECRET%
echo.
echo # Environnement
echo NODE_ENV=development
) > .env

echo [OK] Fichier .env cree

REM Installation des dépendances npm
echo.
echo [INFO] Installation des dependances npm...
call npm install
if %errorLevel% neq 0 (
    echo [X] Erreur lors de npm install
    pause
    exit /b 1
)
echo [OK] Dependances npm installees

REM Application du schéma Drizzle
echo.
echo [INFO] Application du schema de base de donnees...
call npx drizzle-kit push
if %errorLevel% neq 0 (
    echo [X] Erreur lors de l'application du schema
    pause
    exit /b 1
)
echo [OK] Schema applique

REM Seed de la base
echo.
echo [INFO] Initialisation des donnees...
set DATABASE_URL=postgresql://%DB_USER%:%DB_PASSWORD%@127.0.0.1:%DB_PORT%/%DB_NAME%
call npx tsx src/db/seed.ts
if %errorLevel% neq 0 (
    echo [X] Erreur lors du seed
    pause
    exit /b 1
)
echo [OK] Donnees initiales creees

REM Build de production
echo.
echo [INFO] Build de l'application...
call npm run build
if %errorLevel% neq 0 (
    echo [X] Erreur lors du build
    pause
    exit /b 1
)
echo [OK] Build reussi

REM Démarrage
echo.
echo ==============================================================
echo   Installation terminee avec succes !
echo ==============================================================
echo.
echo   URL : http://localhost:3000
echo.
echo   Comptes de demonstration :
echo   - Admin      : admin@fables.tn / admin123
echo   - Enseignant : prof@fables.tn  / prof123
echo   - Eleve      : eleve1@fables.tn / eleve123
echo.
echo   Appuyez sur Ctrl+C pour arreter le serveur
echo ==============================================================
echo.

call npm start

endlocal
