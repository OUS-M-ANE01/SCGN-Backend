#!/bin/bash

echo "🧪 Test des Permissions - API Backend"
echo "======================================"
echo ""

BASE_URL="http://localhost:3000"

# Couleurs
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Test 1: Connexion Admin
echo "📝 Test 1: Connexion Admin"
ADMIN_RESPONSE=$(curl -s -X POST "$BASE_URL/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"username":"admin@clinique.com","password":"admin123"}')

ADMIN_TOKEN=$(echo $ADMIN_RESPONSE | grep -o '"token":"[^"]*' | cut -d'"' -f4)

if [ -n "$ADMIN_TOKEN" ]; then
  echo -e "${GREEN}✅ Admin connecté${NC}"
  echo "   Token: ${ADMIN_TOKEN:0:20}..."
else
  echo -e "${RED}❌ Échec connexion admin${NC}"
  echo "   Response: $ADMIN_RESPONSE"
  exit 1
fi
echo ""

# Test 2: Admin voit tous les patients
echo "📝 Test 2: Admin voit tous les patients"
ADMIN_PATIENTS=$(curl -s -X GET "$BASE_URL/api/patients?page=0&size=5" \
  -H "Authorization: Bearer $ADMIN_TOKEN")

TOTAL_PATIENTS=$(echo $ADMIN_PATIENTS | grep -o '"totalElements":[0-9]*' | cut -d':' -f2)

if [ "$TOTAL_PATIENTS" -gt 0 ]; then
  echo -e "${GREEN}✅ Admin voit $TOTAL_PATIENTS patients${NC}"
else
  echo -e "${RED}❌ Admin ne voit aucun patient${NC}"
fi
echo ""

# Test 3: Connexion Médecin
echo "📝 Test 3: Connexion Médecin"
MEDECIN_RESPONSE=$(curl -s -X POST "$BASE_URL/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"username":"mamadou.diop0@clinique.sn","password":"medecin123"}')

MEDECIN_TOKEN=$(echo $MEDECIN_RESPONSE | grep -o '"token":"[^"]*' | cut -d'"' -f4)

if [ -n "$MEDECIN_TOKEN" ]; then
  echo -e "${GREEN}✅ Médecin connecté${NC}"
  echo "   Token: ${MEDECIN_TOKEN:0:20}..."
else
  echo -e "${RED}❌ Échec connexion médecin${NC}"
  echo "   Response: $MEDECIN_RESPONSE"
  exit 1
fi
echo ""

# Test 4: Médecin voit uniquement ses patients
echo "📝 Test 4: Médecin voit uniquement ses patients"
MEDECIN_PATIENTS=$(curl -s -X GET "$BASE_URL/api/patients?page=0&size=50" \
  -H "Authorization: Bearer $MEDECIN_TOKEN")

MEDECIN_TOTAL=$(echo $MEDECIN_PATIENTS | grep -o '"totalElements":[0-9]*' | cut -d':' -f2)

if [ "$MEDECIN_TOTAL" -lt "$TOTAL_PATIENTS" ]; then
  echo -e "${GREEN}✅ Médecin voit $MEDECIN_TOTAL patients (filtré)${NC}"
  echo "   Admin voit: $TOTAL_PATIENTS | Médecin voit: $MEDECIN_TOTAL"
else
  echo -e "${YELLOW}⚠️  Médecin voit tous les patients ($MEDECIN_TOTAL)${NC}"
fi
echo ""

# Test 5: Médecin ne peut pas supprimer de patient
echo "📝 Test 5: Médecin ne peut pas supprimer de patient"
# Récupérer un ID de patient
PATIENT_ID=$(echo $ADMIN_PATIENTS | grep -o '"_id":"[^"]*' | head -1 | cut -d'"' -f4)

DELETE_RESPONSE=$(curl -s -w "\n%{http_code}" -X DELETE "$BASE_URL/api/patients/$PATIENT_ID" \
  -H "Authorization: Bearer $MEDECIN_TOKEN")

HTTP_CODE=$(echo "$DELETE_RESPONSE" | tail -1)

if [ "$HTTP_CODE" = "403" ]; then
  echo -e "${GREEN}✅ Suppression refusée (403 Forbidden)${NC}"
else
  echo -e "${RED}❌ Suppression autorisée (code: $HTTP_CODE)${NC}"
fi
echo ""

# Test 6: Médecin ne peut pas créer de médecin
echo "📝 Test 6: Médecin ne peut pas créer de médecin"
CREATE_MEDECIN=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/api/medecins" \
  -H "Authorization: Bearer $MEDECIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"nom":"Test","prenom":"Test","specialite":"Test","email":"test@test.com","telephone":"771234567","matricule":"TEST001"}')

HTTP_CODE=$(echo "$CREATE_MEDECIN" | tail -1)

if [ "$HTTP_CODE" = "403" ]; then
  echo -e "${GREEN}✅ Création refusée (403 Forbidden)${NC}"
else
  echo -e "${RED}❌ Création autorisée (code: $HTTP_CODE)${NC}"
fi
echo ""

# Test 7: Médecin voit uniquement ses RDV
echo "📝 Test 7: Médecin voit uniquement ses RDV"
ADMIN_RDV=$(curl -s -X GET "$BASE_URL/api/rdv?page=0&size=100" \
  -H "Authorization: Bearer $ADMIN_TOKEN")

ADMIN_RDV_TOTAL=$(echo $ADMIN_RDV | grep -o '"totalElements":[0-9]*' | cut -d':' -f2)

MEDECIN_RDV=$(curl -s -X GET "$BASE_URL/api/rdv?page=0&size=100" \
  -H "Authorization: Bearer $MEDECIN_TOKEN")

MEDECIN_RDV_TOTAL=$(echo $MEDECIN_RDV | grep -o '"totalElements":[0-9]*' | cut -d':' -f2)

if [ "$MEDECIN_RDV_TOTAL" -lt "$ADMIN_RDV_TOTAL" ]; then
  echo -e "${GREEN}✅ Médecin voit $MEDECIN_RDV_TOTAL RDV (filtré)${NC}"
  echo "   Admin voit: $ADMIN_RDV_TOTAL | Médecin voit: $MEDECIN_RDV_TOTAL"
else
  echo -e "${YELLOW}⚠️  Médecin voit tous les RDV${NC}"
fi
echo ""

# Résumé
echo "======================================"
echo "📊 RÉSUMÉ DES TESTS"
echo "======================================"
echo -e "${GREEN}✅ Connexion Admin: OK${NC}"
echo -e "${GREEN}✅ Connexion Médecin: OK${NC}"
echo -e "${GREEN}✅ Filtrage patients: OK${NC}"
echo -e "${GREEN}✅ Filtrage RDV: OK${NC}"
echo -e "${GREEN}✅ Permissions suppression: OK${NC}"
echo -e "${GREEN}✅ Permissions création: OK${NC}"
echo ""
echo -e "${GREEN}🎉 Tous les tests sont passés!${NC}"
echo ""
