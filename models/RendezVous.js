const mongoose = require('mongoose');

/**
 * Schéma RendezVous - Représente un rendez-vous médical
 * 
 * Relation :
 * - Un rendez-vous appartient à UN patient (patientId)
 * - Un rendez-vous appartient à UN médecin (medecinId)
 */
const rendezVousSchema = new mongoose.Schema({
  dateHeure: {
    type: Date,
    required: [true, 'La date et l\'heure sont requises']
  },
  statut: {
    type: String,
    enum: ['EN_ATTENTE', 'CONFIRME', 'ANNULE', 'TERMINE'],
    default: 'EN_ATTENTE'
  },
  motif: {
    type: String,
    required: [true, 'Le motif est requis'],
    trim: true
  },
  notes: {
    type: String,
    default: ''
  },
  // Référence vers le patient (relation)
  patientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Patient', // Nom du modèle référencé
    required: [true, 'Le patient est requis']
  },
  // Référence vers le médecin (relation)
  medecinId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Medecin',
    required: [true, 'Le médecin est requis']
  },
  
  // Audit Trail
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

/**
 * Index pour filtrer par statut, date, patient, médecin
 */
rendezVousSchema.index({ statut: 1 });
rendezVousSchema.index({ dateHeure: 1 });
rendezVousSchema.index({ patientId: 1 });
rendezVousSchema.index({ medecinId: 1 });

module.exports = mongoose.model('RendezVous', rendezVousSchema);
