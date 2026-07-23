#!/bin/bash
# ============================================================
# 📖 Fables & Savoir - Script d'installation automatisé
# Plateforme éducative pour le primaire tunisien
# ============================================================
# Usage: chmod +x install.sh && ./install.sh
# Compatible: Linux (Ubuntu/Debian, Fedora, Arch) et macOS
# ============================================================

set -e

# Couleurs pour l'affichage
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
NC='\033[0m' # No Color

# Configuration
DB_NAME="app_db"
DB_USER="postgres"
DB_PASSWORD="postgres"
DB_PORT="5432"
NODE_MIN_VERSION="18"

echo -e "${PURPLE}"
echo "╔════════════════════════════════════════════════════════════╗"
echo "║                                                            ║"
echo "║   📖 Fables & Savoir - Installation automatisée           ║"
echo "║   Plateforme éducative pour le primaire tunisien          ║"
echo "║                                                            ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo -e "${NC}"

# Fonction utilitaires
log_info() { echo -e "${BLUE}[INFO]${NC} $1"; }
log_success() { echo -e "${GREEN}[✓]${NC} $1"; }
log_warning() { echo -e "${YELLOW}[!]${NC} $1"; }
log_error() { echo -e "${RED}[✗]${NC} $1"; }
log_step() { echo -e "\n${PURPLE}━━━ $1 ━━━${NC}\n"; }

# Détection du système
detect_os() {
    if [[ "$OSTYPE" == "linux-gnu"* ]]; then
        if [ -f /etc/os-release ]; then
            . /etc/os-release
            OS=$ID
        else
            OS="linux"
        fi
    elif [[ "$OSTYPE" == "darwin"* ]]; then
        OS="macos"
    else
        OS="unknown"
    fi
    log_info "Système détecté : $OS"
}

# Vérification des privilèges (pour les opérations système)
check_sudo() {
    if [ "$EUID" -eq 0 ]; then
        SUDO=""
    else
        if command -v sudo &> /dev/null; then
            SUDO="sudo"
        else
            log_error "Ce script nécessite sudo pour certaines opérations."
            exit 1
        fi
    fi
}

# Installation des dépendances système
install_system_deps() {
    log_step "Installation des dépendances système"

    if [ "$OS" == "ubuntu" ] || [ "$OS" == "debian" ] || [ "$OS" == "linuxmint" ] || [ "$OS" == "pop" ]; then
        log_info "Mise à jour des paquets APT..."
        $SUDO apt-get update -y

        log_info "Installation de curl, git, build-essential..."
        $SUDO apt-get install -y curl git build-essential ca-certificates gnupg lsb-release

    elif [ "$OS" == "fedora" ]; then
        $SUDO dnf install -y curl git gcc gcc-c++ make

    elif [ "$OS" == "arch" ] || [ "$OS" == "manjaro" ]; then
        $SUDO pacman -Sy --noconfirm curl git base-devel

    elif [ "$OS" == "macos" ]; then
        if ! command -v brew &> /dev/null; then
            log_info "Installation de Homebrew..."
            /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
            # Pour Apple Silicon
            if [[ $(uname -m) == "arm64" ]]; then
                eval "$(/opt/homebrew/bin/brew shellenv)"
                echo 'eval "$(/opt/homebrew/bin/brew shellenv)"' >> ~/.zprofile
            fi
        fi
        brew install curl git
    fi

    log_success "Dépendances système installées"
}

# Installation de Node.js
install_nodejs() {
    log_step "Vérification de Node.js"

    if command -v node &> /dev/null; then
        NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
        if [ "$NODE_VERSION" -ge "$NODE_MIN_VERSION" ]; then
            log_success "Node.js $(node -v) déjà installé"
            return
        else
            log_warning "Node.js $(node -v) trop ancien, mise à jour nécessaire"
        fi
    fi

    log_info "Installation de Node.js $NODE_MIN_VERSION LTS..."

    if [ "$OS" == "macos" ]; then
        brew install node@20
        brew link --overwrite node@20 || true
    else
        # Utiliser NodeSource pour Linux
        curl -fsSL https://deb.nodesource.com/setup_20.x 2>/dev/null | $SUDO -E bash - 2>/dev/null || \
        curl -fsSL https://rpm.nodesource.com/setup_20.x 2>/dev/null | $SUDO bash - 2>/dev/null || true
        if command -v apt-get &> /dev/null; then
            $SUDO apt-get install -y nodejs
        elif command -v dnf &> /dev/null; then
            $SUDO dnf install -y nodejs
        elif command -v pacman &> /dev/null; then
            $SUDO pacman -Sy --noconfirm nodejs npm
        fi
    fi

    if command -v node &> /dev/null; then
        log_success "Node.js $(node -v) installé"
        log_success "npm $(npm -v) installé"
    else
        log_error "Échec de l'installation de Node.js"
        exit 1
    fi
}

