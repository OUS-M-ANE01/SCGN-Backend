const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Middleware d'authentification JWT
 * 
 * Pourquoi ?
 * - Protège les routes privées
 * - Vérifie que l'utilisateur est connecté
 * - Extrait les informations de l'utilisateur du token
 * 
 * Comment ça marche ?
 * 1. Le frontend envoie le token dans le header Authorization
 * 2. On vérifie que le token est valide
 * 3. On récupère l'utilisateur depuis la base
 * 4. On attache l'utilisateur à req.user pour l'utiliser dans les routes
 */
const protect = async (req, res, next) => {
  let token;

  // Vérifier si le header Authorization existe et commence par "Bearer"
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // Extraire le token (format: "Bearer TOKEN_ICI")
      token = req.headers.authorization.split(' ')[1];

      // Vérifier et décoder le token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Récupérer l'utilisateur (sans le mot de passe)
      req.user = await User.findById(decoded.id).select('-password');

      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'Utilisateur non trouvé'
        });
      }

      // Passer au middleware/route suivant
      next();
    } catch (error) {
      console.error('Erreur d\'authentification:', error.message);
      return res.status(401).json({
        success: false,
        message: 'Token invalide ou expiré'
      });
    }
  }

  // Si pas de token
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Accès non autorisé, token manquant'
    });
  }
};

/**
 * Middleware pour vérifier le rôle de l'utilisateur
 * 
 * Utilisation : authorize('ADMIN', 'MEDECIN')
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Le rôle ${req.user.role} n'est pas autorisé à accéder à cette ressource`
      });
    }
    next();
  };
};

module.exports = { protect, authorize };
