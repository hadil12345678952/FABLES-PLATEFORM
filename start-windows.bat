@echo off
REM ============================================================
REM Fables & Savoir - Script de démarrage Windows (One-Click)
REM Compatible Windows 10/11 x64
REM Usage: Double-cliquez pour lancer
REM ============================================================

setlocal enabledelayedexpansion
chcp 65001 >nul 2>&1
title Fables ^& Savoir - Demarrage

echo.
echo ==============================================================
echo    Fables ^& Savoir - Demarrage automatique
echo    Plateforme educative pour le primaire tunisien
echo ==============================================================
echo.

REM Vérification Node.js
echo [INFO] Verification de Node.js...
where node >nul 2>&1
if %errorLevel% neq 0 (
    echo [!] Node.js n'est pas installe.
    echo [!] Telechargez depuis https://nodejs.org/ ^(LTS 18+^)
    echo [!] Installez-le puis relancez ce script.
    pause
    exit /b 1
)
for /f "tokens=*" %%v in ('node -v') do echo [OK] Node.js %%v

REM Vérification npm
where npm >nul 2>&1
if %errorLevel% neq 0 (
    echo [!] npm introuvable. Reinstallez Node.js.
    pause
    exit /b 1
)

REM Vérification PostgreSQL
echo.
echo [INFO] Verification de PostgreSQL...
set PSQL_FOUND=0
for %%V in (17 16 15 14 13) do (
    if exist "C:\Program Files\PostgreSQL\%%V\bin\psql.exe" (
        set "PATH=C:\Program Files\PostgreSQL\%%V\bin;%PATH%"
        set PSQL_FOUND=1
    )
)
if %PSQL_FOUND%==0 (
    where psql >nul 2>&1
    if !errorLevel! equ 0 set PSQL_FOUND=1
)
if %PSQL_FOUND%==0 (
    echo [!] PostgreSQL n'est pas installe.
    echo [!] Telechargez depuis https://www.postgresql.org/download/windows/
    echo [!]
    echo [!] IMPORTANT lors de l'installation :
    echo [!]   - Mot de passe postgres : postgres
    echo [!]   - Port : 5432
    echo [!]
    echo [!] Ouverte du navigateur...
    start https://www.postgresql.org/download/windows/
    pause
    exit /b 1
)
for /f "tokens=*" %%v in ('psql --version') do echo [OK] %%v

REM Vérification que PostgreSQL est démarré
echo.
echo [INFO] Verification du service PostgreSQL...
set PG_RUNNING=0
for %%V in (17 16 15 14 13) do (
    sc query postgresql-x64-%%V >nul 2>&1
    if !errorLevel! equ 0 (
        sc query postgresql-x64-%%V ^| findstr "RUNNING" >nul
        if !errorLevel! equ 0 (
            set PG_RUNNING=1
        ) else (
            echo [INFO] Demarrage du service postgresql-x64-%%V...
            net start postgresql-x64-%%V >nul 2>&1
            if !errorLevel! equ 0 set PG_RUNNING=1
        )
    )
)
if %PG_RUNNING%==0 (
    echo [!] Service PostgreSQL non trouve. Essayez de demarrer manuellement.
    echo [!] Services Windows ^> postgresql-x64-* ^> Demarrer
)

REM Génération du .env si absent
echo.
if not exist .env (
    echo [INFO] Generation du fichier .env...
    for /f "delims=" %%a in ('powershell -Command "[guid]::NewGuid().ToString('N') + [guid]::NewGuid().ToString('N')"') do set JWT_SECRET=%%a
    (
        echo # Configuration Fables ^& Savoir
        echo DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5432/fables_db
        echo JWT_SECRET=!JWT_SECRET!
        echo NODE_ENV=development
    ) > .env
    echo [OK] .env cree
) else (
    echo [OK] .env existant
)

REM Installation des dépendances si node_modules absent
echo.
if not exist node_modules (
    echo [INFO] Installation des dependances npm...
    call npm install
    if !errorLevel! neq 0 (
        echo [!] Erreur npm install
        pause
        exit /b 1
    )
    echo [OK] Dependances installees
) else (
    echo [OK] node_modules present
)

REM Lancement via le script d'initialisation Node
echo.
echo [INFO] Initialisation de la base et demarrage...
echo.
call npx tsx src/db/init.ts dev
if %errorLevel% neq 0 (
    echo.
    echo [!] Erreur lors du demarrage. Verifiez :
    echo [!]   - PostgreSQL est demarre
    echo [!]   - Le mot de passe postgres est 'postgres'
    echo [!]   - Le port 5432 est accessible
    echo.
    echo [!] Commande pour reinitialiser le mot de passe :
    echo [!]   psql -U postgres -c "ALTER USER postgres WITH PASSWORD 'postgres';"
    pause
    exit /b 1
)

endlocal
