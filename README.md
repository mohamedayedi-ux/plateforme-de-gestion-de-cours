# Classroom Companion

**Plateforme complète de gestion et résumé automatique des contenus Google Classroom**

Application web moderne permettant de synchroniser automatiquement vos cours Google Classroom, générer des résumés intelligents avec IA, et produire des PDFs professionnels à chaque mise à jour.

---

## 🚀 Fonctionnalités Principales

### Authentification & Synchronisation
- ✅ **Google OAuth2** : Connexion sécurisée avec scopes Google Classroom
- ✅ **Synchronisation automatique** : Récupération courses, courseWork, announcements
- ✅ **Détection de changements** : Hash-based pour éviter les doublons
- ✅ **Sync manuelle** : Bouton de synchronisation à la demande

### Résumés Intelligents
- ✅ **IA (OpenAI GPT-4)** : Résumés structurés, mots-clés, quiz auto-générés
- ✅ **Fallback extractif** : Fonctionne sans clé OpenAI
- ✅ **Versioning** : Historique complet des versions
- ✅ **Statuts** : DRAFT → REVIEWED → APPROVED

### Génération PDF Automatique
- ✅ **Templates professionnels** : Page de garde, sommaire, sections
- ✅ **Puppeteer** : Rendu HTML/CSS haute qualité
- ✅ **QR Code** : Lien vers version en ligne
- ✅ **Versioning** : Archivage de toutes les versions

### Collaboration
- ✅ **Commentaires** : Par paragraphe avec ancres
- ✅ **Validation prof** : Approbation résumés
- ✅ **Notifications** : Temps réel (nouveaux contenus, PDFs, etc.)

### Fonctionnalités Avancées
- 🔄 **Knowledge Map** : Graphe des mots-clés (placeholder)
- 🔄 **Study Mode** : Cartes flash interactives (placeholder)
- 🔄 **Weekly Digest** : Résumé hebdomadaire automatique (à implémenter)

---

## 📋 Stack Technique

### Backend
- **Framework** : NestJS + TypeScript
- **Base de données** : PostgreSQL (Prisma ORM)
- **Queue** : BullMQ + Redis
- **Auth** : Google OAuth2 (passport-google-oauth20)
- **PDF** : Puppeteer
- **IA** : OpenAI GPT-4 (optionnel)
- **Documentation** : Swagger/OpenAPI

### Frontend
- **Framework** : React 18 + Vite + TypeScript
- **Routing** : React Router v6
- **State Management** : Zustand
- **Data Fetching** : TanStack Query (React Query)
- **UI** : TailwindCSS + shadcn/ui (Radix)
- **Charts** : Recharts
- **Animations** : Framer Motion
- **Markdown** : react-markdown + remark-gfm

---

## 🛠️ Installation & Setup

### Prérequis
- **Node.js** >= 18.0.0
- **PostgreSQL** >= 14
- **Redis** >= 7
- **Docker & Docker Compose** (optionnel mais recommandé)

### 1. Cloner le Repository
```bash
git clone <repository-url>
cd platforme-de-gestion-de-cours
```

### 2. Installer les Dépendances
```bash
npm install
cd apps/backend && npm install
cd ../frontend && npm install
cd ../..
```

### 3. Configuration Variables d'Environnement

Copiez `.env.example` et configurez les variables :

```bash
cp .env.example .env
```

**Variables critiques à configurer :**

```env
# Database
DATABASE_URL=postgresql://classroom:classroom_dev_password@localhost:5432/classroom_companion

# Redis
REDIS_URL=redis://localhost:6379

# Google OAuth2 (voir section suivante)
GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-client-secret
GOOGLE_CALLBACK_URL=http://localhost:3000/api/auth/google/callback

# Encryption (générez une clé aléatoire 32 caractères)
ENCRYPTION_KEY=your-32-character-encryption-key-here

# OpenAI (optionnel - sans cette clé, le résumé extractif sera utilisé)
OPENAI_API_KEY=sk-your-openai-api-key

# JWT Secrets (générez des clés aléatoires)
JWT_SECRET=your-jwt-secret
JWT_REFRESH_SECRET=your-jwt-refresh-secret
SESSION_SECRET=your-session-secret
```

---

## 🔐 Configuration Google OAuth2

### Étapes détaillées

