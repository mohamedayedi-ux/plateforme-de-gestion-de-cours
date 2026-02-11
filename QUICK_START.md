# Guide de Lancement Rapide - Classroom Companion

## ⚠️ Docker n'est pas disponible

Docker n'est pas installé sur votre système. Vous avez deux options :

---

## Option 1 : Lancement Manuel (RECOMMANDÉ pour test)

### Prérequis
Vous devez avoir PostgreSQL et Redis installés et en cours d'exécution localement.

#### Installation PostgreSQL (Windows)
1. Téléchargez depuis : https://www.postgresql.org/download/windows/
2. Installez avec les paramètres par défaut
3. Créez la base de données :
```sql
CREATE DATABASE classroom_companion;
CREATE USER classroom WITH PASSWORD 'classroom_dev_password';
GRANT ALL PRIVILEGES ON DATABASE classroom_companion TO classroom;
```

#### Installation Redis (Windows)
1. Téléchargez depuis : https://github.com/microsoftarchive/redis/releases
2. Installez et démarrez le service Redis

---

### Étapes de Lancement

#### 1. Backend (Terminal 1)
```powershell
cd "g:\Projets Personels\platforme de gestion de cours\apps\backend"

# Générer le client Prisma
npx prisma generate

# Exécuter les migrations
npx prisma migrate dev --name init

# Démarrer le serveur
npm run start:dev
```

Le backend sera accessible sur : **http://localhost:3000**  
Documentation API : **http://localhost:3000/api/docs**

---

#### 2. Frontend (Terminal 2)
```powershell
cd "g:\Projets Personels\platforme de gestion de cours\apps\frontend"

# Démarrer le serveur
npm run dev
```

Le frontend sera accessible sur : **http://localhost:5173**

---

## Option 2 : Installer Docker Desktop

### Installation Docker Desktop pour Windows

1. **Télécharger** : https://www.docker.com/products/docker-desktop/
2. **Installer** Docker Desktop
3. **Redémarrer** votre ordinateur
4. **Vérifier** l'installation :
```powershell
docker --version
docker compose version
```

### Lancer avec Docker

Une fois Docker installé :

```powershell
cd "g:\Projets Personels\platforme de gestion de cours"

# Démarrer tous les services
docker compose up -d

# Voir les logs
docker compose logs -f

# Arrêter les services
docker compose down
```

---

## 🔐 Configuration Google OAuth2

**IMPORTANT** : Avant de pouvoir utiliser l'application, vous devez configurer Google OAuth !

1. Suivez le guide détaillé : `docs\GOOGLE_OAUTH_SETUP.md`
2. Copiez vos identifiants dans le fichier `.env` :
   - `GOOGLE_CLIENT_ID`
   - `GOOGLE_CLIENT_SECRET`

Sans cette configuration, vous ne pourrez pas vous connecter.

---

## ✅ Vérification

### Backend
Accédez à : http://localhost:3000/api/docs  
✅ Vous devriez voir la documentation Swagger

### Frontend
Accédez à : http://localhost:5173  
✅ Vous devriez voir la page de login

### Login Google
1. Cliquez sur "Se connecter avec Google"
2. Authentifiez-vous
3. Vous devriez être redirigé vers le dashboard

---

## 🐛 Dépannage

### Erreur : "Port 3000 already in use"
```powershell
# Trouver le processus qui utilise le port
netstat -ano | findstr :3000

# Tuer le processus (remplacer PID par l'ID trouvé)
taskkill /PID <PID> /F
```

### Erreur : "Cannot connect to database"
- Vérifiez que PostgreSQL est démarré
- Vérifiez les credentials dans `.env`

### Erreur : "Cannot connect to Redis"
- Vérifiez que Redis est démarré
- Vérifiez `REDIS_URL` dans `.env`

---

## 📚 Ressources

- **README complet** : `README.md`
- **Guide OAuth** : `docs\GOOGLE_OAUTH_SETUP.md`
- **Walkthrough** : `.gemini\antigravity\brain\...\walkthrough.md`
