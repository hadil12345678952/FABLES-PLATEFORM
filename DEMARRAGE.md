# 🚀 DÉMARRAGE EN UN CLIC (Windows 11 x64)

## ✅ Prérequis à installer UNE SEULE FOIS

### 1️⃣ Installer Node.js 18+
👉 Téléchargez depuis : **https://nodejs.org/** (version LTS)
- Installez avec les options par défaut

### 2️⃣ Installer PostgreSQL 16
👉 Téléchargez depuis : **https://www.postgresql.org/download/windows/**
- **IMPORTANT pendant l'installation :**
  - Mot de passe de l'utilisateur `postgres` : **`postgres`** ⚠️
  - Port : **`5432`** (par défaut)
  - Laissez les autres options par défaut

---

## 🎯 LANCEMENT EN UN CLIC

### Étape 1 : Ouvrir le dossier du projet
Ouvrez l'explorateur de fichiers dans le dossier `fablio v2`

### Étape 2 : Double-cliquer sur `start-windows.bat`
- Le script va automatiquement :
  - ✅ Vérifier Node.js et PostgreSQL
  - ✅ Démarrer le service PostgreSQL si nécessaire
  - ✅ Créer le fichier `.env` (si absent) avec le mot de passe `postgres`
  - ✅ Installer les dépendances npm (si absent)
  - ✅ **Créer la base `fables_db` si elle n'existe pas** 🆕
  - ✅ Appliquer le schéma de la base
  - ✅ Charger les 6 fables, 145 exercices et 8 utilisateurs
  - ✅ Compiler et démarrer le serveur

### Étape 3 : Ouvrir le navigateur
👉 **http://localhost:3000**

---

## 🔑 COMPTES DE CONNEXION

| Rôle | Email | Mot de passe |
|------|-------|--------------|
| **Admin** | `admin@fables.tn` | `admin123` |
| **Enseignant** | `prof@fables.tn` | `prof123` |
| **Élève** | `eleve1@fables.tn` | `eleve123` |

---

## 🆘 EN CAS DE PROBLÈME

### ❌ Erreur : "database fables_db does not exist"
**Solution** : Double-cliquez à nouveau sur `start-windows.bat`
Le script créera automatiquement la base manquante.

### ❌ Erreur : "password authentication failed"
**Solution** : Ouvrir PowerShell et exécuter :
```powershell
cd "D:\fablio v2"
psql -U postgres -c "ALTER USER postgres WITH PASSWORD 'postgres';"
```
(Mot de passe à saisir : `postgres`)

### ❌ Erreur : "ECONNREFUSED" ou PostgreSQL non démarré
**Solution** :
1. Appuyez sur `Win + R`
2. Tapez `services.msc`
3. Cherchez `postgresql-x64-16` (ou 15, 14...)
4. Clic droit → **Démarrer**
5. Relancez `start-windows.bat`

### ❌ PowerShell bloque l'exécution
**Solution** : Utilisez `start-windows.bat` au lieu de `.ps1`
Ou exécutez une fois :
```powershell
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
```

### ❌ Port 3000 déjà utilisé
**Solution** : PowerShell en admin :
```powershell
Get-NetTCPConnection -LocalPort 3000 | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }
```

---

## 📁 STRUCTURE DU PROJET

```
fablio v2/
├── start-windows.bat       ← 🎯 DOUBLE-CLIQUEZ ICI POUR DÉMARRER
├── start-windows.ps1       ← Version PowerShell
├── install.sh              ← Pour Linux/macOS
├── .env                    ← Configuration auto-générée
├── src/
│   ├── db/
│   │   ├── init.ts         ← 🆕 Script d'initialisation auto
│   │   ├── schema.ts       ← Schéma de la base
│   │   └── seed.ts         ← Données initiales (fables)
│   ├── app/
│   │   ├── api/            ← API REST (toutes protégées)
│   │   ├── error.tsx       ← 🆕 Page d'erreur DB-friendly
│   │   └── (app)/          ← Pages authentifiées
│   ├── components/
│   │   └── db-gate.tsx     ← 🆕 Vérification DB côté client
│   └── lib/
│       ├── api-wrapper.ts  ← 🆕 Wrapper DB error handler
│       ├── nlp.ts          ← Analyse linguistique française
│       └── scoring.ts      ← Calcul de scores et badges
└── public/images/          ← 🎨 Tous les assets visuels
```

