const express = require('express');
const router = express.Router();
const {
  getMedecins,
  searchMedecins,
  getMedecinById,
  createMedecin,
  updateMedecin,
  deleteMedecin
} = require('../controllers/medecinController');
const { protect } = require('../middleware/auth');
const { checkPermission, requireAdmin } = require('../middleware/authorize');

/**
 * Routes Médecins avec contrôle d'accès par rôle
 */

// Lecture: Tous les utilisateurs connectés
router.get('/', protect, checkPermission('medecins', 'read'), getMedecins);
router.get('/search', protect, checkPermission('medecins', 'read'), searchMedecins);
router.get('/:id', protect, checkPermission('medecins', 'read'), getMedecinById);

// Création, Modification, Suppression: Admin uniquement
router.post('/', protect, checkPermission('medecins', 'create'), requireAdmin, createMedecin);
router.put('/:id', protect, checkPermission('medecins', 'update'), requireAdmin, updateMedecin);
router.delete('/:id', protect, checkPermission('medecins', 'delete'), requireAdmin, deleteMedecin);

module.exports = router;