# Installation de PostgreSQL
install_postgresql() {
    log_step "Vérification de PostgreSQL"

    if command -v psql &> /dev/null; then
        log_success "PostgreSQL déjà installé : $(psql --version)"
        return
    fi

    log_info "Installation de PostgreSQL..."

    if [ "$OS" == "macos" ]; then
        brew install postgresql@15
        brew services start postgresql@15 || brew services start postgresql
    elif [ "$OS" == "ubuntu" ] || [ "$OS" == "debian" ] || [ "$OS" == "linuxmint" ] || [ "$OS" == "pop" ]; then
        $SUDO apt-get install -y postgresql postgresql-contrib
        $SUDO systemctl enable postgresql
        $SUDO systemctl start postgresql
    elif [ "$OS" == "fedora" ]; then
        $SUDO dnf install -y postgresql-server postgresql
        $SUDO postgresql-setup --initdb --unit postgresql 2>/dev/null || true
        $SUDO systemctl enable postgresql
        $SUDO systemctl start postgresql
    elif [ "$OS" == "arch" ] || [ "$OS" == "manjaro" ]; then
        $SUDO pacman -Sy --noconfirm postgresql
        $SUDO -u postgres initdb -D /var/lib/postgres/data 2>/dev/null || true
        $SUDO systemctl enable postgresql
        $SUDO systemctl start postgresql
    fi

    log_success "PostgreSQL installé"
}

# Démarrage du service PostgreSQL
start_postgresql() {
    log_step "Démarrage de PostgreSQL"

    if [ "$OS" == "macos" ]; then
        brew services start postgresql@15 2>/dev/null || brew services start postgresql 2>/dev/null || true
    else
        if command -v systemctl &> /dev/null; then
            $SUDO systemctl start postgresql 2>/dev/null || $SUDO systemctl start postgresql.service 2>/dev/null || true
        elif command -v service &> /dev/null; then
            $SUDO service postgresql start 2>/dev/null || true
        fi
    fi

    # Attendre que PostgreSQL démarre
    sleep 2
    for i in {1..10}; do
        if $SUDO -u postgres psql -c "SELECT 1" >/dev/null 2>&1; then
            log_success "PostgreSQL démarré"
            return
        fi
        sleep 1
    done

    log_warning "PostgreSQL n'a pas démarré via service, tentative en mode direct..."
    if [ "$OS" == "macos" ]; then
        # Sur macOS avec Homebrew, l'utilisateur courant est postgres
        if pg_isready -q; then
            log_success "PostgreSQL est prêt"
        fi
    fi
}

# Configuration de l'utilisateur postgres avec mot de passe
configure_postgres_user() {
    log_step "Configuration de l'utilisateur PostgreSQL"

    log_info "Configuration du mot de passe pour l'utilisateur 'postgres'..."

    # Tentative via peer auth (Linux)
    if [ "$OS" != "macos" ]; then
        $SUDO -u postgres psql -c "ALTER USER postgres WITH PASSWORD '$DB_PASSWORD';" 2>/dev/null && {
            log_success "Mot de passe défini pour 'postgres'"
            return
        }
    fi

    # Tentative via trust (macOS / dev)
    psql -U postgres -c "ALTER USER postgres WITH PASSWORD '$DB_PASSWORD';" 2>/dev/null && {
        log_success "Mot de passe défini pour 'postgres'"
        return
    }

    # Tentative sans authentification
    $SUDO -u postgres psql -c "ALTER USER postgres PASSWORD '$DB_PASSWORD';" 2>/dev/null && {
        log_success "Mot de passe défini pour 'postgres'"
        return
    }

    # Fallback: modifier pg_hba.conf pour autoriser md5
    log_warning "Tentative de modification de pg_hba.conf..."

    PG_HBA=""
    for path in \
        "/etc/postgresql/15/main/pg_hba.conf" \
        "/etc/postgresql/14/main/pg_hba.conf" \
        "/etc/postgresql/16/main/pg_hba.conf" \
        "/var/lib/pgsql/data/pg_hba.conf" \
        "/var/lib/postgres/data/pg_hba.conf" \
        "/opt/homebrew/var/postgresql@15/pg_hba.conf" \
        "/opt/homebrew/var/postgres/pg_hba.conf" \
        "/usr/local/var/postgres/pg_hba.conf"; do
        if [ -f "$path" ]; then
            PG_HBA="$path"
            break
        fi
    done

    if [ -n "$PG_HBA" ]; then
        log_info "pg_hba.conf trouvé : $PG_HBA"
        $SUDO sed -i.bak 's/local\s\+all\s\+all\s\+peer/local all all trust/g' "$PG_HBA"
        $SUDO sed -i 's/host\s\+all\s\+all\s\+127.0.0.1\/32\s\+scram-sha-256/host all all 127.0.0.1\/32 md5/g' "$PG_HBA"
        $SUDO sed -i 's/host\s\+all\s\+all\s\+127.0.0.1\/32\s\+ident/host all all 127.0.0.1\/32 md5/g' "$PG_HBA"

        # Redémarrer PostgreSQL
        if [ "$OS" == "macos" ]; then
            brew services restart postgresql@15 2>/dev/null || brew services restart postgresql 2>/dev/null || true
        else
            $SUDO systemctl restart postgresql 2>/dev/null || true
        fi
        sleep 3

        psql -U postgres -c "ALTER USER postgres WITH PASSWORD '$DB_PASSWORD';" 2>/dev/null && {
            log_success "Mot de passe défini pour 'postgres'"
            return
        }
    fi

    log_warning "Impossible de configurer automatiquement le mot de passe."
    log_warning "Veuillez exécuter manuellement :"
    log_warning "  psql -U postgres -c \"ALTER USER postgres WITH PASSWORD 'postgres';\""
}

