const mongoose = require('mongoose');

/**
 * Connexion à la base de données MongoDB
 * 
 * Pourquoi Mongoose ?
 * - Permet de définir des schémas (structure des données)
 * - Validation automatique des données
 * - Méthodes pratiques pour manipuler les données
 */
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    
    console.log(`✅ MongoDB connecté: ${conn.connection.host}`);
    console.log(`📊 Base de données: ${conn.connection.name}`);
  } catch (error) {
    console.error(`❌ Erreur de connexion MongoDB: ${error.message}`);
    // Arrêter l'application si la connexion échoue
    process.exit(1);
  }
};

module.exports = connectDB;
