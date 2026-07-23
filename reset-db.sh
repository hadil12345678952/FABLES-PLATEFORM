#!/bin/bash
# ============================================================
# Script de réinitialisation de la base de données
# Usage: ./reset-db.sh
# ============================================================

set -e

echo ""
echo "=============================================================="
echo "   Réinitialisation de la base de données"
echo "=============================================================="
echo ""
echo "[!] ATTENTION : Cette opération va SUPPRIMER toutes les données"
echo "[!] (fables, exercices, élèves, résultats, badges, etc.)"
echo ""
read -p "Êtes-vous sûr de vouloir continuer ? (O/N) : " CONFIRM
if [[ ! "$CONFIRM" =~ ^[Oo]$ ]]; then
    echo "Annulé."
    exit 0
fi

# Charger .env
if [ ! -f .env ]; then
    echo "[!] Fichier .env introuvable. Lancez install.sh d'abord."
    exit 1
fi

source .env
DB_NAME=$(echo "$DATABASE_URL" | sed -E 's|.*\/([^?]+)(\?.*)?$|\1|')
echo ""
echo "[INFO] Base de données cible : $DB_NAME"

# Supprimer les connexions et la base
echo ""
echo "[INFO] Suppression de la base '$DB_NAME'..."
PGPASSWORD=postgres psql -U postgres -h 127.0.0.1 -c "SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname='$DB_NAME' AND pid <> pg_backend_pid();" 2>/dev/null || true
PGPASSWORD=postgres psql -U postgres -h 127.0.0.1 -c "DROP DATABASE IF EXISTS $DB_NAME;" 2>/dev/null || \
sudo -u postgres psql -c "DROP DATABASE IF EXISTS $DB_NAME;" 2>/dev/null || true

# Recréer la base
echo "[INFO] Création de la nouvelle base '$DB_NAME'..."
PGPASSWORD=postgres psql -U postgres -h 127.0.0.1 -c "CREATE DATABASE $DB_NAME;" 2>/dev/null || \
sudo -u postgres psql -c "CREATE DATABASE $DB_NAME;" 2>/dev/null

echo "[OK] Base recréée"

# Appliquer le schéma
echo ""
echo "[INFO] Application du schéma de base de données..."
npx drizzle-kit push
echo "[OK] Schéma appliqué"

# Seed
echo ""
echo "[INFO] Chargement des badges et bannières..."
npx tsx src/db/seed.ts
echo "[OK] Seed terminé"

echo ""
echo "=============================================================="
echo "   Réinitialisation terminée avec succès !"
echo "=============================================================="
echo ""
echo "   La base est vide, prête à recevoir de nouvelles données."
echo ""
echo "   Prochaines étapes :"
echo "   1. Lancez install.sh pour démarrer le serveur"
echo "   2. Créez un nouveau compte enseignant sur /register"
echo "   3. Notez le code d'invitation et partagez-le"
echo ""
echo "   [!] Les anciens comptes (admin@fables.tn, prof@fables.tn)"
echo "       n'existent plus. Créez-en de nouveaux."
echo "=============================================================="
echo ""
