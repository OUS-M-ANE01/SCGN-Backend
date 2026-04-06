const Medecin = require('../models/Medecin');

/**
 * @route   GET /api/medecins
 * @desc    Récupérer tous les médecins avec pagination
 * @access  Private
 */
exports.getMedecins = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 0;
    const size = parseInt(req.query.size) || 10;
    const skip = page * size;

    // NOUVEAU: Exclure les médecins supprimés
    const medecins = await Medecin.find({ deletedAt: null })
      .populate('userId', 'username email role')
      .populate('createdBy', 'username email')
      .sort({ nom: 1 })
      .skip(skip)
      .limit(size);

    const total = await Medecin.countDocuments({ deletedAt: null });

    res.status(200).json({
      success: true,
      data: {
        content: medecins,
        totalElements: total,
        totalPages: Math.ceil(total / size),
        currentPage: page,
        size: size
      }
    });
  } catch (error) {
    console.error('Erreur getMedecins:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des médecins',
      error: error.message
    });
  }
};

/**
 * @route   GET /api/medecins/search
 * @desc    Rechercher/filtrer des médecins par spécialité ou mot-clé
 * @access  Private
 */
exports.searchMedecins = async (req, res) => {
  try {
    const keyword = req.query.keyword || '';
    const page = parseInt(req.query.page) || 0;
    const size = parseInt(req.query.size) || 10;
    const skip = page * size;

    const searchRegex = new RegExp(keyword, 'i');

    // NOUVEAU: Exclure les médecins supprimés
    const searchQuery = {
      deletedAt: null,
      $or: [
        { nom: searchRegex },
        { prenom: searchRegex },
        { specialite: searchRegex },
        { matricule: searchRegex }
      ]
    };

    const medecins = await Medecin.find(searchQuery)
      .populate('userId', 'username email role')
      .skip(skip)
      .limit(size);

    const total = await Medecin.countDocuments(searchQuery);

    res.status(200).json({
      success: true,
      data: {
        content: medecins,
        totalElements: total,
        totalPages: Math.ceil(total / size),
        currentPage: page,
        size: size
      }
    });
  } catch (error) {
    console.error('Erreur searchMedecins:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la recherche',
      error: error.message
    });
  }
};

/**
 * @route   GET /api/medecins/:id
 * @desc    Récupérer un médecin par ID
 * @access  Private
 */
exports.getMedecinById = async (req, res) => {
  try {
    const medecin = await Medecin.findOne({ 
      _id: req.params.id, 
      deletedAt: null 
    })
      .populate('userId', 'username email role')
      .populate('createdBy', 'username email')
      .populate('updatedBy', 'username email');

    if (!medecin) {
      return res.status(404).json({
        success: false,
        message: 'Médecin non trouvé'
      });
    }

    res.status(200).json({
      success: true,
      data: medecin
    });
  } catch (error) {
    console.error('Erreur getMedecinById:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération du médecin',
      error: error.message
    });
  }
};

/**
 * @route   POST /api/medecins
 * @desc    Créer un nouveau médecin
 * @access  Private (Admin uniquement)
 */
exports.createMedecin = async (req, res) => {
  try {
    // NOUVEAU: Ajouter l'audit trail
    const medecinData = {
      ...req.body,
      createdBy: req.user.id
    };

    const medecin = await Medecin.create(medecinData);

    // Populer les relations pour la réponse
    await medecin.populate('userId', 'username email role');
    await medecin.populate('createdBy', 'username email');

    res.status(201).json({
      success: true,
      message: 'Médecin créé avec succès',
      data: medecin
    });
  } catch (error) {
    console.error('Erreur createMedecin:', error);
    
    if (error.name === 'ValidationError' || error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Données invalides',
        error: error.message
      });
    }

    res.status(500).json({
      success: false,
      message: 'Erreur lors de la création du médecin',
      error: error.message
    });
  }
};

/**
 * @route   PUT /api/medecins/:id
 * @desc    Mettre à jour un médecin
 * @access  Private (Admin uniquement)
 */
exports.updateMedecin = async (req, res) => {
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

    const medecin = await Medecin.findOneAndUpdate(
      { _id: req.params.id, deletedAt: null },
      updateData,
      {
        new: true,
        runValidators: true
      }
    )
      .populate('userId', 'username email role')
      .populate('updatedBy', 'username email');

    if (!medecin) {
      return res.status(404).json({
        success: false,
        message: 'Médecin non trouvé'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Médecin mis à jour avec succès',
      data: medecin
    });
  } catch (error) {
    console.error('Erreur updateMedecin:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour du médecin',
      error: error.message
    });
  }
};

/**
 * @route   DELETE /api/medecins/:id
 * @desc    Supprimer un médecin (soft delete)
 * @access  Private (Admin uniquement)
 */
exports.deleteMedecin = async (req, res) => {
  try {
    const medecin = await Medecin.findOne({ 
      _id: req.params.id, 
      deletedAt: null 
    });

    if (!medecin) {
      return res.status(404).json({
        success: false,
        message: 'Médecin non trouvé'
      });
    }

    // NOUVEAU: Soft delete au lieu de suppression définitive
    await medecin.softDelete(req.user.id);

    res.status(200).json({
      success: true,
      message: 'Médecin supprimé avec succès'
    });
  } catch (error) {
    console.error('Erreur deleteMedecin:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression du médecin',
      error: error.message
    });
  }
};
