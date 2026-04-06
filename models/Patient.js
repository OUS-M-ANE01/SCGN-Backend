const mongoose = require('mongoose');

/**
 * Schéma Patient - Représente un patient de la clinique
 * 
 * Contient toutes les informations médicales et personnelles
 */
const patientSchema = new mongoose.Schema({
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
  dateNaissance: {
    type: Date,
    required: [true, 'La date de naissance est requise']
  },
  cin: {
    type: String,
    required: [true, 'Le CIN est requis'],
    unique: true,
    trim: true
  },
  email: {
    type: String,
    required: [true, 'L\'email est requis'],
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Email invalide']
  },
  telephone: {
    type: String,
    required: [true, 'Le téléphone est requis'],
    trim: true
  },
  sexe: {
    type: String,
    enum: ['M', 'F'],
    required: [true, 'Le sexe est requis']
  },
  groupeSanguin: {
    type: String,
    enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
    required: false
  },
  antecedents: {
    type: String,
    default: ''
  },
  
  // Relations
  medecinTraitant: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Medecin',
    required: false
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false // Si le patient a un compte utilisateur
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
 * Index pour améliorer les performances de recherche
 */
patientSchema.index({ nom: 1, prenom: 1 });
patientSchema.index({ medecinTraitant: 1 });
patientSchema.index({ userId: 1 });
patientSchema.index({ deletedAt: 1 });

/**
 * Méthode pour soft delete (suppression logique)
 */
patientSchema.methods.softDelete = function(userId) {
  this.deletedAt = new Date();
  this.deletedBy = userId;
  return this.save();
};

/**
 * Query helper pour exclure les patients supprimés
 */
patientSchema.query.notDeleted = function() {
  return this.where({ deletedAt: null });
};

module.exports = mongoose.model('Patient', patientSchema);
