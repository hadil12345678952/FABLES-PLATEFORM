# 📖 Fables & Savoir — Plateforme Éducative du Français

**Plateforme web interactive pour l'apprentissage du français langue maternelle dans les écoles primaires tunisiennes, basée sur les fables de La Fontaine.**

![Next.js](https://img.shields.io/badge/Next.js-16.2.6-black)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue)
![License](https://img.shields.io/badge/License-MIT-green)

## 🎯 Objectif Pédagogique

Cette plateforme utilise les fables classiques comme support principal pour enseigner :
- **Compréhension** de texte
- **Vocabulaire** (synonymes, antonymes, familles de mots)
- **Grammaire** (nature des mots : noms, verbes, adjectifs)
- **Conjugaison** (présent, imparfait, futur)
- **Orthographe** (dictées, textes à trous)
- **Syntaxe** et ordre chronologique
- **Morale** et valeurs citoyennes
- **Lecture** et prononciation

## ✨ Fonctionnalités Principales

### Pour les Élèves (3ème - 6ème année)
- 📚 **Bibliothèque de fables** adaptées à chaque niveau
- 🎮 **12 types d'exercices interactifs** générés automatiquement
- 🎤 **Synthèse vocale** pour écouter les fables
- 🎙️ **Reconnaissance vocale** pour évaluer la prononciation
- 🏆 **Gamification** : points XP, badges, classement
- 📊 **Suivi de progression** par compétence
- 🎨 **Interface ludique** et colorée

### Pour les Enseignants
- 📝 **Création de fables** avec extraction automatique (personnages, lieux, animaux)
- 🤖 **Génération IA d'exercices** (QCM, vrai/faux, textes à trous, etc.)
- 📄 **Import de documents** (TXT, DOC, DOCX, PDF)
- 👥 **Gestion des élèves** et suivi individuel
- 📈 **Statistiques détaillées** par compétence
- 🎯 **Référentiel pédagogique tunisien** intégré

### Pour les Administrateurs
- 👥 Gestion des utilisateurs et rôles
- 🏫 Gestion des écoles et classes
- 📊 Statistiques globales de la plateforme
- 🔒 Sécurité et audit logs

## 🚀 Démarrage Rapide

### Prérequis
- Node.js 18+ 
- PostgreSQL 15+
- npm ou yarn

### Installation

```bash
# Cloner le projet
git clone <repository-url>
cd fables-savoir

# Installer les dépendances
npm install

# Configurer la base de données
cp .env.example .env
# Éditer .env avec vos credentials PostgreSQL

# Pousser le schéma en base
npx drizzle-kit push

# Initialiser les données (fables + utilisateurs de démo)
npm run seed

# Lancer en développement
npm run dev
```

### Comptes de Démonstration

| Rôle | Email | Mot de passe |
|------|-------|--------------|
| Admin | admin@fables.tn | admin123 |
| Enseignant | prof@fables.tn | prof123 |
| Élève | eleve1@fables.tn | eleve123 |

## 🏗️ Architecture Technique

### Stack Technologique
- **Frontend** : Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4
- **Backend** : Next.js API Routes, Drizzle ORM
- **Base de données** : PostgreSQL avec relations complètes
- **Authentification** : JWT (jose), bcrypt, cookies httpOnly
- **NLP** : Analyse linguistique française heuristique (sans API externe)

### Structure du Projet

```
src/
├── app/                    # Pages Next.js (App Router)
│   ├── (app)/             # Routes authentifiées
│   │   ├── dashboard/     # Tableau de bord
│   │   ├── fables/        # Liste des fables
│   │   ├── fable/[id]/    # Lecture de fable
│   │   ├── exercise/[id]/ # Exercices interactifs
│   │   ├── teacher/       # Espace enseignant
│   │   └── admin/         # Espace administrateur
│   ├── api/               # API REST
│   │   ├── auth/          # Authentification
│   │   ├── fables/        # CRUD fables
│   │   ├── exercises/     # Gestion exercices
│   │   ├── attempts/      # Soumissions élèves
│   │   └── stats/         # Statistiques
│   └── login/             # Page de connexion
├── components/            # Composants React réutilisables
├── db/
│   ├── schema.ts          # Schéma Drizzle complet
│   ├── index.ts           # Connexion PostgreSQL
│   └── seed.ts            # Script d'initialisation
└── lib/
    ├── auth.ts            # Authentification JWT
    ├── nlp.ts             # Analyse linguistique française
    ├── exercise-generator.ts  # Générateur d'exercices
    └── scoring.ts         # Calcul de scores et badges
```

## 📊 Schéma de Base de Données

### Tables Principales
- **users** : Utilisateurs (élèves, enseignants, administrateurs)
- **schools** : Établissements scolaires
- **classes** : Classes avec niveau (3ème-6ème)
- **fables** : Fables avec analyse NLP (personnages, lieux, animaux, verbes)
- **exercises** : Exercices générés (12 types différents)
- **attempts** : Tentatives des élèves avec scores
- **skill_progress** : Progression par compétence
- **badges** & **user_badges** : Système de récompenses

### Relations
- Un enseignant → plusieurs classes
- Une classe → plusieurs élèves
- Une fable → plusieurs exercices
- Un élève → plusieurs tentatives
- Une tentative → un exercice

## 🎮 Types d'Exercices Générés

1. **QCM** : Questions à choix multiples sur la compréhension
2. **Vrai/Faux** : Validation d'affirmations
3. **Texte à trous** : Compléter avec le bon mot
4. **Ordre chronologique** : Remettre les phrases dans l'ordre
5. **Association** : Relier personnages et actions
6. **Mots mélangés** : Reconstituer des mots
7. **Grammaire** : Identifier la nature des mots
8. **Conjugaison** : Conjuguer aux différents temps
9. **Vocabulaire** : Synonymes et antonymes
10. **Dictée** : Écouter et écrire
11. **Prononciation** : Lecture à voix haute avec évaluation
12. **Morale** : Identifier la leçon de la fable

## 🤖 Génération Intelligente d'Exercices

Le système utilise une analyse NLP française pour extraire automatiquement :
- **Personnages** : Détection des noms propres et animaux connus
- **Lieux** : Extraction après prépositions (dans, sur, sous...)
- **Verbes** : Reconnaissance par terminaisons et dictionnaire
- **Adjectifs** : Détection par suffixes caractéristiques
- **Noms** : Extraction après déterminants

Les exercices sont ensuite générés de manière déterministe à partir de ces données, garantissant :
- ✅ Des questions pertinentes basées sur le texte réel
- ✅ Des distracteurs plausibles tirés de la fable
- ✅ Des réponses correctes vérifiables
- ✅ Une adaptation au niveau scolaire

## 🏆 Gamification

### Système de Points
- **Lecture d'une fable** : +20 XP
- **Exercice réussi** : +10 à +25 XP selon difficulté
- **Exercice partiel** : Score proportionnel

### Badges Débloquables
- 📖 Première fable lue
- ⭐ Sans faute (exercice parfait)
- 🔥 Série de 3 jours
- ⚡ Lecteur rapide (5 fables)
- 📚 Maître du vocabulaire
- 🎓 Expert en grammaire
- 🚀 Niveau supérieur (100 XP)
- 🏆 Champion (500 XP)

### Classement
- Classement général des élèves
- Mise à jour en temps réel
- Affichage du top 50

## 🔒 Sécurité

- **Authentification** : JWT avec refresh tokens
- **Hashage** : bcrypt (10 rounds)
- **Cookies** : httpOnly, secure, sameSite
- **Validation** : Côté serveur pour toutes les entrées
- **Permissions** : Contrôle d'accès par rôle (RBAC)
- **Protection CSRF** : Via cookies sameSite

## 📱 Responsive Design

- ✅ Mobile (320px+)
- ✅ Tablette (768px+)
- ✅ Desktop (1024px+)
- ✅ Interface adaptée aux enfants (gros boutons, couleurs vives)

## 🎨 Design System

### Couleurs
- **Primaire** : Indigo/Purple (gradient)
- **Succès** : Emerald/Teal
- **Attention** : Amber/Orange
- **Erreur** : Rose/Red

### Typographie
- **Titres** : Nunito (extrabold)
- **Corps** : System UI (sans-serif)
- **Fables** : Georgia (serif, pour l'aspect littéraire)

### Composants
- Boutons avec variants (primary, secondary, success, danger)
- Cards avec ombres et hover effects
- Badges colorés pour les tags
- Progress bars animées
- Modals et toasts

## 🧪 Tests

```bash
# Tests TypeScript
npm run typecheck

# Build de production
npm run build

# Lancer les tests (à implémenter)
npm test
```

## 📦 Déploiement

### Variables d'Environnement Requises

```env
DATABASE_URL=postgresql://user:pass@localhost:5432/fables_db
JWT_SECRET=your-secret-key-min-32-chars
NODE_ENV=production
```

### Build de Production

```bash
npm run build
npm start
```

### Docker (optionnel)

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

## 📚 Fables Incluses

La plateforme inclut 6 fables classiques de Jean de La Fontaine :

1. **Le Corbeau et le Renard** (3ème année)
2. **La Cigale et la Fourmi** (3ème année)
3. **Le Lièvre et la Tortue** (4ème année)
4. **Le Loup et l'Agneau** (5ème année)
5. **Le Lion et le Rat** (4ème année)
6. **Le Renard et la Cigogne** (5ème année)

Chaque fable génère automatiquement **20-26 exercices** adaptés au niveau.

## 🎓 Alignement Pédagogique

### Compétences du Référentiel Tunisien
- **Compréhension** : Identifier personnages, lieux, actions
- **Vocabulaire** : Enrichir le lexique, synonymes/antonymes
- **Grammaire** : Nature et fonction des mots
- **Conjugaison** : Maîtrise des temps de base
- **Orthographe** : Respect des accords et conjugaisons
- **Lecture** : Fluidité et compréhension
- **Expression orale** : Prononciation et diction

## 🔄 Améliorations Futures

- [ ] Mode hors ligne (PWA)
- [ ] Génération d'illustrations par IA
- [ ] Export PDF des exercices
- [ ] Mode collaboratif enseignant
- [ ] Analytics avancés (temps passé, difficultés récurrentes)
- [ ] Intégration avec ENT scolaire
- [ ] Support multilingue (arabe)
- [ ] Application mobile native

## 📄 License

MIT License - Libre d'utilisation pour les établissements éducatifs.

## 👥 Contributeurs

Projet développé pour les écoles primaires tunisiennes.

## 📞 Support

Pour toute question ou suggestion :
- Documentation technique : `/docs`
- Guide enseignant : `/teacher/guide`
- Guide élève : `/student/guide`

---

**Fables & Savoir** — Apprendre le français en s'amusant avec les classiques de la littérature 📚✨
