/**
 * Système de Permissions par Rôle (RBAC)
 * 
 * Définit ce que chaque rôle peut faire sur chaque ressource
 */

const PERMISSIONS = {
  ADMIN: {
    patients: ['create', 'read', 'update', 'delete', 'all'],
    medecins: ['create', 'read', 'update', 'delete', 'all'],
    rdv: ['create', 'read', 'update', 'delete', 'all'],
    dashboard: ['all'],
    users: ['create', 'read', 'update', 'delete', 'all']
  },
  
  MEDECIN: {
    patients: ['create', 'read', 'update'], // Ses patients uniquement
    medecins: ['read'], // Liste des médecins (lecture seule)
    rdv: ['create', 'read', 'update'], // Ses RDV uniquement
    dashboard: ['own'], // Son propre dashboard
    users: ['read'] // Lecture seule
  },
  
  USER: {
    patients: ['read'], // Son propre profil uniquement
    medecins: ['read'], // Liste des médecins disponibles
    rdv: ['create', 'read'], // Ses RDV uniquement (pas de modification)
    dashboard: ['own'], // Son propre dashboard
    users: ['read'] // Son propre profil
  }
};

/**
 * Vérifier si un rôle a une permission
 */
const hasPermission = (role, resource, action) => {
  const permissions = PERMISSIONS[role]?.[resource];
  
  if (!permissions) {
    return false;
  }
  
  // Si 'all' est présent, toutes les actions sont autorisées
  if (permissions.includes('all')) {
    return true;
  }
  
  return permissions.includes(action);
};

/**
 * Obtenir toutes les permissions d'un rôle
 */
const getRolePermissions = (role) => {
  return PERMISSIONS[role] || {};
};

module.exports = {
  PERMISSIONS,
  hasPermission,
  getRolePermissions
};
