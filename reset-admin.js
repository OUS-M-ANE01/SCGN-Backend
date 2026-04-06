const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

/**
 * Script pour réinitialiser l'admin
 * Supprime l'ancien admin et en crée un nouveau avec le bon hash
 */

const resetAdmin = async () => {
  try {
    // Connexion à MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connecté à MongoDB');

    // Supprimer l'ancien admin
    const deleted = await User.deleteOne({ email: 'admin@clinique.com' });
    if (deleted.deletedCount > 0) {
      console.log('🗑️  Ancien admin supprimé');
    }

    // Créer le nouvel admin (le mot de passe sera hashé automatiquement)
    const admin = new User({
      username: 'admin',
      email: 'admin@clinique.com',
      phone: '771234567',
      password: 'admin123', // Sera hashé par le pre-save hook
      role: 'ADMIN'
    });

    await admin.save();

    console.log('');
    console.log('✅ Admin réinitialisé avec succès!');
    console.log('');
    console.log('📋 Credentials:');
    console.log('   Email: admin@clinique.com');
    console.log('   Password: admin123');
    console.log('   Role: ADMIN');
    console.log('');

    process.exit(0);
  } catch (error) {
    console.error('❌ Erreur:', error.message);
    process.exit(1);
  }
};

// Exécuter le reset
resetAdmin();
