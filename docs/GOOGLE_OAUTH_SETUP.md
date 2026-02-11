# Guide de Configuration Google OAuth2 pour Classroom Companion

Ce guide détaille étape par étape la configuration complète de Google OAuth2 pour permettre à Classroom Companion d'accéder à Google Classroom.

---

## 📋 Prérequis

- Compte Google (Gmail)
- Accès à [Google Cloud Console](https://console.cloud.google.com/)

---

## 🔧 Étapes de Configuration

### 1. Créer un Projet Google Cloud

1. Accédez à [Google Cloud Console](https://console.cloud.google.com/)
2. Cliquez sur le sélecteur de projet en haut (à côté de "Google Cloud")
3. Cliquez sur **"Nouveau projet"**
4. Remplissez les informations :
   - **Nom du projet** : `Classroom Companion`
   - **Organisation** : (laisser vide si compte personnel)
5. Cliquez sur **"Créer"**
6. Attendez quelques secondes que le projet soit créé
7. Sélectionnez le projet nouvellement créé

---

### 2. Activer les APIs Nécessaires

#### API Google Classroom

1. Dans le menu latéral, allez dans **"APIs et services" → "Bibliothèque"**
2. Recherchez **"Google Classroom API"**
3. Cliquez sur le résultat
4. Cliquez sur **"Activer"**
5. Attendez l'activation (quelques secondes)

#### API Google People (pour profil utilisateur)

1. Toujours dans la bibliothèque, recherchez **"Google People API"**
2. Cliquez sur le résultat
3. Cliquez sur **"Activer"**

---

### 3. Configurer l'Écran de Consentement OAuth

1. Dans le menu latéral, allez dans **"APIs et services" → "Écran de consentement OAuth"**

2. Sélectionnez le type d'utilisateur :
   - ✅ **Externe** (pour tests et utilisation publique)
   - ⚠️ *Interne* est uniquement pour les comptes Google Workspace d'une organisation

3. Cliquez sur **"Créer"**

4. **Page 1/4 : Informations sur l'application**
   - **Nom de l'application** : `Classroom Companion`
   - **E-mail d'assistance utilisateur** : (votre email)
   - **Logo de l'application** : (optionnel)
   - **Domaine de l'application** : (laisser vide pour dev)
   - **Domaines autorisés** : (laisser vide pour dev)
   - **Coordonnées du développeur** : (votre email)
   - Cliquez sur **"Enregistrer et continuer"**

5. **Page 2/4 : Champs d'application (Scopes)**
   - Cliquez sur **"Ajouter ou supprimer des champs d'application"**
   - Recherchez et cochez les scopes suivants :
     - ✅ `../auth/userinfo.email`
     - ✅ `../auth/userinfo.profile`
     - ✅ `../auth/classroom.courses.readonly`
     - ✅ `../auth/classroom.coursework.me.readonly`
     - ✅ `../auth/classroom.announcements.readonly`
     - ✅ `../auth/classroom.rosters.readonly`
   - Cliquez sur **"Mettre à jour"**
   - Cliquez sur **"Enregistrer et continuer"**

6. **Page 3/4 : Utilisateurs de test** (Important pour mode développement)
   - Cliquez sur **"+ Ajouter des utilisateurs"**
   - Ajoutez les adresses email des comptes de test (dont le vôtre)
   - Cliquez sur **"Ajouter"**
   - Cliquez sur **"Enregistrer et continuer"**

7. **Page 4/4 : Récapitulatif**
   - Vérifiez les informations
   - Cliquez sur **"Retour au tableau de bord"**

---

### 4. Créer les Identifiants OAuth 2.0

1. Dans le menu latéral, allez dans **"APIs et services" → "Identifiants"**

2. Cliquez sur **"+ Créer des identifiants"** en haut

3. Sélectionnez **"ID client OAuth 2.0"**

4. Configurez l'ID client :

   **Type d'application** : `Application Web`

   **Nom** : `Classroom Companion Web Client`

   **Origines JavaScript autorisées** :
   - Cliquez sur **"+ Ajouter un URI"**
   - Ajoutez : `http://localhost:3000`
   - Cliquez sur **"+ Ajouter un URI"**
   - Ajoutez : `http://localhost:5173`

   **URI de redirection autorisés** :
   - Cliquez sur **"+ Ajouter un URI"**
   - Ajoutez : `http://localhost:3000/api/auth/google/callback`

5. Cliquez sur **"Créer"**

6. Une fenêtre popup apparaît avec vos identifiants :
   - **ID client** : `xxxxxxxx.apps.googleusercontent.com`
   - **Code secret du client** : `GOCSPX-xxxxxxxxxx`
   - ⚠️ **IMPORTANT** : Copiez ces valeurs immédiatement !

---

### 5. Configurer les Variables d'Environnement

Ouvrez votre fichier `.env` et ajoutez les identifiants copiés :

```env
GOOGLE_CLIENT_ID=votre-client-id-ici.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=votre-client-secret-ici
GOOGLE_CALLBACK_URL=http://localhost:3000/api/auth/google/callback
```

---

## ✅ Vérification

### Test de l'Authentification

1. Démarrez l'application :
   ```bash
   npm run dev
   ```

2. Accédez à : `http://localhost:5173/login`

3. Cliquez sur **"Se connecter avec Google"**

4. Vous devriez être redirigé vers Google

5. Sélectionnez votre compte Google

6. **Important** : Si c'est la première fois, vous verrez :
   - ⚠️ **"Google n'a pas encore vérifié cette application"**
   - Cliquez sur **"Afficher les paramètres avancés"**
   - Cliquez sur **"Accéder à Classroom Companion (non sécurisé)"**
   - (C'est normal en mode développement !)

7. Acceptez les permissions demandées

8. Vous devriez être redirigé vers le dashboard : `http://localhost:5173/dashboard`

---

## 🚀 En Production

Lorsque vous déployez en production :

1. **Mettre à jour les URIs** dans Google Cloud Console :
   - Origines JavaScript : `https://votre-domaine.com`
   - URI de redirection : `https://votre-domaine.com/api/auth/google/callback`

2. **Faire vérifier l'application par Google** :
   - Allez dans "Écran de consentement OAuth"
   - Cliquez sur "Publier l'application"
   - Soumettez pour vérification (processus peut prendre plusieurs jours)

3. **Mettre à jour les variables d'environnement** :
   ```env
   GOOGLE_CALLBACK_URL=https://votre-domaine.com/api/auth/google/callback
   ```

---

## 🐛 Dépannage

### Erreur : "redirect_uri_mismatch"

**Cause** : L'URI de redirection ne correspond pas exactement

**Solution** :
1. Vérifiez que `GOOGLE_CALLBACK_URL` dans `.env` est **exactement** le même que dans Google Cloud Console
2. Attention à :
   - `http` vs `https`
   - Trailing slashes (`/` à la fin)
   - Port (`localhost:3000` vs `localhost`)

### Erreur : "Access blocked: This app's request is invalid"

**Cause** : Scopes manquants ou configuration OAuth incomplète

**Solution** :
1. Vérifiez que tous les scopes sont activés dans "Écran de consentement"
2. Vérifiez que votre email est dans les "Utilisateurs de test"

### Erreur : "This app is blocked"

**Cause** : API Google Classroom pas activée

**Solution** :
1. Allez dans "APIs et services" → "Bibliothèque"
2. Recherchez "Google Classroom API"
3. Cliquez sur "Activer"

---

## 📚 Ressources

- [Documentation Google OAuth2](https://developers.google.com/identity/protocols/oauth2)
- [Google Classroom API](https://developers.google.com/classroom)
- [Scopes Google Classroom](https://developers.google.com/classroom/guides/auth)

---

**Configuration terminée ! Vous pouvez maintenant utiliser Classroom Companion avec Google Classroom. 🎉**
