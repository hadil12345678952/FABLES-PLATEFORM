# 🚀 Guide d'Installation — Fables & Savoir

## 📋 Prérequis

### Système d'exploitation supporté
- ✅ **Windows** 10/11 (64-bit)
- ✅ **macOS** (Intel et Apple Silicon)
- ✅ **Linux** (Ubuntu 20.04+, Debian 11+, Fedora 35+, Arch, Manjaro)

### Logiciels qui seront installés automatiquement
- **Node.js** 18+ (runtime JavaScript)
- **PostgreSQL** 15+ (base de données)
- **Git** (optionnel)

### Connexion Internet
- Nécessaire pour le téléchargement initial des dépendances

## ⚡ Installation Rapide (Recommandée)

### 🪟 Windows

#### Option 1 : Script Batch (simple)
1. Téléchargez/clonez le projet
2. **Clic droit** sur `install.bat`
3. **Exécuter en tant qu'administrateur**
4. Attendez la fin de l'installation (5-10 minutes)

#### Option 2 : PowerShell (plus robuste)
1. Ouvrez **PowerShell en tant qu'administrateur**
2. Naviguez vers le dossier du projet
3. Exécutez :
   ```powershell
   Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
   .\install.ps1
   ```

### 🍎 macOS / 🐧 Linux

1. Ouvrez un terminal
2. Naviguez vers le dossier du projet
3. Exécutez :
   ```bash
   chmod +x install.sh
   ./install.sh
   ```

Le script va :
- ✅ Détecter votre système d'exploitation
- ✅ Installer Node.js si nécessaire
- ✅ Installer PostgreSQL si nécessaire
- ✅ Configurer le mot de passe PostgreSQL ("postgres")
- ✅ Créer la base de données "app_db"
- ✅ Installer les dépendances npm
- ✅ Appliquer le schéma de base de données
- ✅ Charger les fables, exercices et utilisateurs de démo
- ✅ Compiler l'application
- ✅ Démarrer le serveur sur http://localhost:3000

## 🔧 Installation Manuelle (si les scripts échouent)

### 1. Installer Node.js

**Windows/macOS** : Téléchargez depuis https://nodejs.org/ (version LTS 18+)

**Linux Ubuntu/Debian** :
```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs
```

**Vérifier** :
```bash
node -v   # doit afficher v18.x ou supérieur
npm -v    # doit afficher 9.x ou supérieur
```

### 2. Installer PostgreSQL

**Windows** : https://www.postgresql.org/download/windows/
- Lors de l'installation, définissez le mot de passe postgres comme : **`postgres`**
- Port : **5432**

**macOS** :
```bash
brew install postgresql@15
brew services start postgresql@15
```

**Linux Ubuntu/Debian** :
```bash
sudo apt-get install -y postgresql postgresql-contrib
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

### 3. Configurer le mot de passe PostgreSQL

```bash
# Linux (avec sudo)
sudo -u postgres psql -c "ALTER USER postgres WITH PASSWORD 'postgres';"

# macOS
psql -U postgres -c "ALTER USER postgres WITH PASSWORD 'postgres';"
```

### 4. Créer la base de données

```bash
psql -U postgres -h 127.0.0.1 -c "CREATE DATABASE app_db;"
```

### 5. Configurer le projet

```bash
# Depuis la racine du projet
npm install
```

### 6. Créer le fichier .env

Créez un fichier `.env` à la racine :
```env
DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5432/app_db
JWT_SECRET=votre-secret-aleatoire-ici
NODE_ENV=development
```

Générer un secret aléatoire :
```bash
# Linux/macOS
openssl rand -hex 32

# Windows PowerShell
[guid]::NewGuid().ToString("N") + [guid]::NewGuid().ToString("N")
```

### 7. Appliquer le schéma

```bash
npx drizzle-kit push
```

### 8. Charger les données initiales

```bash
npx tsx src/db/seed.ts
```

### 9. Compiler et démarrer

```bash
npm run build
npm start
```

## 🌐 Accès à la Plateforme

Une fois l'installation terminée :

**URL** : http://localhost:3000

### Comptes de démonstration

| Rôle | Email | Mot de passe | Description |
|------|-------|--------------|-------------|
| **Admin** | `admin@fables.tn` | `admin123` | Gestion globale |
| **Enseignant** | `prof@fables.tn` | `prof123` | Créer fables + suivre élèves |
| **Élève 3ème** | `eleve1@fables.tn` | `eleve123` | Niveau 4ème année |
| **Élève 4ème** | `eleve2@fables.tn` | `eleve123` | Niveau 4ème année |
| **Élève 5ème** | `eleve3@fables.tn` | `eleve123` | Niveau 4ème année |
| **Élève 6ème** | `eleve4@fables.tn` | `eleve123` | Niveau 4ème année |

## 🛠️ Commandes Utiles

```bash
# Mode développement (rechargement auto)
npm run dev

