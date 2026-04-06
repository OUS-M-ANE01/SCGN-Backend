const { hasPermission } = require('../config/permissions');
const Patient = require('../models/Patient');
const Medecin = require('../models/Medecin');
const RendezVous = require('../models/RendezVous');

/**
 * Middleware pour vérifier les permissions basées sur le rôle
 * 
 * @param {string} resource - La ressource (patients, medecins, rdv)
 * @param {string} action - L'action (create, read, update, delete)
 */
const checkPermission = (resource, action) => {
  return (req, res, next) => {
    const userRole = req.user.role;
    
    if (!hasPermission(userRole, resource, action)) {
      return res.status(403).json({
        success: false,
        message: `Accès refusé: Le rôle ${userRole} ne peut pas effectuer l'action "${action}" sur "${resource}"`
      });
    }
    
    next();
  };
};

/**
 * Middleware pour vérifier la propriété d'une ressource
 * Vérifie que l'utilisateur a le droit d'accéder à cette ressource spécifique
 * 
 * @param {string} modelName - Le nom du modèle (Patient, Medecin, RendezVous)
 */
const checkOwnership = (modelName) => {
  return async (req, res, next) => {
    try {
      const resourceId = req.params.id;
      
      // Admin peut tout faire
      if (req.user.role === 'ADMIN') {
        return next();
      }
      
      let resource;
      let isOwner = false;
      
      // Récupérer la ressource selon le modèle
      switch (modelName) {
        case 'Patient':
          resource = await Patient.findById(resourceId);
          if (!resource) {
            return res.status(404).json({
              success: false,
              message: 'Patient non trouvé'
            });
          }
          
          // Un médecin peut accéder à ses patients
          if (req.user.role === 'MEDECIN') {
            // Récupérer le medecinId depuis le profil médecin
            const medecin = await Medecin.findOne({ userId: req.user.id });
            isOwner = resource.medecinTraitant?.toString() === medecin?._id.toString();
          }
          
          // Un patient peut accéder à son propre profil
          if (req.user.role === 'USER') {
            isOwner = resource.userId?.toString() === req.user.id;
          }
          break;
          
        case 'Medecin':
          resource = await Medecin.findById(resourceId);
          if (!resource) {
            return res.status(404).json({
              success: false,
              message: 'Médecin non trouvé'
            });
          }
          
          // Un médecin peut accéder à son propre profil
          if (req.user.role === 'MEDECIN') {
            isOwner = resource.userId?.toString() === req.user.id;
          }
          break;
          
        case 'RendezVous':
          resource = await RendezVous.findById(resourceId)
            .populate('patientId')
            .populate('medecinId');
            
          if (!resource) {
            return res.status(404).json({
              success: false,
              message: 'Rendez-vous non trouvé'
            });
          }
          
          // Un médecin peut accéder aux RDV où il est le médecin
          if (req.user.role === 'MEDECIN') {
            const medecin = await Medecin.findOne({ userId: req.user.id });
            isOwner = resource.medecinId?._id.toString() === medecin?._id.toString();
          }
          
          // Un patient peut accéder à ses propres RDV
          if (req.user.role === 'USER') {
            isOwner = resource.patientId?.userId?.toString() === req.user.id;
          }
          break;
          
        default:
          return res.status(400).json({
            success: false,
            message: 'Modèle non reconnu'
          });
      }
      
      if (!isOwner) {
        return res.status(403).json({
          success: false,
          message: 'Vous n\'êtes pas autorisé à accéder à cette ressource'
        });
      }
      
      // Attacher la ressource à req pour éviter une nouvelle requête
      req.resource = resource;
      next();
      
    } catch (error) {
      console.error('Erreur checkOwnership:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur lors de la vérification des permissions',
        error: error.message
      });
    }
  };
};

/**
 * Middleware pour vérifier que l'utilisateur est admin
 */
const requireAdmin = (req, res, next) => {
  if (req.user.role !== 'ADMIN') {
    return res.status(403).json({
      success: false,
      message: 'Accès réservé aux administrateurs'
    });
  }
  next();
};

/**
 * Middleware pour vérifier que l'utilisateur est médecin ou admin
 */
const requireMedecinOrAdmin = (req, res, next) => {
  if (req.user.role !== 'ADMIN' && req.user.role !== 'MEDECIN') {
    return res.status(403).json({
      success: false,
      message: 'Accès réservé aux médecins et administrateurs'
    });
  }
  next();
};

module.exports = {
  checkPermission,
  checkOwnership,
  requireAdmin,
  requireMedecinOrAdmin
};
