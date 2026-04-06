const RendezVous = require('../models/RendezVous');
const Medecin = require('../models/Medecin');
const Patient = require('../models/Patient');

/**
 * @route   GET /api/rdv
 * @desc    Récupérer tous les rendez-vous avec pagination, filtres et filtrage par rôle
 * @access  Private
 */
exports.getRendezVous = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 0;
    const size = parseInt(req.query.size) || 10;
    const skip = page * size;

    // Construire les filtres dynamiquement
    const filters = {};
    if (req.query.statut) filters.statut = req.query.statut;
    if (req.query.medecinId) filters.medecinId = req.query.medecinId;
    if (req.query.patientId) filters.patientId = req.query.patientId;

    // NOUVEAU: Filtrage par rôle
    if (req.user.role === 'MEDECIN') {
      // Un médecin voit uniquement ses rendez-vous
      const medecin = await Medecin.findOne({ userId: req.user.id });
      if (medecin) {
        filters.medecinId = medecin._id;
      } else {
        return res.status(200).json({
          success: true,
          data: {
            content: [],
            totalElements: 0,
            totalPages: 0,
            currentPage: page,
            size: size
          }
        });
      }
    } else if (req.user.role === 'USER') {
      // Un patient voit uniquement ses rendez-vous
      const patient = await Patient.findOne({ userId: req.user.id });
      if (patient) {
        filters.patientId = patient._id;
      } else {
        return res.status(200).json({
          success: true,
          data: {
            content: [],
            totalElements: 0,
            totalPages: 0,
            currentPage: page,
            size: size
          }
        });
      }
    }
    // Admin voit tout

    const rendezVous = await RendezVous.find(filters)
      .populate('patientId', 'nom prenom email telephone')
      .populate('medecinId', 'nom prenom specialite')
      .populate({ path: 'createdBy', select: 'username email', strictPopulate: false })
      .sort({ dateHeure: -1 })
      .skip(skip)
      .limit(size);

    const total = await RendezVous.countDocuments(filters);

    res.status(200).json({
      success: true,
      data: {
        content: rendezVous,
        totalElements: total,
        totalPages: Math.ceil(total / size),
        currentPage: page,
        size: size
      }
    });
  } catch (error) {
    console.error('Erreur getRendezVous:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des rendez-vous',
      error: error.message
    });
  }
};

/**
 * @route   GET /api/rdv/:id
 * @desc    Récupérer un rendez-vous par ID
 * @access  Private
 */
exports.getRendezVousById = async (req, res) => {
  try {
    // Si checkOwnership a déjà récupéré la ressource, l'utiliser
    let rendezVous = req.resource;
    
    if (!rendezVous) {
      rendezVous = await RendezVous.findById(req.params.id)
        .populate('patientId')
        .populate('medecinId')
        .populate({ path: 'createdBy', select: 'username email', strictPopulate: false })
        .populate({ path: 'updatedBy', select: 'username email', strictPopulate: false });
    }

    if (!rendezVous) {
      return res.status(404).json({
        success: false,
        message: 'Rendez-vous non trouvé'
      });
    }

    res.status(200).json({
      success: true,
      data: rendezVous
    });
  } catch (error) {
    console.error('Erreur getRendezVousById:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération du rendez-vous',
      error: error.message
    });
  }
};

/**
 * @route   POST /api/rdv
 * @desc    Créer un nouveau rendez-vous
 * @access  Private
 */
exports.createRendezVous = async (req, res) => {
  try {
    // NOUVEAU: Ajouter l'audit trail
    const rdvData = {
      ...req.body,
      createdBy: req.user.id
    };

    // Si c'est un patient qui crée, l'assigner automatiquement
    if (req.user.role === 'USER') {
      const patient = await Patient.findOne({ userId: req.user.id });
      if (patient) {
        rdvData.patientId = patient._id;
      }
    }

    // Vérifier que le médecin existe et est disponible
    const medecin = await Medecin.findById(rdvData.medecinId);
    if (!medecin) {
      return res.status(404).json({
        success: false,
        message: 'Médecin non trouvé'
      });
    }

    if (!medecin.disponible) {
      return res.status(400).json({
        success: false,
        message: 'Ce médecin n\'est pas disponible actuellement'
      });
    }

    // Vérifier que le patient existe
    const patient = await Patient.findById(rdvData.patientId);
    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient non trouvé'
      });
    }

    const rendezVous = await RendezVous.create(rdvData);

    // Récupérer le rendez-vous avec les infos complètes
    const populatedRdv = await RendezVous.findById(rendezVous._id)
      .populate('patientId')
      .populate('medecinId')
      .populate({ path: 'createdBy', select: 'username email', strictPopulate: false });

    res.status(201).json({
      success: true,
      message: 'Rendez-vous créé avec succès',
      data: populatedRdv
    });
  } catch (error) {
    console.error('Erreur createRendezVous:', error);
    
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: 'Données invalides',
        error: error.message
      });
    }

    res.status(500).json({
      success: false,
      message: 'Erreur lors de la création du rendez-vous',
      error: error.message
    });
  }
};

/**
 * @route   PUT /api/rdv/:id
 * @desc    Mettre à jour un rendez-vous
 * @access  Private (Propriétaire uniquement)
 */
exports.updateRendezVous = async (req, res) => {
  try {
    // NOUVEAU: Ajouter l'audit trail
    const updateData = {
      ...req.body,
      updatedBy: req.user.id
    };

    // Empêcher la modification de certains champs sensibles
    delete updateData.createdBy;
    delete updateData.patientId; // Ne pas permettre de changer le patient
    delete updateData.medecinId; // Ne pas permettre de changer le médecin

    const rendezVous = await RendezVous.findByIdAndUpdate(
      req.params.id,
      updateData,
      {
        new: true,
        runValidators: true
      }
    )
      .populate('patientId')
      .populate('medecinId')
      .populate({ path: 'updatedBy', select: 'username email', strictPopulate: false });

    if (!rendezVous) {
      return res.status(404).json({
        success: false,
        message: 'Rendez-vous non trouvé'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Rendez-vous mis à jour avec succès',
      data: rendezVous
    });
  } catch (error) {
    console.error('Erreur updateRendezVous:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour du rendez-vous',
      error: error.message
    });
  }
};

/**
 * @route   DELETE /api/rdv/:id
 * @desc    Supprimer un rendez-vous
 * @access  Private (Admin ou propriétaire)
 */
exports.deleteRendezVous = async (req, res) => {
  try {
    const rendezVous = await RendezVous.findByIdAndDelete(req.params.id);

    if (!rendezVous) {
      return res.status(404).json({
        success: false,
        message: 'Rendez-vous non trouvé'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Rendez-vous supprimé avec succès'
    });
  } catch (error) {
    console.error('Erreur deleteRendezVous:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression du rendez-vous',
      error: error.message
    });
  }
};