# Mode production
npm run build
npm start

# Réinitialiser la base de données
npx drizzle-kit push
npx tsx src/db/seed.ts

# Vérifier TypeScript
npm run typecheck
```

## 📦 Assets Inclus

La plateforme inclut tous les visuels nécessaires :

### Images des fables (générées par IA)
- `/public/images/fables/corbeau-renard.jpg` — Le Corbeau et le Renard
- `/public/images/fables/cigale-fourmi.jpg` — La Cigale et la Fourmi
- `/public/images/fables/lievre-tortue.jpg` — Le Lièvre et la Tortue
- `/public/images/fables/loup-agneau.jpg` — Le Loup et l'Agneau
- `/public/images/fables/renard-cigogne.jpg` — Le Renard et la Cigogne
- `/public/images/fables/default.svg` — Illustration par défaut

### Mascottes (PNG + SVG)
- 🦊 Renard (`fox.png`)
- 🦁 Lion (`lion.png`)
- 🦉 Hibou (`owl.png`)
- 🐰 Lapin (`rabbit.svg`)
- 🐻 Ours (`bear.svg`)
- 🐱 Chat (`cat.svg`)
- 🐶 Chien (`dog.svg`)
- 🐦 Oiseau (`bird.svg`)
- 🐼 Panda (`panda.svg`)
- 🐯 Tigre (`tiger.svg`)
- 👩‍🏫 Enseignant (`teacher.svg`)

### Logo et arrière-plans
- `/public/images/logo.png` — Logo de la plateforme
- `/public/images/hero-bg.jpg` — Arrière-plan de la page d'accueil

## 🐛 Dépannage

### Erreur "DATABASE_URL is required"
**Solution** : Le fichier `.env` n'existe pas ou n'est pas lu. Vérifiez qu'il est bien à la racine du projet.

### Erreur "password authentication failed"
**Solution** : Le mot de passe PostgreSQL n'est pas "postgres".
```bash
sudo -u postgres psql -c "ALTER USER postgres WITH PASSWORD 'postgres';"
```

### Erreur "database app_db does not exist"
**Solution** :
```bash
psql -U postgres -h 127.0.0.1 -c "CREATE DATABASE app_db;"
```

### Erreur "EADDRINUSE" (port 3000 utilisé)
**Solution** : Un autre processus utilise le port 3000.
```bash
# Linux/macOS
lsof -ti:3000 | xargs kill -9

# Windows (PowerShell)
Get-NetTCPConnection -LocalPort 3000 | ForEach-Object { Stop-Process -Id $_.OwningProcess }
```

### PostgreSQL ne démarre pas (Linux)
```bash
sudo systemctl status postgresql
sudo systemctl restart postgresql
sudo journalctl -u postgresql -n 50
```

### macOS : "postgres command not found"
Ajoutez PostgreSQL au PATH :
```bash
echo 'export PATH="/opt/homebrew/opt/postgresql@15/bin:$PATH"' >> ~/.zshrc
source ~/.zshrc
```

### Windows : "psql not found"
PostgreSQL n'est pas dans le PATH. Ajoutez manuellement :
```
C:\Program Files\PostgreSQL\16\bin
```
aux variables d'environnement système.

## 📞 Support

Si vous rencontrez un problème :

1. **Consultez les logs** :
   - Linux/macOS : `npm run dev` affiche les erreurs en temps réel
   - PostgreSQL : `sudo journalctl -u postgresql` (Linux) ou `brew services log postgresql` (macOS)

2. **Vérifiez les ports** :
   - PostgreSQL : 5432
   - Application : 3000

3. **Réinitialisation complète** :
   ```bash
   rm -rf node_modules package-lock.json .next
   npm install
   npx drizzle-kit push
   npx tsx src/db/seed.ts
   npm run build
   npm start
   ```

## 🎓 Utilisation en Classe

### Mode Enseignant
1. Connectez-vous avec `prof@fables.tn`
2. Allez dans "Mes fables" → "+ Nouvelle fable"
3. Collez le texte d'une fable
4. Le système génère automatiquement 15-25 exercices

### Mode Élève
1. Connectez-vous avec un compte élève
2. Choisissez votre niveau
3. Lisez une fable (écoute audio disponible)
4. Faites les exercices interactifs
5. Gagnez des XP et des badges

### Mode Administrateur
1. Connectez-vous avec `admin@fables.tn`
2. Gérez les utilisateurs
3. Consultez les statistiques globales

## 📄 Licence

MIT License - Libre d'utilisation pour les établissements éducatifs.

---

**Fables & Savoir** — Apprendre le français en s'amusant 📚✨
