# 🔧 Guide de Dépannage — Fables & Savoir v2.0

## ❌ Erreur : "Failed query" lors de l'inscription/connexion

### Cause
La base de données existe mais le **schéma n'a pas été appliqué** après la mise à jour du code.

### Solution : Réinitialiser la base

#### Windows
1. **Double-cliquez sur `reset-db.bat`**
2. Confirmez avec `O`
3. Attendez la fin de l'opération
4. Lancez `start-windows.bat`

#### Linux/Mac
```bash
chmod +x reset-db.sh
./reset-db.sh
```

### ⚠️ Important
- **Toutes les données seront supprimées** (fables, élèves, résultats, etc.)
- Les anciens comptes (`admin@fables.tn`, `prof@fables.tn`) **n'existent plus** dans la v2.0
- Vous devez **créer de nouveaux comptes** après la réinitialisation

---

## 📋 Procédure Complète Après Réinitialisation

### Étape 1 : Réinitialiser la base
```bash
# Windows
reset-db.bat

# Linux/Mac
./reset-db.sh
```

### Étape 2 : Démarrer le serveur
```bash
# Windows
start-windows.bat

# Linux/Mac
./install.sh
```

### Étape 3 : Créer un enseignant
1. Ouvrez http://localhost:3000/register
2. Choisissez **"Enseignant"**
3. Remplissez le formulaire
4. **Notez le code d'invitation** (ex: `FAB-A3B7K2`)
5. Cliquez sur "S'inscrire"

### Étape 4 : Créer des élèves
1. Ouvrez http://localhost:3000/register dans un autre navigateur
2. Choisissez **"Élève"**
3. Remplissez le formulaire
4. **Entrez le code d'invitation** de l'enseignant
5. Cliquez sur "S'inscrire"

### Étape 5 : Créer une fable (enseignant)
1. Connectez-vous avec le compte enseignant
2. Allez sur `/dashboard`
3. Cliquez sur **"+ Nouvelle fable"**
4. Uploadez une image (optionnel)
5. Écrivez le contenu de la fable
6. Cochez **"Générer des exercices automatiquement"**
7. Cliquez sur "Créer la fable"
8. La fable est créée avec 15-20 exercices !

### Étape 6 : Faire des exercices (élève)
1. Connectez-vous avec le compte élève
2. Allez sur `/fables`
3. Cliquez sur une fable
4. Lisez la fable
5. Faites les exercices
6. Gagnez des XP et débloquez des badges !

---

## 🔍 Autres Erreurs Courantes

### Erreur : "database fables_db does not exist"
**Solution** : Lancez `start-windows.bat` (ou `./install.sh`) qui créera automatiquement la base.

### Erreur : "password authentication failed"
**Solution** : Le mot de passe PostgreSQL n'est pas "postgres".
```bash
# Windows PowerShell
psql -U postgres -c "ALTER USER postgres WITH PASSWORD 'postgres';"

# Linux/Mac
sudo -u postgres psql -c "ALTER USER postgres WITH PASSWORD 'postgres';"
```

### Erreur : "ECONNREFUSED" ou "connection refused"
**Solution** : PostgreSQL n'est pas démarré.
```bash
# Windows : Services Windows → postgresql-x64-* → Démarrer

# Linux
sudo systemctl start postgresql

# macOS
brew services start postgresql@15
```

### Erreur : "relation users does not exist"
**Solution** : Le schéma n'a pas été appliqué.
```bash
npx drizzle-kit push
```

### Erreur : "Port 3000 already in use"
**Solution** : Un autre processus utilise le port 3000.
```bash
# Windows PowerShell (admin)
Get-NetTCPConnection -LocalPort 3000 | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }

# Linux/Mac
lsof -ti:3000 | xargs kill -9
```

---

## 📊 Vérifier l'État de la Base

Pour vérifier que tout est en ordre :

```bash
# Se connecter à PostgreSQL
psql -U postgres -h 127.0.0.1 -d fables_db

# Vérifier les tables
\dt

# Devrait afficher :
# users, fables, exercises, attempts, fable_readings,
# skill_progress, weekly_goals, badges, user_badges,
# banners, user_banners, uploads

# Quitter
\q
```

---

## 🔄 Réinitialisation Rapide (Sans Confirmation)

Si vous voulez réinitialiser rapidement sans confirmation :

### Windows PowerShell
```powershell
$env:PGPASSWORD="postgres"
psql -U postgres -h 127.0.0.1 -c "DROP DATABASE IF EXISTS fables_db;"
psql -U postgres -h 127.0.0.1 -c "CREATE DATABASE fables_db;"
npx drizzle-kit push
npx tsx src/db/seed.ts
```

### Linux/Mac
```bash
export PGPASSWORD=postgres
psql -U postgres -h 127.0.0.1 -c "DROP DATABASE IF EXISTS fables_db;"
psql -U postgres -h 127.0.0.1 -c "CREATE DATABASE fables_db;"
npx drizzle-kit push
npx tsx src/db/seed.ts
```

---

## 🎯 Comptes par Défaut

**Il n'y a plus de comptes par défaut dans la v2.0 !**

Vous devez créer :
1. Un compte **enseignant** (qui recevra un code d'invitation)
2. Des comptes **élèves** (avec le code d'invitation de l'enseignant)

C'est volontaire pour que chaque enseignant ait le contrôle total sur ses propres données.

---

## 📞 Support

Si vous rencontrez un problème non listé :

1. Consultez les logs dans la console
2. Vérifiez que PostgreSQL est démarré
3. Vérifiez que le fichier `.env` existe et contient `DATABASE_URL`
4. Réinitialisez la base avec `reset-db.bat` (ou `reset-db.sh`)
5. Redémarrez le serveur avec `start-windows.bat` (ou `./install.sh`)

---

**🎉 Bonne utilisation de Fables & Savoir v2.0 !**
