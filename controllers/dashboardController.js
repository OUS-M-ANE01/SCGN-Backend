const Patient = require('../models/Patient');
const Medecin = require('../models/Medecin');
const RendezVous = require('../models/RendezVous');

/**
 * @route   GET /api/dashboard/stats
 * @desc    Récupérer les statistiques pour le dashboard
 * @access  Private
 * 
 * Retourne:
 * - Total patients
 * - Total médecins
 * - Total rendez-vous
 * - Rendez-vous par statut
 * - Rendez-vous aujourd'hui
 * - Rendez-vous à venir (7 prochains jours)
 * 
 * FILTRAGE PAR RÔLE:
 * - Admin: Toutes les statistiques
 * - Médecin: Uniquement ses patients et ses RDV
 * - Patient: Uniquement ses propres RDV
 */
exports.getStats = async (req, res) => {
  try {
    const userRole = req.user.role;
    const userId = req.user.id;

    // Filtres selon le rôle
    let patientFilter = {};
    let rdvFilter = {};
    let medecinId = null;

    if (userRole === 'MEDECIN') {
      // Trouver le médecin associé à cet utilisateur
      const medecin = await Medecin.findOne({ userId });
      if (!medecin) {
        return res.status(404).json({
          success: false,
          message: 'Médecin non trouvé'
        });
      }
      medecinId = medecin._id;

      // Filtrer uniquement les patients assignés à ce médecin
      patientFilter = { medecinTraitant: medecinId };
      rdvFilter = { medecinId: medecinId };
    } else if (userRole === 'USER') {
      // Pour un patient, on ne compte que ses propres RDV
      const patient = await Patient.findOne({ userId });
      if (patient) {
        rdvFilter = { patientId: patient._id };
      }
    }
    // Pour ADMIN, pas de filtre (tout voir)

    // Compter les totaux
    const totalPatients = await Patient.countDocuments(patientFilter);
    const totalMedecins = userRole === 'ADMIN' ? await Medecin.countDocuments() : 0;
    const totalRendezVous = await RendezVous.countDocuments(rdvFilter);

    // Rendez-vous par statut
    const rdvEnAttente = await RendezVous.countDocuments({ ...rdvFilter, statut: 'EN_ATTENTE' });
    const rdvConfirme = await RendezVous.countDocuments({ ...rdvFilter, statut: 'CONFIRME' });
    const rdvAnnule = await RendezVous.countDocuments({ ...rdvFilter, statut: 'ANNULE' });
    const rdvTermine = await RendezVous.countDocuments({ ...rdvFilter, statut: 'TERMINE' });

    // Rendez-vous aujourd'hui
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const rdvAujourdhui = await RendezVous.countDocuments({
      ...rdvFilter,
      dateHeure: {
        $gte: today,
        $lt: tomorrow
      }
    });

    // Rendez-vous à venir (7 prochains jours)
    const nextWeek = new Date(today);
    nextWeek.setDate(nextWeek.getDate() + 7);

    const rdvAVenir = await RendezVous.countDocuments({
      ...rdvFilter,
      dateHeure: {
        $gte: today,
        $lte: nextWeek
      },
      statut: { $in: ['EN_ATTENTE', 'CONFIRME'] }
    });

    // Rendez-vous par spécialité (top 5) - uniquement pour admin
    let rdvParSpecialite = [];
    if (userRole === 'ADMIN') {
      rdvParSpecialite = await RendezVous.aggregate([
        {
          $lookup: {
            from: 'medecins',
            localField: 'medecinId',
            foreignField: '_id',
            as: 'medecin'
          }
        },
        { $unwind: '$medecin' },
        {
          $group: {
            _id: '$medecin.specialite',
            count: { $sum: 1 }
          }
        },
        { $sort: { count: -1 } },
        { $limit: 5 }
      ]);
    }

    res.status(200).json({
      success: true,
      data: {
        totalPatients,
        totalMedecins,
        totalRendezVous,
        rendezVousParStatut: {
          enAttente: rdvEnAttente,
          confirme: rdvConfirme,
          annule: rdvAnnule,
          termine: rdvTermine
        },
        rdvAujourdhui,
        rdvAVenir,
        rdvParSpecialite: rdvParSpecialite.map(item => ({
          specialite: item._id,
          count: item.count
        }))
      }
    });
  } catch (error) {
    console.error('Erreur getStats:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des statistiques',
      error: error.message
    });
  }
};
