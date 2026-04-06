const mongoose = require('mongoose');
const User = require('./models/User');
const Medecin = require('./models/Medecin');
require('dotenv').config();

/**
 * Script pour lister tous les médecins avec leurs credentials
 */

const listMedecins = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connecté à MongoDB\n');

    // Récupérer tous les utilisateurs médecins
    const usersMedecins = await User.find({ role: 'MEDECIN' }).sort({ email: 1 });
    
    // Récupérer tous les médecins
    const medecins = await Medecin.find().sort({ nom: 1, prenom: 1 });

    console.log('👨‍⚕️ LISTE DES MÉDECINS');
    console.log('═══════════════════════════════════════════════════════════════\n');

    if (usersMedecins.length === 0) {
      console.log('❌ Aucun médecin trouvé. Exécutez "npm run seed:data" d\'abord.\n');
    } else {
      console.log(`📊 Total: ${usersMedecins.length} médecins\n`);
      console.log('🔐 CREDENTIALS (Password: medecin123 pour tous)\n');
      
      usersMedecins.forEach((user, index) => {
        // Trouver le médecin correspondant
        const medecin = medecins.find(m => m.email === user.email);
        
        console.log(`${index + 1}. ${user.username}`);
        console.log(`   Email: ${user.email}`);
        console.log(`   Phone: ${user.phone}`);
        if (medecin) {
          console.log(`   Spécialité: ${medecin.specialite}`);
          console.log(`   Matricule: ${medecin.matricule}`);
        }
        console.log('');
      });

      console.log('═══════════════════════════════════════════════════════════════');
      console.log('💡 Pour te connecter, utilise:');
      console.log('   Email: (un des emails ci-dessus)');
      console.log('   Password: medecin123\n');
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Erreur:', error.message);
    process.exit(1);
  }
};

listMedecins();
