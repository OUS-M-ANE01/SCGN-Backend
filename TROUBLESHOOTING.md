# Guide de Dépannage - Problèmes d'Authentification

## Problème: Erreur 401 (Unauthorized) lors de la connexion

### Cause Principale
Le mot de passe de l'admin était hashé deux fois:
1. Une fois dans `server.js` avec `bcrypt.hash()`
2. Une deuxième fois par le hook `pre('save')` du modèle User

Résultat: Le mot de passe stocké ne correspondait pas au mot de passe saisi.

### Solution Appliquée
✅ Suppression du double hashage dans `server.js` et `seed.js`
✅ Le modèle User gère maintenant seul le hashage via le hook `pre('save')`

---

## Étapes de Résolution

### 1. Réinitialiser l'admin
```bash
cd clinique-backend
node reset-admin.js
```

Cela va:
- Supprimer l'ancien admin (avec mot de passe double-hashé)
- Créer un nouvel admin avec le bon hashage

### 2. Créer des utilisateurs de test
```bash
node create-test-users.js
```

Cela va créer:
- 1 MEDECIN: `medecin1@clinique.com` / `medecin123`
- 1 PATIENT: `patient1@clinique.com` / `patient123`

### 3. Redémarrer le backend
```bash
npm start
```

---

## Credentials de Test

### Admin
- Email: `admin@clinique.com`
- Password: `admin123`
- Role: ADMIN

### Médecin
- Email: `medecin1@clinique.com`
- Password: `medecin123`
- Role: MEDECIN

### Patient
- Email: `patient1@clinique.com`
- Password: `patient123`
- Role: USER

---

## Vérifications

### 1. MongoDB est-il en cours d'exécution?
```bash
docker ps
```
Vous devriez voir un conteneur MongoDB sur le port 27018.

Si non:
```bash
docker-compose up -d
```

### 2. Le backend est-il connecté à MongoDB?
Vérifiez les logs du backend au démarrage:
```
✅ MongoDB connecté: localhost
📊 Base de données: clinique_db
```

### 3. L'admin existe-t-il?
```bash
node -e "
const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

mongoose.connect(process.env.MONGODB_URI).then(async () => {
  const admin = await User.findOne({ email: 'admin@clinique.com' });
  console.log('Admin:', admin ? 'Existe' : 'N\'existe pas');
  if (admin) {
    console.log('Role:', admin.role);
    console.log('Email:', admin.email);
  }
  process.exit(0);
});
"
```

### 4. Tester la connexion directement
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin@clinique.com","password":"admin123"}'
```

Réponse attendue:
```json
{
  "success": true,
  "message": "Connexion réussie",
  "data": {
    "id": "...",
    "username": "admin",
    "email": "admin@clinique.com",
    "role": "ADMIN",
    "token": "..."
  }
}
```

---

## Autres Problèmes Courants

### Erreur: "Expected property name or '}' in JSON"
**Cause**: Le JSON envoyé est malformé (guillemets échappés)
**Solution**: Vérifier que le frontend envoie du JSON valide

### Erreur: "ERR_CONNECTION_REFUSED"
**Cause**: Le backend n'est pas démarré
**Solution**: 
```bash
cd clinique-backend
npm start
```

### Erreur: "MongoDB connection failed"
**Cause**: MongoDB n'est pas démarré ou mauvaise configuration
**Solution**:
1. Vérifier que Docker est lancé
2. Démarrer MongoDB: `docker-compose up -d`
3. Vérifier `.env`: `MONGODB_URI=mongodb://admin:admin123@localhost:27018/clinique_db?authSource=admin`

---

## Commandes Utiles

### Voir tous les utilisateurs
```bash
node -e "
const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

mongoose.connect(process.env.MONGODB_URI).then(async () => {
  const users = await User.find({}, 'username email role');
  console.log('Utilisateurs:', users);
  process.exit(0);
});
"
```

### Supprimer tous les utilisateurs
```bash
node -e "
const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

mongoose.connect(process.env.MONGODB_URI).then(async () => {
  await User.deleteMany({});
  console.log('Tous les utilisateurs supprimés');
  process.exit(0);
});
"
```

### Recréer la base de données
```bash
# Supprimer tous les utilisateurs
node -e "const mongoose = require('mongoose'); const User = require('./models/User'); require('dotenv').config(); mongoose.connect(process.env.MONGODB_URI).then(async () => { await User.deleteMany({}); console.log('DB nettoyée'); process.exit(0); });"

# Recréer l'admin
node reset-admin.js

# Créer les utilisateurs de test
node create-test-users.js
```
