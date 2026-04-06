const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

/**
 * Script pour créer des utilisateurs de test
 */

const createTestUsers = async () => {
  try {
    // Connexion à MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connecté à MongoDB');

    const testUsers = [
      {
        username: 'medecin1',
        email: 'medecin1@clinique.com',
        phone: '771234568',
        password: 'medecin123',
        role: 'MEDECIN'
      },
      {
        username: 'patient1',
        email: 'patient1@clinique.com',
        phone: '771234569',
        password: 'patient123',
        role: 'USER'
      }
    ];

    console.log('');
    console.log('Création des utilisateurs de test...');
    console.log('');

    for (const userData of testUsers) {
      // Vérifier si l'utilisateur existe déjà
      const existing = await User.findOne({ email: userData.email });
      
      if (existing) {
        console.log(`⚠️  ${userData.role} ${userData.username} existe déjà`);
        continue;
      }

      // Créer l'utilisateur (le mot de passe sera hashé automatiquement)
      const user = new User(userData);
      await user.save();

      console.log(`✅ ${userData.role} créé:`);
      console.log(`   Email: ${userData.email}`);
      console.log(`   Password: ${userData.password}`);
      console.log('');
    }

    console.log('✅ Tous les utilisateurs de test ont été créés!');
    console.log('');
    console.log('📋 Récapitulatif des credentials:');
    console.log('');
    console.log('ADMIN:');
    console.log('  Email: admin@clinique.com');
    console.log('  Password: admin123');
    console.log('');
    console.log('MEDECIN:');
    console.log('  Email: medecin1@clinique.com');
    console.log('  Password: medecin123');
    console.log('');
    console.log('PATIENT:');
    console.log('  Email: patient1@clinique.com');
    console.log('  Password: patient123');
    console.log('');

    process.exit(0);
  } catch (error) {
    console.error('❌ Erreur:', error.message);
    process.exit(1);
  }
};

// Exécuter la création
createTestUsers();
