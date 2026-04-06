const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Patient = require('./models/Patient');
const Medecin = require('./models/Medecin');
const RendezVous = require('./models/RendezVous');
require('dotenv').config();

/**
 * Script de seed pour peupler la base de données
 * avec des données sénégalaises réalistes
 */

// Noms de famille sénégalais courants
const nomsSenegalais = [
  'Diop', 'Ndiaye', 'Fall', 'Sow', 'Sy', 'Sarr', 'Diallo', 'Gueye', 
  'Mbaye', 'Diouf', 'Thiam', 'Faye', 'Ba', 'Kane', 'Cisse', 'Seck',
  'Ndoye', 'Toure', 'Sene', 'Dieng', 'Niang', 'Dieme', 'Wade', 'Samb'
];

// Prénoms sénégalais
const prenomsHommes = [
  'Mamadou', 'Moussa', 'Ibrahima', 'Abdoulaye', 'Cheikh', 'Ousmane',
  'Amadou', 'Modou', 'Saliou', 'Babacar', 'Alioune', 'Pape', 'Lamine',
  'Souleymane', 'Boubacar', 'Malick', 'Omar', 'Youssou', 'Serigne', 'Mbacke'
];

const prenomsFemmes = [
  'Fatou', 'Awa', 'Aissatou', 'Mariama', 'Khady', 'Aminata', 'Ndeye',
  'Rokhaya', 'Astou', 'Binta', 'Coumba', 'Dieynaba', 'Maimouna', 'Seynabou',
  'Yacine', 'Ndella', 'Sokhna', 'Mame', 'Ramatoulaye', 'Khadija'
];

// Spécialités médicales
const specialites = [
  'Médecine Générale',
  'Cardiologie',
  'Pédiatrie',
  'Gynécologie',
  'Dermatologie',
  'Ophtalmologie',
  'ORL',
  'Pneumologie',
  'Neurologie',
  'Rhumatologie'
];

// Motifs de consultation
const motifs = [
  'Consultation générale',
  'Contrôle de routine',
  'Douleurs abdominales',
  'Fièvre persistante',
  'Maux de tête',
  'Problèmes respiratoires',
  'Suivi de grossesse',
  'Vaccination',
  'Bilan de santé',
  'Renouvellement ordonnance',
  'Problèmes de peau',
  'Douleurs articulaires',
  'Hypertension',
  'Diabète - suivi',
  'Consultation pédiatrique'
];

// Fonction utilitaire pour générer un numéro de téléphone sénégalais
const genererTelephone = () => {
  const prefixes = ['77', '78', '76', '70', '75'];
  const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
  const numero = Math.floor(1000000 + Math.random() * 9000000);
  return `${prefix}${numero}`;
};

// Fonction pour générer un CIN sénégalais
const genererCIN = () => {
  const lettres = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const lettre1 = lettres[Math.floor(Math.random() * lettres.length)];
  const lettre2 = lettres[Math.floor(Math.random() * lettres.length)];
  const numero = Math.floor(100000 + Math.random() * 900000);
  return `${lettre1}${lettre2}${numero}`;
};

// Fonction pour générer une date aléatoire
const genererDateNaissance = () => {
  const annee = 1950 + Math.floor(Math.random() * 60); // Entre 1950 et 2010
  const mois = Math.floor(Math.random() * 12);
  const jour = 1 + Math.floor(Math.random() * 28);
  return new Date(annee, mois, jour);
};

// Fonction pour générer une date de RDV
const genererDateRDV = (joursOffset) => {
  const date = new Date();
  date.setDate(date.getDate() + joursOffset);
  date.setHours(8 + Math.floor(Math.random() * 9), [0, 15, 30, 45][Math.floor(Math.random() * 4)], 0);
  return date;
};

