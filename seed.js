const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
require('dotenv').config();

/**
 * Script de seed pour créer un admin par défaut
 * 
 * Credentials par défaut:
 * - Username: admin
 * - Email: admin@clinique.com
 * - Password: admin123
 * - Role: ADMIN
 */

const seedAdmin = async () => {
  try {
    // Connexion à MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connecté à MongoDB');

    // Vérifier si l'admin existe déjà
    const existingAdmin = await User.findOne({ username: 'admin' });
    
    if (existingAdmin) {
      console.log('ℹ️  Un admin existe déjà');
      console.log('   Username:', existingAdmin.username);
      console.log('   Email:', existingAdmin.email);
      process.exit(0);
    }

    // Créer l'admin par défaut (le mot de passe sera hashé automatiquement par le pre-save hook)
    const admin = new User({
      username: 'admin',
      email: 'admin@clinique.com',
      phone: '771234567',
      password: 'admin123', // Pas de hash ici, le model s'en charge
      role: 'ADMIN'
    });

    await admin.save();

    console.log('✅ Admin créé avec succès!');
    console.log('');
    console.log('📋 Credentials:');
    console.log('   Username: admin');
    console.log('   Email: admin@clinique.com');
    console.log('   Phone: 771234567');
    console.log('   Password: admin123');
    console.log('   Role: ADMIN');
    console.log('');
    console.log('⚠️  IMPORTANT: Changez le mot de passe après la première connexion!');

    process.exit(0);
  } catch (error) {
    console.error('❌ Erreur lors de la création de l\'admin:', error.message);
    process.exit(1);
  }
};

// Exécuter le seed
seedAdmin();
