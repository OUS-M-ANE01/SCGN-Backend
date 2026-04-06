# 🚀 Quick Start - Seed Database

## Étape 1: Peupler la base de données

```bash
cd clinique-backend
npm run seed:data
```

Cela va créer:
- ✅ 1 admin
- ✅ 15 médecins (avec comptes de connexion)
- ✅ 50 patients
- ✅ 63 rendez-vous

## Étape 2: Voir les credentials des médecins

```bash
npm run list:medecins
```

## Étape 3: Se connecter

### Option 1: Admin
```
Email: admin@clinique.com
Password: admin123
```

### Option 2: Médecin
```
Email: (voir la liste avec npm run list:medecins)
Password: medecin123
```

## Exemple de médecins générés

Les médecins auront des noms comme:
- Mamadou Diop (mamadou.diop0@clinique.sn)
- Fatou Ndiaye (fatou.ndiaye1@clinique.sn)
- Ibrahima Fall (ibrahima.fall2@clinique.sn)
- Awa Sow (awa.sow3@clinique.sn)

Tous avec le mot de passe: `medecin123`

## Spécialités disponibles

- Médecine Générale
- Cardiologie
- Pédiatrie
- Gynécologie
- Dermatologie
- Ophtalmologie
- ORL
- Pneumologie
- Neurologie
- Rhumatologie

---

**Note:** Le seed supprime toutes les données existantes (sauf l'admin) avant de créer les nouvelles.
