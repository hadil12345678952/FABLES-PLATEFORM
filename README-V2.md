# 📖 Fables & Savoir — Plateforme Éducative Révisée

## 🎯 Nouvelle Architecture

### Rôles Simplifiés
- **Enseignant** : Accès total (crée ses fables, gère ses élèves)
- **Élève** : Accès aux fables de son enseignant uniquement

**Plus de rôle admin** — L'enseignant qui crée son compte a un accès total à sa propre classe.

---

## 🚀 Fonctionnalités Enseignant

### 1. Créer des Fables
- Upload d'image/illustration (JPG, PNG, GIF, max 5MB)
- Éditeur de contenu riche
- Niveau scolaire (3ème, 4ème, 5ème, 6ème année)
- Morale (optionnelle)

### 2. Gestion des Exercices
**8 catégories d'exercices :**
- 📖 **Lecture** — Prononciation avec reconnaissance vocale
- 🧠 **Compréhension** — QCM avec choix multiples
- ✏️ **Conjugaison** — Conjuguer aux différents temps
- 📚 **Grammaire** — Identifier la nature des mots
- 📝 **Vocabulaire** — Synonymes, contraires
- 🔤 **Orthographe** — Mots mélangés
- 💭 **Morale** — Questions sur la leçon
- ⏱️ **Chronologie** — Ordre des événements

**Deux modes :**
- 🤖 **Génération automatique** : L'IA analyse la fable et crée des exercices
- ✏️ **Ajout manuel** : Créer des exercices personnalisés par catégorie

### 3. Modifier les Exercices
- Éditer le titre, l'instruction, le contenu JSON
- Modifier la difficulté et la récompense XP
- Supprimer des exercices

### 4. Code d'Invitation
- Chaque enseignant reçoit un code unique (format `FAB-XXXXXX`)
- À partager avec ses élèves pour qu'ils s'inscrivent
- Les élèves sont automatiquement liés à cet enseignant

### 5. Dashboard Enseignant
- Statistiques globales (élèves, fables, exercices, taux de réussite)
- Liste des fables créées
- Liste des élèves avec leurs scores
- Réussite par catégorie d'exercice

---

## 🎓 Fonctionnalités Élève

### 1. Inscription avec Code
- L'élève s'inscrit avec le code d'invitation de son enseignant
- Automatiquement lié à cet enseignant
- Voit uniquement les fables de son enseignant

### 2. Dashboard Riche
- **Bannière de bienvenue** avec avatar et stats rapides
- **Objectifs hebdomadaires** (4 objectifs par semaine)
- **4 stats rapides** : fables lues, exercices réussis, précision, XP
- **Compétences** : progression par type d'exercice
- **Activité récente** : derniers exercices faits
- **Badges** débloqués
- **Bannières** obtenues
- **Actions rapides** : lire une fable, voir les badges, classement

### 3. Système de Gamification
**Objectifs hebdomadaires (4 par semaine) :**
- Lire 2 fables (+50 XP)
- Compléter 10 exercices (+75 XP)
- Gagner 100 XP (+100 XP)
- Obtenir 3 scores parfaits (+60 XP)

**Badges (12 types) :**
- Première fable, Sans faute, Séries (3, 7, 30 jours)
- Lecteur rapide, Maître du vocabulaire, Expert en grammaire
- Niveau supérieur, Champion, Objectif atteint, Perfectionniste

**Bannières (6 types) :**
- Bienvenue, Premier pas, Explorateur (10 fables)
- Semaine parfaite, Centurion (100 exercices), Discipline (7 jours)

### 4. Classement
- Top 50 des élèves par points
- Position en temps réel
- Stats détaillées (XP, fables lues, série)

---

## 🗄️ Base de Données

