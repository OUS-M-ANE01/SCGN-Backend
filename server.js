require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/database');
const User = require('./models/User');

/**
 * Initialisation de l'application Express
 */
const app = express();

/**
 * Fonction pour créer l'admin par défaut
 */
const createDefaultAdmin = async () => {
  try {
    // Vérifier si l'admin existe déjà
    const existingAdmin = await User.findOne({ username: 'admin' });
    
    if (existingAdmin) {
      console.log('ℹ️  Admin par défaut déjà existant');
      return;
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

    console.log('');
    console.log('✅ Admin par défaut créé avec succès!');
    console.log('📋 Credentials:');
    console.log('   Username: admin');
    console.log('   Email: admin@clinique.com');
    console.log('   Phone: 771234567');
    console.log('   Password: admin123');
    console.log('   Role: ADMIN');
    console.log('⚠️  IMPORTANT: Changez le mot de passe après la première connexion!');
    console.log('');
  } catch (error) {
    console.error('❌ Erreur lors de la création de l\'admin:', error.message);
  }
};

/**
 * Connexion à MongoDB et création de l'admin
 * 
 * Pourquoi en premier ?
 * - Si la connexion échoue, l'application s'arrête
 * - Pas besoin de démarrer le serveur si la BDD est inaccessible
 */
connectDB().then(() => {
  // Créer l'admin par défaut après la connexion à la DB
  createDefaultAdmin();
});

/**
 * Middlewares globaux
 */

// CORS - Permet au frontend (localhost:4200) de communiquer avec le backend
app.use(cors({
  origin: 'http://localhost:4200',
  credentials: true
}));

// Parser le JSON dans les requêtes
app.use(express.json());

// Parser les données URL-encoded
app.use(express.urlencoded({ extended: true }));

// Logger les requêtes en développement
if (process.env.NODE_ENV === 'development') {
  app.use((req, res, next) => {
    console.log(`${req.method} ${req.path}`);
    next();
  });
}

/**
 * Routes de l'API
 * 
 * Structure:
 * /api/auth/* - Authentification
 * /api/patients/* - Gestion des patients
 * /api/medecins/* - Gestion des médecins
 * /api/rdv/* - Gestion des rendez-vous
 * /api/dashboard/* - Statistiques
 */
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/patients', require('./routes/patientRoutes'));
app.use('/api/medecins', require('./routes/medecinRoutes'));
app.use('/api/rdv', require('./routes/rendezVousRoutes'));
app.use('/api/dashboard', require('./routes/dashboardRoutes'));

/**
 * Route de test
 */
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'API Clinique Médicale - Backend fonctionnel',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      patients: '/api/patients',
      medecins: '/api/medecins',
      rendezVous: '/api/rdv',
      dashboard: '/api/dashboard'
    }
  });
});

/**
 * Gestion des routes non trouvées (404)
 */
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route non trouvée'
  });
});

/**
 * Gestion globale des erreurs
 */
app.use((err, req, res, next) => {
  console.error('Erreur serveur:', err);
  res.status(500).json({
    success: false,
    message: 'Erreur interne du serveur',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

/**
 * Démarrage du serveur
 */
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log('');
  console.log('='.repeat(50));
  console.log(`🚀 Serveur démarré sur le port ${PORT}`);
  console.log(`📍 URL: http://localhost:${PORT}`);
  console.log(`🌍 Environnement: ${process.env.NODE_ENV}`);
  console.log('='.repeat(50));
  console.log('');
});