const seedDatabase = async () => {
  try {
    console.log('🚀 Démarrage du seed...\n');

    // Connexion à MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connecté à MongoDB\n');

    // Nettoyer la base de données (sauf l'admin)
    console.log('🧹 Nettoyage de la base de données...');
    await User.deleteMany({ role: { $ne: 'ADMIN' } }); // Garder seulement l'admin
    await Patient.deleteMany({});
    await Medecin.deleteMany({});
    await RendezVous.deleteMany({});
    console.log('✅ Base nettoyée\n');

    // 1. Vérifier que l'admin existe
    console.log('👤 Vérification de l\'admin...');
    const existingAdmin = await User.findOne({ email: 'admin@clinique.com' });
    if (!existingAdmin) {
      await User.create({
        username: 'admin',
        email: 'admin@clinique.com',
        phone: '771234567',
        password: 'admin123', // Le middleware pre-save va le hasher
        role: 'ADMIN'
      });
      console.log('✅ Admin créé (email: admin@clinique.com, password: admin123)\n');
    } else {
      console.log('ℹ️  Admin existe déjà\n');
    }

    // 2. Créer des médecins (avec comptes utilisateurs)
    console.log('👨‍⚕️ Création des médecins...');
    const medecins = [];
    
    for (let i = 0; i < 15; i++) {
      const sexe = Math.random() > 0.3 ? 'M' : 'F';
      const prenom = sexe === 'M' 
        ? prenomsHommes[Math.floor(Math.random() * prenomsHommes.length)]
        : prenomsFemmes[Math.floor(Math.random() * prenomsFemmes.length)];
      const nom = nomsSenegalais[Math.floor(Math.random() * nomsSenegalais.length)];
      const specialite = specialites[Math.floor(Math.random() * specialites.length)];
      const email = `${prenom.toLowerCase()}.${nom.toLowerCase()}${i}@clinique.sn`;
      const telephone = genererTelephone();
      
      // NOUVEAU: Créer d'abord le compte utilisateur
      const userMedecin = await User.create({
        username: `${prenom.toLowerCase()}.${nom.toLowerCase()}${i}`,
        email,
        phone: telephone,
        password: 'medecin123', // Le middleware pre-save va le hasher
        role: 'MEDECIN'
      });

      // Créer le médecin avec la référence au user
      const medecin = await Medecin.create({
        nom,
        prenom,
        specialite,
        email,
        telephone,
        matricule: `MED${String(i + 1).padStart(4, '0')}`,
        disponible: Math.random() > 0.1, // 90% disponibles
        userId: userMedecin._id // NOUVEAU: Lier au compte user
      });
      medecins.push(medecin);
    }
    console.log(`✅ ${medecins.length} médecins créés (avec comptes utilisateurs)\n`);

    // 3. Créer des patients
    console.log('🏥 Création des patients...');
    const patients = [];
    for (let i = 0; i < 50; i++) {
      const sexe = Math.random() > 0.5 ? 'M' : 'F';
      const prenom = sexe === 'M'
        ? prenomsHommes[Math.floor(Math.random() * prenomsHommes.length)]
        : prenomsFemmes[Math.floor(Math.random() * prenomsFemmes.length)];
      const nom = nomsSenegalais[Math.floor(Math.random() * nomsSenegalais.length)];
      
      const groupesSanguins = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
      const antecedentsPossibles = [
        '',
        'Hypertension',
        'Diabète type 2',
        'Asthme',
        'Allergies alimentaires',
        'Aucun antécédent particulier'
      ];

      const patient = await Patient.create({
        nom,
        prenom,
        dateNaissance: genererDateNaissance(),
        cin: genererCIN(),
        email: `${prenom.toLowerCase()}.${nom.toLowerCase()}${i}@email.sn`,
        telephone: genererTelephone(),
        sexe,
        groupeSanguin: groupesSanguins[Math.floor(Math.random() * groupesSanguins.length)],
        antecedents: antecedentsPossibles[Math.floor(Math.random() * antecedentsPossibles.length)],
        medecinTraitant: medecins[Math.floor(Math.random() * medecins.length)]._id // NOUVEAU: Assigner un médecin
      });
      patients.push(patient);
    }
    console.log(`✅ ${patients.length} patients créés\n`);

    // 4. Créer des rendez-vous
    console.log('📅 Création des rendez-vous...');
    const statuts = ['EN_ATTENTE', 'CONFIRME', 'ANNULE', 'TERMINE'];
    const rendezVous = [];

    // RDV passés (terminés ou annulés)
    for (let i = 0; i < 30; i++) {
      const rdv = await RendezVous.create({
        dateHeure: genererDateRDV(-30 + i), // 30 derniers jours
        statut: Math.random() > 0.2 ? 'TERMINE' : 'ANNULE',
        motif: motifs[Math.floor(Math.random() * motifs.length)],
        notes: Math.random() > 0.5 ? 'Consultation effectuée sans complications' : '',
        patientId: patients[Math.floor(Math.random() * patients.length)]._id,
        medecinId: medecins[Math.floor(Math.random() * medecins.length)]._id
      });
      rendezVous.push(rdv);
    }

    // RDV aujourd'hui
    for (let i = 0; i < 8; i++) {
      const rdv = await RendezVous.create({
        dateHeure: genererDateRDV(0), // Aujourd'hui
        statut: ['EN_ATTENTE', 'CONFIRME'][Math.floor(Math.random() * 2)],
        motif: motifs[Math.floor(Math.random() * motifs.length)],
        notes: '',
        patientId: patients[Math.floor(Math.random() * patients.length)]._id,
        medecinId: medecins[Math.floor(Math.random() * medecins.length)]._id
      });
      rendezVous.push(rdv);
    }

    // RDV futurs (7 prochains jours)
    for (let i = 1; i <= 25; i++) {
      const rdv = await RendezVous.create({
        dateHeure: genererDateRDV(Math.floor(Math.random() * 7) + 1), // 1-7 jours
        statut: Math.random() > 0.3 ? 'CONFIRME' : 'EN_ATTENTE',
        motif: motifs[Math.floor(Math.random() * motifs.length)],
        notes: '',
        patientId: patients[Math.floor(Math.random() * patients.length)]._id,
        medecinId: medecins[Math.floor(Math.random() * medecins.length)]._id
      });
      rendezVous.push(rdv);
    }

    console.log(`✅ ${rendezVous.length} rendez-vous créés\n`);

    // Résumé
    console.log('📊 RÉSUMÉ DU SEED');
    console.log('═══════════════════════════════════════');
    console.log(`👤 Admin: 1`);
    console.log(`👨‍⚕️ Médecins: ${medecins.length} (avec comptes utilisateurs)`);
    console.log(`🏥 Patients: ${patients.length}`);
    console.log(`📅 Rendez-vous: ${rendezVous.length}`);
    console.log('═══════════════════════════════════════\n');

    console.log('🎉 Seed terminé avec succès!\n');
    console.log('📋 Credentials:');
    console.log('   Admin:');
    console.log('     Email: admin@clinique.com');
    console.log('     Password: admin123');
    console.log('');
    console.log('   Médecins (tous):');
    console.log('     Email: voir dans la base (ex: mamadou.diop0@clinique.sn)');
    console.log('     Password: medecin123');
    console.log('');
    console.log('💡 Astuce: Consultez la base pour voir les emails des médecins\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Erreur lors du seed:', error.message);
    console.error(error);
    process.exit(1);
  }
};

// Exécuter le seed
seedDatabase();
