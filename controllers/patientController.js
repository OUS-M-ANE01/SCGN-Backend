const Patient = require('../models/Patient');
const Medecin = require('../models/Medecin');

/**
 * @route   GET /api/patients
 * @desc    Récupérer tous les patients avec pagination et filtrage par rôle
 * @access  Private
 */
exports.getPatients = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 0;
    const size = parseInt(req.query.size) || 10;
    const sortBy = req.query.sortBy || 'nom';
    const skip = page * size;

    // NOUVEAU: Filtrage par rôle
    let query = { deletedAt: null }; // Exclure les patients supprimés
    
    if (req.user.role === 'MEDECIN') {
      // Un médecin voit uniquement ses patients
      const medecin = await Medecin.findOne({ userId: req.user.id });
      if (medecin) {
        query.medecinTraitant = medecin._id;
      } else {
        // Si le médecin n'a pas de profil médecin, retourner vide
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
      // Un patient voit uniquement son propre profil
      query.userId = req.user.id;
    }
    // Admin voit tout (pas de filtre supplémentaire)

    const patients = await Patient.find(query)
      .populate('medecinTraitant', 'nom prenom specialite')
      .populate('createdBy', 'username email')
      .sort({ [sortBy]: 1 })
      .skip(skip)
      .limit(size);

    const total = await Patient.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        content: patients,
        totalElements: total,
        totalPages: Math.ceil(total / size),
        currentPage: page,
        size: size
      }
    });
  } catch (error) {
    console.error('Erreur getPatients:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des patients',
      error: error.message
    });
  }
};

/**
 * @route   GET /api/patients/search
 * @desc    Rechercher des patients par mot-clé avec filtrage par rôle
 * @access  Private
 */
exports.searchPatients = async (req, res) => {
  try {
    const keyword = req.query.keyword || '';
    const page = parseInt(req.query.page) || 0;
    const size = parseInt(req.query.size) || 10;
    const skip = page * size;

    const searchRegex = new RegExp(keyword, 'i');

    // NOUVEAU: Filtrage par rôle
    let baseQuery = { deletedAt: null };
    
    if (req.user.role === 'MEDECIN') {
      const medecin = await Medecin.findOne({ userId: req.user.id });
      if (medecin) {
        baseQuery.medecinTraitant = medecin._id;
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
      baseQuery.userId = req.user.id;
    }

    // Combiner le filtre de rôle avec la recherche
    const searchQuery = {
      ...baseQuery,
      $or: [
        { nom: searchRegex },
        { prenom: searchRegex },
        { cin: searchRegex },
        { email: searchRegex }
      ]
    };

    const patients = await Patient.find(searchQuery)
      .populate('medecinTraitant', 'nom prenom specialite')
      .skip(skip)
      .limit(size);

    const total = await Patient.countDocuments(searchQuery);

    res.status(200).json({
      success: true,
      data: {
        content: patients,
        totalElements: total,
        totalPages: Math.ceil(total / size),
        currentPage: page,
        size: size
      }
    });
  } catch (error) {
    console.error('Erreur searchPatients:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la recherche',
      error: error.message
    });
  }
};

/**
 * @route   GET /api/patients/:id
 * @desc    Récupérer un patient par ID
 * @access  Private
 */
exports.getPatientById = async (req, res) => {
  try {
    // Si checkOwnership a déjà récupéré la ressource, l'utiliser
    let patient = req.resource;
    
    if (!patient) {
      patient = await Patient.findOne({ 
        _id: req.params.id, 
        deletedAt: null 
      })
        .populate('medecinTraitant', 'nom prenom specialite email telephone')
        .populate('createdBy', 'username email')
        .populate('updatedBy', 'username email');
    }

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient non trouvé'
      });
    }

    res.status(200).json({
      success: true,
      data: patient
    });
  } catch (error) {
    console.error('Erreur getPatientById:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération du patient',
      error: error.message
    });
  }
};

/**
 * @route   POST /api/patients
 * @desc    Créer un nouveau patient
 * @access  Private (Admin + Médecin)
 */
exports.createPatient = async (req, res) => {
  try {
    // NOUVEAU: Ajouter l'audit trail
    const patientData = {
      ...req.body,
      createdBy: req.user.id
    };

    // Si c'est un médecin qui crée, l'assigner automatiquement comme médecin traitant
    if (req.user.role === 'MEDECIN') {
      const medecin = await Medecin.findOne({ userId: req.user.id });
      if (medecin) {
        patientData.medecinTraitant = medecin._id;
      }
    }

    const patient = await Patient.create(patientData);

    // Populer les relations pour la réponse
    await patient.populate('medecinTraitant', 'nom prenom specialite');
    await patient.populate('createdBy', 'username email');

    res.status(201).json({
      success: true,
      message: 'Patient créé avec succès',
      data: patient
    });
  } catch (error) {
    console.error('Erreur createPatient:', error);
    
    if (error.name === 'ValidationError' || error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Données invalides',
        error: error.message
      });
    }

    res.status(500).json({
      success: false,
      message: 'Erreur lors de la création du patient',
      error: error.message
    });
  }
};

/**
 * @route   PUT /api/patients/:id
 * @desc    Mettre à jour un patient
 * @access  Private (Admin + Médecin propriétaire)
 */
exports.updatePatient = async (req, res) => {
  try {
    // NOUVEAU: Ajouter l'audit trail
    const updateData = {
      ...req.body,
      updatedBy: req.user.id
    };

    // Empêcher la modification de certains champs sensibles
    delete updateData.createdBy;
    delete updateData.deletedAt;
    delete updateData.deletedBy;

    const patient = await Patient.findOneAndUpdate(
      { _id: req.params.id, deletedAt: null },
      updateData,
      {
        new: true,
        runValidators: true
      }
    )
      .populate('medecinTraitant', 'nom prenom specialite')
      .populate('updatedBy', 'username email');

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient non trouvé'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Patient mis à jour avec succès',
      data: patient
    });
  } catch (error) {
    console.error('Erreur updatePatient:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour du patient',
      error: error.message
    });
  }
};

/**
 * @route   DELETE /api/patients/:id
 * @desc    Supprimer un patient (soft delete)
 * @access  Private (Admin uniquement)
 */
exports.deletePatient = async (req, res) => {
  try {
    const patient = await Patient.findOne({ 
      _id: req.params.id, 
      deletedAt: null 
    });

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient non trouvé'
      });
    }

    // NOUVEAU: Soft delete au lieu de suppression définitive
    await patient.softDelete(req.user.id);

    res.status(200).json({
      success: true,
      message: 'Patient supprimé avec succès'
    });
  } catch (error) {
    console.error('Erreur deletePatient:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression du patient',
      error: error.message
    });
  }
};