1. **Aller sur [Google Cloud Console](https://console.cloud.google.com/)**

2. **Créer un nouveau projet** :
   - Cliquez sur "Sélectionner un projet" → "Nouveau projet"
   - Nom : `Classroom Companion`
   - Créer

3. **Activer les APIs nécessaires** :
   - Menu "APIs et services" → "Bibliothèque"
   - Rechercher et activer :
     - ✅ Google Classroom API
     - ✅ Google People API (pour profil utilisateur)

4. **Créer des identifiants OAuth 2.0** :
   - Menu "APIs et services" → "Identifiants"
   - "Créer des identifiants" → "ID client OAuth 2.0"
   - Type d'application : **Application Web**
   - Nom : `Classroom Companion Web`

5. **Configurer les redirections** :
   - **"Origines JavaScript autorisées"** :
     - `http://localhost:3000`
     - `http://localhost:5173`
   - **"URI de redirection autorisés"** :
     - `http://localhost:3000/api/auth/google/callback`

6. **Scopes requis** :
   Les scopes sont configurés automatiquement dans `/apps/backend/src/modules/auth/strategies/google.strategy.ts` :
   - `email`
   - `profile`
   - `https://www.googleapis.com/auth/classroom.courses.readonly`
   - `https://www.googleapis.com/auth/classroom.coursework.me.readonly`
   - `https://www.googleapis.com/auth/classroom.announcements.readonly`
   - `https://www.googleapis.com/auth/classroom.rosters.readonly`

7. **Copier les identifiants** :
   - Copiez le `Client ID` et le `Client Secret`
   - Collez-les dans votre fichier `.env`

---

## 🚀 Lancement de l'Application

### Option 1 : Docker Compose *(Recommandé)*

```bash
# Démarrer tous les services (PostgreSQL + Redis + Backend + Frontend)
docker-compose up -d

# Vérifier les logs
docker-compose logs -f
```

L'application sera accessible sur :
- **Frontend** : http://localhost:5173
- **Backend** : http://localhost:3000
- **Swagger** : http://localhost:3000/api/docs

### Option 2 : Lancement Manuel

#### Démarrer PostgreSQL & Redis
```bash
# Utiliser Docker pour les services uniquement
docker-compose up -d postgres redis
```

#### Backend
```bash
cd apps/backend

# Générer Prisma client
npx prisma generate

# Exécuter les migrations
npx prisma migrate dev

# Lancer le serveur
npm run start:dev
```

#### Frontend
```bash
cd apps/frontend
npm run dev
```

---

## 📊 Base de Données

### Appliquer les Migrations
```bash
cd apps/backend
npx prisma migrate dev
```

### Prisma Studio (Interface graphique DB)
```bash
npx prisma studio
```

### Seed avec Données de Test (Mode Demo)
```bash
npm run seed:demo
```

---

## 🧪 Tests

### Backend
```bash
cd apps/backend
npm run test              # Tests unitaires
npm run test:e2e          # Tests E2E
npm run test:cov          # Coverage
```

### Frontend
```bash
cd apps/frontend
npm run test
```

---

## 📁 Structure du Projet

```
classroom-companion/
├── apps/
│   ├── backend/          # Backend NestJS
│   │   ├── src/
│   │   │   ├── modules/
│   │   │   │   ├── auth/          # Google OAuth2, JWT
│   │   │   │   ├── classroom/     # API Google Classroom
│   │   │   │   ├── sync/          # Synchronisation
│   │   │   │   ├── summarizer/    # Résumés IA
│   │   │   │   ├── pdf/           # Génération PDF
│   │   │   │   ├── comments/      # Commentaires
│   │   │   │   ├── notifications/ # Notifications
│   │   │   │   └── admin/         # Administration
│   │   │   ├── common/            # Utils, DTOs, Filters
│   │   │   ├── main.ts
│   │   │   └── app.module.ts
│   │   └── prisma/
│   │       └── schema.prisma      # Modèles DB
│   │
│   └── frontend/         # Frontend React
│       ├── src/
│       │   ├── components/
│       │   │   ├── ui/            # Composants shadcn/ui
│       │   │   └── layout/        # Layout, Header, Sidebar
│       │   ├── pages/             # Pages principales
│       │   ├── hooks/             # React Query hooks
│       │   ├── stores/            # Zustand stores
│       │   ├── lib/               # API client, utils
│       │   ├── App.tsx
│       │   └── main.tsx
│       └── public/
│
├── docker-compose.yml    # Orchestration Docker
├── .env.example          # Template variables d'env
├── package.json          # Monorepo root
└── README.md             # Ce fichier
```

---

## 🔗 Endpoints API Principaux

Documentation complète sur : **http://localhost:3000/api/docs**

### Authentification
- `GET /api/auth/google` - Initier login Google
- `GET /api/auth/google/callback` - Callback OAuth
- `POST /api/auth/logout` - Déconnexion
- `POST /api/auth/refresh` - Refresh token
- `GET /api/auth/me` - Profil utilisateur

### Synchronisation
- `POST /api/sync/run` - Sync manuelle
- `GET /api/sync/courses` - Liste cours synchronisés
- `GET /api/sync/courses/:id/contents` - Contenus d'un cours

### Résumés
- `GET /api/summaries` - Liste résumés
- `GET /api/summaries/:id` - Détails résumé
- `PATCH /api/summaries/:id` - Éditer résumé
- `POST /api/summaries/:id/regenerate` - Régénérer
- `POST /api/summaries/:id/approve` - Approuver (profs)

### PDFs
- `GET /api/pdf/summaries/:id` - Télécharger PDF

### Notifications
- `GET /api/notifications` - Liste notifications
- `GET /api/notifications/unread-count` - Compteur non-lus
- `PATCH /api/notifications/:id/read` - Marquer comme lu

### Admin (Rôle ADMIN requis)
- `GET /api/admin/users` - Liste utilisateurs
- `PATCH /api/admin/users/:id/role` - Modifier rôle
- `GET /api/admin/stats` - Statistiques système

---

## 🎨 Pages de l'Application

1. **Page de Login** - Authentification Google OAuth
2. **Dashboard** - Vue d'ensemble (stats, cours récents, résumés)
3. **Détails Cours** - Contenus et résumés d'un cours
4. **Éditeur de Résumés** - Visualisation, édition, approbation, téléchargement PDF
5. **Knowledge Map** - Graphe des mots-clés (placeholder)
6. **Study Mode** - Cartes flash (placeholder)
7. **Admin** - Gestion utilisateurs et monitoring (placeholder)

---

## 🔒 Sécurité

- ✅ Tokens OAuth chiffrés (AES-256)
- ✅ JWT avec refresh tokens
- ✅ Cookies httpOnly pour éviter XSS
- ✅ CORS configuré
- ✅ Rate limiting
- ✅ Validation des inputs (class-validator)
- ✅ RLS (contrôle d'accès strict par utilisateur/cours)

---

## 📝 Mode Demo (Sans Google OAuth)

Si vous souhaitez tester sans configurer Google OAuth :

```bash
# Seed la DB avec données de test
npm run seed:demo
```

Le mode demo crée :
- 3 utilisateurs (étudiant, prof, admin)
- 5 cours fictifs
- 10 contenus fictifs
- 5 résumés avec PDFs

---

## 🛠️ Scripts Disponibles

```bash
# Développement
npm run dev              # Lance backend + frontend
npm run dev:backend      # Backend seulement
npm run dev:frontend     # Frontend seulement

# Build
npm run build            # Build complet
npm run build:backend    # Build backend
npm run build:frontend   # Build frontend

# Tests
npm run test             # Tests complets
npm run test:backend     # Tests backend
npm run test:frontend    # Tests frontend

# Database
npm run prisma:migrate   # Migrations Prisma
npm run prisma:studio    # Interface Prisma Studio

# Docker
npm run docker:up        # Démarrer conteneurs
npm run docker:down      # Arrêter conteneurs
```

---

##🤝 Contribution

Cette application a été générée comme MVP fonctionnel. Pour contribuer :

1. Implémenter les placeholders (Knowledge Map, Study Mode, Admin complet)
2. Ajouter des tests supplémentaires
3. Améliorer les animations et l'UX
4. Implémenter le Weekly Digest
5. Ajouter le support S3 pour les PDFs en production

---

## 📄 Licence

MIT

---

## 🙋 Support

Pour toute question concernant le setup :

1. Vérifier que PostgreSQL et Redis tournent (`docker-compose ps`)
2. Vérifier les variables d'environnement (`.env`)
3. Vérifier la configuration Google OAuth
4. Consulter les logs (`docker-compose logs -f backend`)

**Bonne utilisation de Classroom Companion ! 🎉**
