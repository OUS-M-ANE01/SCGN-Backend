# Guide Docker - MongoDB pour le Backend

## Prérequis

Installer Docker Desktop :
- **Windows** : https://docs.docker.com/desktop/install/windows-install/
- **Linux** : https://docs.docker.com/desktop/install/linux-install/
- **Mac** : https://docs.docker.com/desktop/install/mac-install/

Vérifier l'installation :
```bash
docker --version
docker-compose --version
```

## Démarrage rapide

### 1. Démarrer MongoDB avec Docker

Dans le dossier `clinique-backend`, exécuter :

```bash
docker-compose up -d
```

**Explication** :
- `up` : démarre les conteneurs
- `-d` : mode détaché (en arrière-plan)

### 2. Vérifier que les conteneurs fonctionnent

```bash
docker-compose ps
```

Vous devriez voir :
- `clinique_mongodb` - UP
- `clinique_mongo_express` - UP

### 3. Accéder à Mongo Express (interface web)

Ouvrir dans le navigateur : **http://localhost:8081**

Credentials :
- Username : `admin`
- Password : `admin123`

Vous pouvez maintenant visualiser votre base de données graphiquement !

### 4. Démarrer le backend Node.js

Dans un autre terminal :

```bash
npm install
npm run dev
```

Le backend se connectera automatiquement à MongoDB dans Docker.

## Commandes Docker utiles

### Voir les logs MongoDB
```bash
docker-compose logs mongodb
```

### Voir les logs en temps réel
```bash
docker-compose logs -f mongodb
```

### Arrêter les conteneurs
```bash
docker-compose stop
```

### Redémarrer les conteneurs
```bash
docker-compose restart
```

### Arrêter et supprimer les conteneurs
```bash
docker-compose down
```

### Arrêter et supprimer les conteneurs + volumes (⚠️ SUPPRIME LES DONNÉES)
```bash
docker-compose down -v
```

### Entrer dans le conteneur MongoDB (shell)
```bash
docker exec -it clinique_mongodb mongosh -u admin -p admin123
```

Une fois dans le shell MongoDB :
```javascript
// Voir les bases de données
show dbs

// Utiliser la base clinique_db
use clinique_db

// Voir les collections
show collections

// Voir tous les patients
db.patients.find()

// Compter les patients
db.patients.countDocuments()

// Quitter
exit
```

## Structure des données persistées

Les données MongoDB sont stockées dans un volume Docker nommé `mongodb_data`.

Même si vous arrêtez les conteneurs avec `docker-compose down`, les données restent sauvegardées.

Pour supprimer définitivement les données :
```bash
docker-compose down -v
```

## Connexion depuis le backend

Le backend se connecte via :
```
mongodb://admin:admin123@localhost:27017/clinique_db?authSource=admin
```

**Explication de l'URL** :
- `admin:admin123` : credentials
- `localhost:27017` : hôte et port
- `clinique_db` : nom de la base de données
- `authSource=admin` : base d'authentification

## Troubleshooting

### Erreur : "Port 27017 already in use"

Un autre MongoDB tourne déjà. Arrêtez-le :

**Windows** :
```bash
net stop MongoDB
```

**Linux/Mac** :
```bash
sudo systemctl stop mongodb
```

Ou changez le port dans `docker-compose.yml` :
```yaml
ports:
  - "27018:27017"  # Utiliser le port 27018 au lieu de 27017
```

Et dans `.env` :
```
MONGODB_URI=mongodb://admin:admin123@localhost:27018/clinique_db?authSource=admin
```

### Erreur : "Cannot connect to MongoDB"

1. Vérifier que les conteneurs tournent :
```bash
docker-compose ps
```

2. Vérifier les logs :
```bash
docker-compose logs mongodb
```

3. Redémarrer les conteneurs :
```bash
docker-compose restart
```

### Réinitialiser complètement

```bash
# Arrêter et supprimer tout
docker-compose down -v

# Supprimer les images
docker rmi mongo:7.0 mongo-express:latest

# Redémarrer
docker-compose up -d
```

## Configuration sans authentification (optionnel)

Si vous voulez simplifier (développement uniquement), modifiez `docker-compose.yml` :

```yaml
mongodb:
  image: mongo:7.0
  container_name: clinique_mongodb
  restart: always
  ports:
    - "27017:27017"
  volumes:
    - mongodb_data:/data/db
  networks:
    - clinique_network
```

Et dans `.env` :
```
MONGODB_URI=mongodb://localhost:27017/clinique_db
```

## Avantages de Docker

✅ **Portable** : Fonctionne partout (Windows, Mac, Linux)  
✅ **Isolé** : N'interfère pas avec d'autres installations  
✅ **Facile** : Un seul fichier de configuration  
✅ **Reproductible** : Même environnement pour toute l'équipe  
✅ **Propre** : Suppression facile sans traces  
