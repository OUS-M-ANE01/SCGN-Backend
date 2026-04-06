const express = require('express');
const router = express.Router();
const { register, login, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

/**
 * Routes d'authentification
 * 
 * POST /api/auth/register - Créer un compte (public)
 * POST /api/auth/login - Se connecter (public)
 * GET /api/auth/me - Récupérer son profil (privé)
 */

router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, getMe);

module.exports = router;
