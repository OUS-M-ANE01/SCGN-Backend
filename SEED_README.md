# Guide d'utilisation du Seed

## Scripts disponibles

### 1. Seed Admin uniquement
Crée seulement le compte administrateur par défaut:
```bash
npm run seed
```

**Credentials:**
- Email: `admin@clinique.com`
- Password: `admin123`
- Phone: `771234567`

### 2. Seed complet (Recommandé)
Peuple toute la base de données avec des données sénégalaises:
```bash
npm run seed:data
```

**Ce script crée:**
- 1 compte admin
- 15 médecins avec spécialités variées + comptes utilisateurs
- 50 patients
- 63 rendez-vous (passés, aujourd'hui, futurs)

### 3. Lister les médecins
Affiche tous les médecins avec leurs credentials:
```bash
npm run list:medecins
```

## Connexion

### Admin
- Email: `admin@clinique.com`
- Password: `admin123`
- Rôle: ADMIN

### Médecins
- Email: Voir la liste avec `npm run list:medecins` (ex: `mamadou.diop0@clinique.sn`)
- Password: `medecin123` (pour tous les médecins)
- Rôle: MEDECIN

## Données générées

### Médecins (15)
- Noms et prénoms sénégalais authentiques
- Spécialités: Médecine Générale, Cardiologie, Pédiatrie, Gynécologie, etc.
- Emails: `prenom.nom0@clinique.sn` (le chiffre évite les doublons)
- Téléphones: Format sénégalais (77, 78, 76, 70, 75)
- Matricules: MED0001 à MED0015
- Comptes utilisateurs créés automatiquement

### Patients (50)
- Noms sénégalais courants: Diop, Ndiaye, Fall, Sow, Sy, etc.
- Prénoms: Mamadou, Fatou, Awa, Ibrahima, Aissatou, etc.
- CIN: Format sénégalais (2 lettres + 6 chiffres)
- Téléphones: Numéros sénégalais réalistes
- Groupes sanguins variés
- Antécédents médicaux

### Rendez-vous (63)
- 30 RDV passés (terminés ou annulés)
- 8 RDV aujourd'hui (en attente ou confirmés)
- 25 RDV futurs (7 prochains jours)
- Motifs variés: consultation générale, contrôle, vaccination, etc.

## Exemples de noms générés

**Noms de famille:**
Diop, Ndiaye, Fall, Sow, Sy, Sarr, Diallo, Gueye, Mbaye, Diouf, Thiam, Faye, Ba, Kane, Cisse, Seck, Ndoye, Toure, Sene, Dieng, Niang, Dieme, Wade, Samb

**Prénoms masculins:**
Mamadou, Moussa, Ibrahima, Abdoulaye, Cheikh, Ousmane, Amadou, Modou, Saliou, Babacar, Alioune, Pape, Lamine, Souleymane, Boubacar, Malick, Omar, Youssou, Serigne, Mbacke

**Prénoms féminins:**
Fatou, Awa, Aissatou, Mariama, Khady, Aminata, Ndeye, Rokhaya, Astou, Binta, Coumba, Dieynaba, Maimouna, Seynabou, Yacine, Ndella, Sokhna, Mame, Ramatoulaye, Khadija

## Notes importantes

⚠️ **ATTENTION:** Le script `seed:data` supprime toutes les données existantes (patients, médecins, rendez-vous, et utilisateurs médecins) avant de créer les nouvelles données. Seul le compte admin est préservé.

💡 **Conseil:** Utilisez ce seed en développement pour tester l'application avec des données réalistes.

🔒 **Sécurité:** Changez les mots de passe après la première connexion en production!

## Workflow recommandé

1. Exécuter le seed complet:
   ```bash
   npm run seed:data
   ```

2. Lister les médecins disponibles:
   ```bash
   npm run list:medecins
   ```

3. Se connecter avec un compte médecin ou admin pour tester l'application