### Tables Principales
- **users** : Enseignants + Élèves (avec `teacherId` pour les élèves, `invitationCode` pour les enseignants)
- **fables** : Fables créées par les enseignants (avec `teacherId`)
- **exercises** : Exercices par fable (8 types, avec `orderIndex`)
- **attempts** : Tentatives des élèves
- **fableReadings** : Fables lues par les élèves
- **skillProgress** : Progression par compétence (type d'exercice)
- **weeklyGoals** : Objectifs hebdomadaires auto-générés
- **badges** + **userBadges** : Système de badges
- **banners** + **userBanners** : Système de bannières
- **uploads** : Fichiers uploadés (images des fables)

### Relations Clés
- Un enseignant → plusieurs fables
- Un enseignant → plusieurs élèves (via `teacherId`)
- Une fable → plusieurs exercices
- Un élève → plusieurs tentatives
- Un élève → plusieurs objectifs hebdo

---

## 🔒 Sécurité & Permissions

### Accès aux Fables
- **Enseignant** : Voit uniquement ses propres fables
- **Élève** : Voit uniquement les fables de son enseignant
- **API** : Vérifie `fable.teacherId === user.teacherId` ou `fable.teacherId === user.id`

### Accès aux Exercices
- Même logique : l'élève ne peut faire que les exercices des fables de son enseignant
- Les résultats vont automatiquement à l'enseignant de l'élève

### Upload d'Images
- Uniquement pour les enseignants
- Stocké dans `/public/uploads/{userId}/`
- Max 5MB, images uniquement

---

## 📊 Statistiques en Temps Réel

### Pour l'Enseignant
- Nombre total d'élèves
- Nombre de fables créées
- Total d'exercices réalisés par les élèves
- Taux de réussite global
- Réussite par catégorie d'exercice

### Pour l'Élève
- XP total
- Rang dans le classement
- Série de jours consécutifs
- Fables lues
- Exercices réussis
- Précision (%)
- Progression par compétence
- Badges et bannières débloqués

---

## 🎨 Interface Utilisateur

### Design Moderne
- Gradients colorés (indigo, purple, pink, emerald, amber)
- Animations fluides (float, wiggle, pop)
- Responsive (mobile, tablette, desktop)
- Mascottes SVG/PNG pour les avatars

### Pages Enseignant
- `/dashboard` : Vue d'ensemble avec stats et liste des fables/élèves
- `/teacher/fables/new` : Créer une fable avec upload d'image
- `/teacher/fables/[id]` : Voir la fable + exercices groupés par catégorie
- `/teacher/fables/[id]/edit` : Modifier la fable
- `/teacher/fables/[id]/add-exercise` : Ajouter un exercice manuellement
- `/teacher/fables/[id]/exercise/[exId]` : Éditer un exercice existant

### Pages Élève
- `/dashboard` : Dashboard riche avec objectifs, badges, bannières
- `/fables` : Liste des fables de l'enseignant
- `/fable/[id]` : Lire une fable + faire les exercices
- `/exercise/[id]` : Faire un exercice interactif
- `/badges` : Tous les badges et bannières
- `/leaderboard` : Classement des élèves

---

## 🚀 Démarrage

### Windows 11
```bat
start-windows.bat
```

### Linux/macOS
```bash
./install.sh
```

### Comptes de Test
**Aucun compte par défaut** — Créez un enseignant, puis des élèves avec son code d'invitation.

---

## 📦 Structure du Projet

```
fablio v2/
├── start-windows.bat       ← Script de démarrage Windows
├── install.sh              ← Script de démarrage Linux/macOS
├── .env                    ← Configuration auto-générée
├── src/
│   ├── db/
│   │   ├── schema.ts       ← Nouveau schéma (teacher/student)
│   │   ├── init.ts         ← Auto-création de la DB
│   │   └── seed.ts         ← Seed badges + bannières uniquement
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/       ← Login/Register avec code d'invitation
│   │   │   ├── fables/     ← CRUD fables (teacherId)
│   │   │   ├── exercises/  ← CRUD exercices
│   │   │   ├── attempts/   ← Soumissions + objectifs hebdo
│   │   │   ├── upload/     ← Upload d'images
│   │   │   └── health/     ← Vérification DB
│   │   ├── (app)/
│   │   │   ├── dashboard/  ← Dashboard riche (élève) ou stats (enseignant)
│   │   │   ├── fables/     ← Liste des fables (élève)
│   │   │   ├── fable/[id]/ ← Lecture de fable
│   │   │   ├── exercise/[id]/ ← Exercice interactif
│   │   │   ├── badges/     ← Badges et bannières
│   │   │   ├── leaderboard/ ← Classement
│   │   │   └── teacher/fables/ ← Gestion des fables (enseignant)
│   │   └── error.tsx       ← Page d'erreur DB-friendly
│   ├── components/
│   │   ├── ui.tsx          ← Composants UI
│   │   ├── app-shell.tsx   ← Layout avec sidebar
│   │   └── db-gate.tsx     ← Vérification DB client-side
│   └── lib/
│       ├── auth.ts         ← JWT + SessionUser (teacher/student)
│       ├── goals.ts        ← Objectifs hebdomadaires
│       ├── scoring.ts      ← Badges + bannières + scoring
│       └── api-wrapper.ts  ← Wrapper d'erreurs DB
└── public/
    ├── images/             ← Mascottes + illustrations
    └── uploads/            ← Images uploadées par les enseignants
```

---

## 🎯 Flux Utilisateur

### Enseignant
1. S'inscrit sur `/register` (rôle "teacher")
2. Reçoit un code d'invitation unique (ex: `FAB-ABC123`)
3. Va sur `/dashboard` pour voir son code
4. Partage le code avec ses élèves
5. Crée des fables sur `/teacher/fables/new`
6. Ajoute des exercices manuellement ou automatiquement
7. Suit les progrès de ses élèves sur `/dashboard`

### Élève
1. S'inscrit sur `/register` avec le code d'invitation de son enseignant
2. Automatiquement lié à cet enseignant
3. Va sur `/dashboard` pour voir ses objectifs et stats
4. Va sur `/fables` pour voir les fables de son enseignant
5. Lit une fable, fait les exercices
6. Gagne des XP, débloque des badges/bannières
7. Grimpe dans le classement `/leaderboard`

---

## 🔧 Commandes Utiles

```bash
# Démarrer le serveur
start-windows.bat  # ou ./install.sh

# Mode développement
npx tsx src/db/init.ts dev

# Réinitialiser la base
psql -U postgres -c "DROP DATABASE IF EXISTS fables_db;"
start-windows.bat

# Appliquer le schéma
npx drizzle-kit push

# Seed (badges + bannières)
npx tsx src/db/seed.ts
```

---

## ✨ Améliorations Apportées

### ✅ Suppression du Contenu Pré-rempli
- Plus de fables par défaut
- L'enseignant crée ses propres fables

### ✅ Upload d'Images
- Les enseignants peuvent uploader des illustrations pour leurs fables
- Stockage dans `/public/uploads/{userId}/`

### ✅ Gestion Manuelle des Exercices
- Ajout d'exercices par catégorie
- Modification du contenu JSON
- Suppression d'exercices

### ✅ Dashboard Élève Riche
- Objectifs hebdomadaires (4 par semaine)
- Bannières de statistiques
- Badges débloqués
- Activité récente
- Actions rapides

### ✅ Système d'Invitation
- Code unique par enseignant (`FAB-XXXXXX`)
- Élèves liés automatiquement à leur enseignant
- Isolation des données (chaque élève voit uniquement les fables de son enseignant)

### ✅ Suppression du Rôle Admin
- L'enseignant a un accès total à sa propre classe
- Pas de super-admin nécessaire

---

## 📞 Support

Consultez `INSTALL.md` pour le dépannage détaillé.

---

**🎉 Fables & Savoir v2.0 — Plateforme éducative révisée et améliorée !**

*Architecture simplifiée, fonctionnalités enrichies, expérience utilisateur optimisée.* 📚✨
