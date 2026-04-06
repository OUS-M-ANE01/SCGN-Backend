const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

/**
 * Schéma User - Représente un utilisateur du système
 * 
 * Pourquoi un schéma ?
 * - Définit la structure des données (comme une classe)
 * - Valide automatiquement les données avant l'enregistrement
 * - Permet d'ajouter des méthodes personnalisées
 */
const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: [true, 'Le nom d\'utilisateur est requis'],
    unique: true,
    trim: true,
    minlength: [3, 'Le nom d\'utilisateur doit contenir au moins 3 caractères']
  },
  email: {
    type: String,
    required: [true, 'L\'email est requis'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Email invalide']
  },
  phone: {
    type: String,
    required: [true, 'Le numéro de téléphone est requis'],
    trim: true,
    match: [/^[0-9]{9,15}$/, 'Numéro de téléphone invalide (9-15 chiffres)']
  },
  password: {
    type: String,
    required: [true, 'Le mot de passe est requis'],
    minlength: [6, 'Le mot de passe doit contenir au moins 6 caractères'],
    select: false // Ne pas retourner le mot de passe par défaut dans les requêtes
  },
  role: {
    type: String,
    enum: ['ADMIN', 'USER', 'MEDECIN'],
    default: 'USER'
  }
}, {
  timestamps: true // Ajoute automatiquement createdAt et updatedAt
});

/**
 * Middleware pre-save : Hash le mot de passe avant de sauvegarder
 * 
 * Pourquoi hasher ?
 * - SÉCURITÉ : Ne jamais stocker les mots de passe en clair
 * - Si la base est compromise, les mots de passe restent protégés
 * - BCrypt est un algorithme de hashage sécurisé (lent = difficile à craquer)
 */
userSchema.pre('save', async function(next) {
  // Si le mot de passe n'a pas été modifié, passer au suivant
  if (!this.isModified('password')) {
    return next();
  }
  
  // Générer un "salt" (sel) pour rendre le hash unique
  const salt = await bcrypt.genSalt(10);
  
  // Hasher le mot de passe
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

/**
 * Méthode pour comparer le mot de passe saisi avec le hash stocké
 * 
 * Utilisation : await user.comparePassword('motdepasse123')
 */
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