---

## 🎨 ASSETS VISUELS INCLUS

### Illustrations de fables (IA)
- `corbeau-renard.jpg` — Le Corbeau et le Renard
- `cigale-fourmi.jpg` — La Cigale et la Fourmi
- `lievre-tortue.jpg` — Le Lièvre et la Tortue
- `loup-agneau.jpg` — Le Loup et l'Agneau
- `renard-cigogne.jpg` — Le Renard et la Cigogne

### Mascottes (11 personnages)
- 🦊 Renard, 🦁 Lion, 🦉 Hibou (PNG)
- 🐰 Lapin, 🐻 Ours, 🐱 Chat, 🐶 Chien, 🐦 Oiseau, 🐼 Panda, 🐯 Tigre, 👩‍🏫 Enseignant (SVG)

### Logo & Backgrounds
- `logo.png` — Logo plateforme
- `hero-bg.jpg` — Arrière-plan accueil

---

## 🔄 COMMANDES UTILES

### Redémarrer le serveur
```bat
start-windows.bat
```

### Mode développement (avec hot-reload)
```bat
npx tsx src/db/init.ts dev
```

### Réinitialiser la base (tout effacer et recommencer)
```bat
psql -U postgres -c "DROP DATABASE IF EXISTS fables_db;"
start-windows.bat
```

### Ajouter de nouvelles fables
Connectez-vous en tant qu'enseignant (`prof@fables.tn`) → Mes fables → + Nouvelle fable

---

## 📊 STATISTIQUES DE LA PLATEFORME

- ✅ **6 fables classiques** de Jean de La Fontaine
- ✅ **145 exercices** générés automatiquement
- ✅ **12 types d'exercices** (QCM, dictée, prononciation, etc.)
- ✅ **Synthèse vocale** (écoute des fables)
- ✅ **Reconnaissance vocale** (évaluation de prononciation)
- ✅ **8 badges** débloquables
- ✅ **Gamification** (XP, classement)
- ✅ **3 rôles** (Admin, Enseignant, Élève)

---

## 🛡️ CORRECTIONS APPORTÉES

### ✅ Erreur "database fables_db does not exist"
**Cause** : Le `.env` de l'utilisateur pointait vers `fables_db` mais la base n'existait pas.

**Correction** :
1. Nouveau script `src/db/init.ts` qui crée automatiquement la base si absente
2. `drizzle.config.ts` qui lit DATABASE_URL depuis `.env` (au lieu du JSON hardcodé)
3. Scripts Windows qui génèrent un `.env` cohérent avec `fables_db`

### ✅ API routes crashent en cas d'erreur DB
**Correction** :
1. Wrapper `withDb()` sur toutes les API qui catch les erreurs PostgreSQL
2. Messages d'erreur en français avec code d'erreur
3. Page `error.tsx` globale qui affiche les solutions

### ✅ Pages server-side crashent si DB down
**Correction** :
1. `DbGate` côté client qui vérifie `/api/health` avant rendu
2. Page de diagnostic avec instructions de résolution
3. Bouton "Réessayer" sur toutes les pages d'erreur

### ✅ `drizzle.config.json` hardcodé
**Correction** : Remplacé par `drizzle.config.ts` qui lit `.env`

---

## 📞 SUPPORT

Si vous rencontrez un problème non listé :
1. Consultez `INSTALL.md` pour plus de détails
2. Vérifiez les logs dans la console PowerShell
3. Redémarrez PostgreSQL et relancez `start-windows.bat`

---

**🎉 Bonne utilisation de Fables & Savoir !**

*Plateforme éducative pour le primaire tunisien - Apprendre le français avec les fables* 📚✨
