const mongoose = require('mongoose');

/**
 * Schéma Medecin - Représente un médecin de la clinique
 */
const medecinSchema = new mongoose.Schema({
  nom: {
    type: String,
    required: [true, 'Le nom est requis'],
    trim: true
  },
  prenom: {
    type: String,
    required: [true, 'Le prénom est requis'],
    trim: true
  },
  specialite: {
    type: String,
    required: [true, 'La spécialité est requise'],
    trim: true,
    // Exemples: Cardiologie, Pédiatrie, Dermatologie, etc.
  },
  email: {
    type: String,
    required: [true, 'L\'email est requis'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Email invalide']
  },
  telephone: {
    type: String,
    required: [true, 'Le téléphone est requis'],
    trim: true
  },
  matricule: {
    type: String,
    required: [true, 'Le matricule est requis'],
    unique: true,
    trim: true
  },
  disponible: {
    type: Boolean,
    default: true
  },
  
  // Relation avec User
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false // Sera requis après migration
  },
  
  // Audit Trail
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  deletedAt: {
    type: Date,
    default: null
  },
  deletedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

/**
 * Index pour optimiser les recherches
 */
medecinSchema.index({ specialite: 1 });
medecinSchema.index({ userId: 1 });
medecinSchema.index({ deletedAt: 1 });

/**
 * Méthode pour soft delete
 */
medecinSchema.methods.softDelete = function(userId) {
  this.deletedAt = new Date();
  this.deletedBy = userId;
  return this.save();
};

/**
 * Query helper pour exclure les médecins supprimés
 */
medecinSchema.query.notDeleted = function() {
  return this.where({ deletedAt: null });
};

module.exports = mongoose.model('Medecin', medecinSchema);
