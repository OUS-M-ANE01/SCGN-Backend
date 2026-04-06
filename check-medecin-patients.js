/**
 * Script pour vérifier les assignations médecin-patients
 * 
 * Usage: node check-medecin-patients.js
 */

const mongoose = require('mongoose');
require('dotenv').config();

const Patient = require('./models/Patient');
const Medecin = require('./models/Medecin');
const User = require('./models/User');

async function checkAssignations() {
  try {
    console.log('🔍 Vérification des assignations médecin-patients...\n');

    // Connexion à MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connecté à MongoDB\n');

    // 1. Compter les patients par médecin
    console.log('📊 PATIENTS PAR MÉDECIN');
    console.log('═══════════════════════════════════════\n');

    const patientsByMedecin = await Patient.aggregate([
      { $match: { medecinTraitant: { $exists: true, $ne: null } } },
      {
        $lookup: {
          from: 'medecins',
          localField: 'medecinTraitant',
          foreignField: '_id',
          as: 'medecin'
        }
      },
      { $unwind: '$medecin' },
      {
        $group: {
          _id: '$medecinTraitant',
          count: { $sum: 1 },
          medecinNom: { $first: '$medecin.nom' },
          medecinPrenom: { $first: '$medecin.prenom' },
          specialite: { $first: '$medecin.specialite' }
        }
      },
      { $sort: { count: -1 } }
    ]);

    if (patientsByMedecin.length === 0) {
      console.log('⚠️  Aucun patient assigné à un médecin!\n');
      console.log('💡 Exécutez: npm run seed:data\n');
    } else {
      patientsByMedecin.forEach((item, index) => {
        console.log(`${index + 1}. Dr. ${item.medecinPrenom} ${item.medecinNom}`);
        console.log(`   Spécialité: ${item.specialite}`);
        console.log(`   Patients: ${item.count}`);
        console.log('');
      });
    }

    // 2. Compter les patients sans médecin
    const patientsSansMedecin = await Patient.countDocuments({
      $or: [
        { medecinTraitant: null },
        { medecinTraitant: { $exists: false } }
      ]
    });

    console.log('═══════════════════════════════════════');
    console.log(`📋 Patients sans médecin: ${patientsSansMedecin}`);
    console.log(`📋 Patients avec médecin: ${patientsByMedecin.reduce((sum, item) => sum + item.count, 0)}`);
    console.log(`📋 Total patients: ${await Patient.countDocuments()}`);
    console.log('═══════════════════════════════════════\n');

    // 3. Afficher les credentials d'un médecin avec des patients
    if (patientsByMedecin.length > 0) {
      console.log('🔑 CREDENTIALS POUR TEST');
      console.log('═══════════════════════════════════════\n');

      const medecinAvecPatients = patientsByMedecin[0];
      const medecin = await Medecin.findById(medecinAvecPatients._id).populate('userId');

      if (medecin && medecin.userId) {
        console.log(`Médecin: Dr. ${medecin.prenom} ${medecin.nom}`);
        console.log(`Spécialité: ${medecin.specialite}`);
        console.log(`Patients assignés: ${medecinAvecPatients.count}`);
        console.log(`\nEmail: ${medecin.userId.email}`);
        console.log(`Password: medecin123`);
        console.log('\n💡 Utilisez ces credentials pour tester le dashboard médecin');
        console.log(`   Le dashboard devrait afficher: ${medecinAvecPatients.count} patients\n`);
      }
    }

    console.log('✅ Vérification terminée!\n');
    process.exit(0);
  } catch (error) {
    console.error('❌ Erreur:', error.message);
    process.exit(1);
  }
}

checkAssignations();
