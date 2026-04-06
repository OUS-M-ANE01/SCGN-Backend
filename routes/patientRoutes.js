const express = require('express');
const router = express.Router();
const {
  getPatients,
  searchPatients,
  getPatientById,
  createPatient,
  updatePatient,
  deletePatient
} = require('../controllers/patientController');
const { protect } = require('../middleware/auth');
const { checkPermission, checkOwnership, requireMedecinOrAdmin } = require('../middleware/authorize');

/**
 * Routes Patients avec contrôle d'accès par rôle
 */

// Lecture: Tous les utilisateurs connectés (filtrés par rôle dans le controller)
router.get('/', protect, checkPermission('patients', 'read'), getPatients);
router.get('/search', protect, checkPermission('patients', 'read'), searchPatients);
router.get('/:id', protect, checkPermission('patients', 'read'), checkOwnership('Patient'), getPatientById);

// Création: Admin et Médecin uniquement
router.post('/', protect, checkPermission('patients', 'create'), requireMedecinOrAdmin, createPatient);

// Modification: Admin et Médecin (son patient uniquement)
router.put('/:id', 
  protect, 
  checkPermission('patients', 'update'),
  checkOwnership('Patient'),
  updatePatient
);

// Suppression: Admin uniquement
router.delete('/:id', 
  protect, 
  checkPermission('patients', 'delete'),
  deletePatient
);

module.exports = router;
