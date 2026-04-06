const mongoose = require('mongoose');
const User = require('./models/User');
const Medecin = require('./models/Medecin');
const Patient = require('./models/Patient');
require('dotenv').config();

/**
 * Script de test rapide pour vérifier les permissions
 */

const testPermissions = async () => {
  try {
    console.log('🧪 Test des permissions...\n');

    // Connexion à MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connecté à MongoDB\n');

    // 1. Vérifier l'admin
    const admin = await User.findOne({ email: 'admin@clinique.com' });
    console.log('👤 Admin:', admin ? `✅ ${admin.email} (${admin.role})` : '❌ Non trouvé');

    // 2. Compter les médecins
    const medecinCount = await Medecin.countDocuments({ deletedAt: null });
    console.log(`👨‍⚕️ Médecins actifs: ${medecinCount}`);

    // 3. Compter les médecins avec userId
    const medecinsWithUser = await Medecin.countDocuments({ 
      deletedAt: null,
      userId: { $exists: true, $ne: null }
    });
    console.log(`   - Avec compte user: ${medecinsWithUser}`);

    // 4. Compter les patients
    const patientCount = await Patient.countDocuments({ deletedAt: null });
    console.log(`🏥 Patients actifs: ${patientCount}`);

    // 5. Compter les patients avec médecin traitant
    const patientsWithMedecin = await Patient.countDocuments({
      deletedAt: null,
      medecinTraitant: { $exists: true, $ne: null }
    });
    console.log(`   - Avec médecin traitant: ${patientsWithMedecin}`);

    // 6. Lister quelques médecins avec leur user
    console.log('\n📋 Exemples de médecins:');
    const medecins = await Medecin.find({ deletedAt: null })
      .populate('userId', 'email role')
      .limit(3);
    
    medecins.forEach((m, i) => {
      console.log(`   ${i + 1}. Dr. ${m.prenom} ${m.nom} (${m.specialite})`);
      console.log(`      Email: ${m.email}`);
      console.log(`      User: ${m.userId ? m.userId.email : '❌ Pas de compte'}`);
    });

    // 7. Lister quelques patients avec leur médecin
    console.log('\n📋 Exemples de patients:');
    const patients = await Patient.find({ deletedAt: null })
      .populate('medecinTraitant', 'nom prenom specialite')
      .limit(3);
    
    patients.forEach((p, i) => {
      console.log(`   ${i + 1}. ${p.prenom} ${p.nom}`);
      console.log(`      Médecin: ${p.medecinTraitant ? `Dr. ${p.medecinTraitant.prenom} ${p.medecinTraitant.nom}` : '❌ Pas de médecin'}`);
    });

    console.log('\n✅ Test terminé!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Erreur:', error.message);
    console.error(error);
    process.exit(1);
  }
};

testPermissions();
