const express = require('express');
const router = express.Router();
const {
  getRendezVous,
  getRendezVousById,
  createRendezVous,
  updateRendezVous,
  deleteRendezVous
} = require('../controllers/rendezVousController');
const { protect } = require('../middleware/auth');
const { checkPermission, checkOwnership } = require('../middleware/authorize');

/**
 * Routes Rendez-vous avec contrôle d'accès par rôle
 */

// Lecture: Tous (filtrés par rôle dans le controller)
router.get('/', protect, checkPermission('rdv', 'read'), getRendezVous);
router.get('/:id', 
  protect, 
  checkPermission('rdv', 'read'),
  checkOwnership('RendezVous'),
  getRendezVousById
);

// Création: Tous les utilisateurs connectés
router.post('/', protect, checkPermission('rdv', 'create'), createRendezVous);

// Modification: Vérifier la propriété (médecin ou patient concerné)
router.put('/:id', 
  protect, 
  checkPermission('rdv', 'update'),
  checkOwnership('RendezVous'),
  updateRendezVous
);

// Suppression: Admin ou propriétaire
router.delete('/:id', 
  protect, 
  checkPermission('rdv', 'delete'),
  checkOwnership('RendezVous'),
  deleteRendezVous
);

module.exports = router;