# Création de la base de données
create_database() {
    log_step "Création de la base de données '$DB_NAME'"

    # Vérifier si la base existe déjà
    if PGPASSWORD=$DB_PASSWORD psql -h 127.0.0.1 -U postgres -lqt 2>/dev/null | cut -d \| -f 1 | grep -qw "$DB_NAME"; then
        log_warning "La base '$DB_NAME' existe déjà, elle sera réutilisée"
        return
    fi

    # Créer la base avec psql (peer auth ou password)
    $SUDO -u postgres psql -c "CREATE DATABASE $DB_NAME;" 2>/dev/null || \
    psql -U postgres -c "CREATE DATABASE $DB_NAME;" 2>/dev/null || \
    PGPASSWORD=$DB_PASSWORD psql -h 127.0.0.1 -U postgres -c "CREATE DATABASE $DB_NAME;" 2>/dev/null

    log_success "Base de données '$DB_NAME' créée"
}

# Création du fichier .env
create_env_file() {
    log_step "Configuration du fichier .env"

    if [ -f .env ]; then
        log_warning ".env existe déjà, sauvegarde vers .env.bak"
        cp .env .env.bak
    fi

    JWT_SECRET=$(openssl rand -hex 32 2>/dev/null || head -c 64 /dev/urandom | od -An -tx1 | tr -d ' \n')

    cat > .env <<EOF
# Configuration Fables & Savoir
# Généré automatiquement par install.sh

# Base de données PostgreSQL
DATABASE_URL=postgresql://${DB_USER}:${DB_PASSWORD}@127.0.0.1:${DB_PORT}/${DB_NAME}

# Secret JWT (généré aléatoirement)
JWT_SECRET=${JWT_SECRET}

# Environnement
NODE_ENV=development
EOF

    log_success "Fichier .env créé"
    log_info "DATABASE_URL = postgresql://$DB_USER:$DB_PASSWORD@127.0.0.1:$DB_PORT/$DB_NAME"
}

# Installation des dépendances Node.js
install_npm_deps() {
    log_step "Installation des dépendances npm"

    if [ ! -f package.json ]; then
        log_error "package.json introuvable. Exécutez ce script depuis la racine du projet."
        exit 1
    fi

    npm install
    log_success "Dépendances npm installées"
}

# Application du schéma Drizzle
apply_schema() {
    log_step "Application du schéma de base de données"

    npx drizzle-kit push
    log_success "Schéma appliqué"
}

# Seed de la base
seed_database() {
    log_step "Initialisation des données (fables, utilisateurs, badges)"

    DATABASE_URL="postgresql://${DB_USER}:${DB_PASSWORD}@127.0.0.1:${DB_PORT}/${DB_NAME}" \
        npx tsx src/db/seed.ts

    log_success "Données initiales créées"
}

# Build de production
build_app() {
    log_step "Build de l'application (production)"

    npm run build
    log_success "Build réussi"
}

# Démarrage du serveur
start_server() {
    log_step "Démarrage du serveur"

    echo -e "${GREEN}"
    echo "╔════════════════════════════════════════════════════════════╗"
    echo "║                                                            ║"
    echo "║   ✅ Installation terminée avec succès !                  ║"
    echo "║                                                            ║"
    echo "║   🌐 URL : http://localhost:3000                          ║"
    echo "║                                                            ║"
    echo "║   👤 Comptes de démonstration :                           ║"
    echo "║   ├─ Admin     : admin@fables.tn / admin123              ║"
    echo "║   ├─ Enseignant: prof@fables.tn  / prof123               ║"
    echo "║   └─ Élève     : eleve1@fables.tn / eleve123             ║"
    echo "║                                                            ║"
    echo "║   Appuyez sur Ctrl+C pour arrêter le serveur             ║"
    echo "║                                                            ║"
    echo "╚════════════════════════════════════════════════════════════╝"
    echo -e "${NC}"

    npm start
}

# ============================================================
# Exécution du script
# ============================================================
detect_os
check_sudo
install_system_deps
install_nodejs
install_postgresql
start_postgresql
configure_postgres_user
create_database
create_env_file
install_npm_deps
apply_schema
seed_database
build_app
start_server
