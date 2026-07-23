@echo off
REM ============================================================
REM Script de réinitialisation de la base de données
REM Usage: Double-cliquez pour exécuter
REM ============================================================

setlocal enabledelayedexpansion
chcp 65001 >nul 2>&1
title Reset DB - Fables ^& Savoir

echo.
echo ==============================================================
echo    Réinitialisation de la base de données
echo ==============================================================
echo.
echo [!] ATTENTION : Cette opération va SUPPRIMER toutes les données
echo [!] (fables, exercices, élèves, résultats, badges, etc.)
echo.
set /p CONFIRM="Êtes-vous sûr de vouloir continuer ? (O/N) : "
if /i not "%CONFIRM%"=="O" (
    echo Annulé.
    pause
    exit /b 0
)

REM Charger .env
if not exist .env (
    echo [!] Fichier .env introuvable. Lancez start-windows.bat d'abord.
    pause
    exit /b 1
)

REM Extraire DATABASE_URL depuis .env
for /f "tokens=1,* delims==" %%a in ('findstr "DATABASE_URL=" .env') do set DB_URL=%%b
if not defined DB_URL (
    echo [!] DATABASE_URL non trouvé dans .env
    pause
    exit /b 1
)

REM Extraire le nom de la base
for /f "tokens=*" %%d in ('powershell -Command "$env:DB_URL='%DB_URL%'; ($env:DB_URL -split '/')[-1]"') do set DB_NAME=%%d
echo.
echo [INFO] Base de données cible : %DB_NAME%

REM Vérifier psql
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
    echo [!] psql introuvable. Installez PostgreSQL.
    pause
    exit /b 1
)

REM Arrêter les connexions actives et supprimer la base
echo.
echo [INFO] Suppression de la base '%DB_NAME%'...
set PGPASSWORD=postgres

REM Tenter de se connecter à postgres (base par défaut) pour supprimer
psql -U postgres -h 127.0.0.1 -c "SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname='%DB_NAME%' AND pid <> pg_backend_pid();" 2>nul
psql -U postgres -h 127.0.0.1 -c "DROP DATABASE IF EXISTS %DB_NAME%;" 2>nul

if !errorLevel! neq 0 (
    echo [!] Impossible de supprimer via psql. Tentative alternative...
)

REM Recréer la base
echo [INFO] Création de la nouvelle base '%DB_NAME%'...
psql -U postgres -h 127.0.0.1 -c "CREATE DATABASE %DB_NAME%;"
if !errorLevel! neq 0 (
    echo [!] Erreur lors de la création. Vérifiez le mot de passe postgres.
    pause
    exit /b 1
)
echo [OK] Base recréée

REM Appliquer le schéma Drizzle
echo.
echo [INFO] Application du schéma de base de données...
call npx drizzle-kit push
if !errorLevel! neq 0 (
    echo [!] Erreur lors de l'application du schéma
    pause
    exit /b 1
)
echo [OK] Schéma appliqué

REM Seed
echo.
echo [INFO] Chargement des badges et bannières...
call npx tsx src/db/seed.ts
if !errorLevel! neq 0 (
    echo [!] Erreur lors du seed
    pause
    exit /b 1
)
echo [OK] Seed terminé

echo.
echo ==============================================================
echo    Réinitialisation terminée avec succès !
echo ==============================================================
echo.
echo   La base est vide, prête à recevoir de nouvelles données.
echo.
echo   Prochaines étapes :
echo   1. Lancez start-windows.bat pour démarrer le serveur
echo   2. Créez un nouveau compte enseignant sur /register
echo   3. Notez le code d'invitation et partagez-le
echo.
echo   [!] Les anciens comptes (admin@fables.tn, prof@fables.tn)
echo       n'existent plus. Créez-en de nouveaux.
echo ==============================================================
echo.
pause

endlocal
