# Backend - Système de Gestion de Clinique Médicale

API REST avec Node.js, Express et MongoDB

## Installation

1. Installer les dépendances :
```bash
npm install
```

2. Démarrer MongoDB avec Docker :
```bash
docker-compose up -d
```

**Note** : Voir le fichier `DOCKER.md` pour plus de détails sur Docker.

3. Configurer les variables d'environnement :
- Le fichier `.env` est déjà créé avec les valeurs par défaut
- Modifier si nécessaire (port, secret JWT, etc.)

## Démarrage

### Étape 1 : Démarrer MongoDB (Docker)
```bash
docker-compose up -d
```

Vérifier que ça fonctionne :
- MongoDB : http://localhost:27017
- Mongo Express (interface web) : http://localhost:8081

### Étape 2 : Démarrer le backend

### Mode développement (avec auto-reload)
```bash
npm run dev
```

### Mode production
```bash
npm start
```

Le serveur démarre sur **http://localhost:3000**

## Tester l'API

### 1. Vérifier que le serveur fonctionne
Ouvrir dans le navigateur : http://localhost:3000

### 2. Créer un compte utilisateur
```bash
POST http://localhost:3000/api/auth/register
Content-Type: application/json

{
  "username": "admin",
  "email": "admin@clinique.com",
  "password": "admin123",
  "role": "ADMIN"
}
```

### 3. Se connecter
```bash
POST http://localhost:3000/api/auth/login
Content-Type: application/json

{
  "username": "admin",
  "password": "admin123"
}
```

Copier le **token** retourné.

### 4. Créer un patient (avec le token)
```bash
POST http://localhost:3000/api/patients
Authorization: Bearer VOTRE_TOKEN_ICI
Content-Type: application/json

{
  "nom": "Diallo",
  "prenom": "Mamadou",
  "dateNaissance": "1990-05-15",
  "cin": "123456789",
  "email": "mamadou@email.com",
  "telephone": "0612345678",
  "sexe": "M",
  "groupeSanguin": "O+"
}
```

## Structure du projet

```
clinique-backend/
├── config/
│   └── database.js          # Configuration MongoDB
├── controllers/
│   ├── authController.js    # Logique authentification
│   ├── patientController.js # Logique patients
│   ├── medecinController.js # Logique médecins
│   ├── rendezVousController.js # Logique rendez-vous
│   └── dashboardController.js # Statistiques
├── middleware/
│   └── auth.js              # Protection JWT
├── models/
│   ├── User.js              # Schéma utilisateur
│   ├── Patient.js           # Schéma patient
│   ├── Medecin.js           # Schéma médecin
│   └── RendezVous.js        # Schéma rendez-vous
├── routes/
│   ├── authRoutes.js        # Routes auth
│   ├── patientRoutes.js     # Routes patients
│   ├── medecinRoutes.js     # Routes médecins
│   ├── rendezVousRoutes.js  # Routes rendez-vous
│   └── dashboardRoutes.js   # Routes dashboard
├── .env                     # Variables d'environnement
├── .gitignore
├── package.json
├── server.js                # Point d'entrée
└── README.md
```

## Endpoints disponibles

### Authentification
- `POST /api/auth/register` - Créer un compte
- `POST /api/auth/login` - Se connecter
- `GET /api/auth/me` - Profil utilisateur (protégé)

### Patients
- `GET /api/patients` - Liste paginée
- `GET /api/patients/search?keyword=ali` - Recherche
- `GET /api/patients/:id` - Détail
- `POST /api/patients` - Créer
- `PUT /api/patients/:id` - Modifier
- `DELETE /api/patients/:id` - Supprimer

### Médecins
- `GET /api/medecins` - Liste paginée
- `GET /api/medecins/search?keyword=cardio` - Recherche
- `GET /api/medecins/:id` - Détail
- `POST /api/medecins` - Créer
- `PUT /api/medecins/:id` - Modifier
- `DELETE /api/medecins/:id` - Supprimer

### Rendez-vous
- `GET /api/rdv` - Liste paginée
- `GET /api/rdv?statut=EN_ATTENTE` - Filtrer par statut
- `GET /api/rdv/:id` - Détail
- `POST /api/rdv` - Créer
- `PUT /api/rdv/:id` - Modifier
- `DELETE /api/rdv/:id` - Supprimer

### Dashboard
- `GET /api/dashboard/stats` - Statistiques

## Technologies utilisées

- **Express** : Framework web
- **Mongoose** : ORM MongoDB
- **JWT** : Authentification
- **BCrypt** : Hashage des mots de passe
- **CORS** : Communication frontend/backend
