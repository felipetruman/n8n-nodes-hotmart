#!/bin/bash

echo "🔍 Auditoria do Custom Response - Verificando implementação em todos os endpoints"
echo ""

# Lista de endpoints para auditar
ENDPOINTS=(
  "subscription/getAll"
  "subscription/getSummary"
  "subscription/getTransactions"
  "sales/getHistoricoVendas"
  "sales/getComissoesVendas"
  "sales/getDetalhamentoPrecos"
  "sales/getResumoVendas"
  "sales/getParticipantesVendas"
  "product/getAll"
  "coupon/get"
  "club/getAll"
  "tickets/getAll"
)

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo "📋 Checklist de implementação:"
echo "1. Import de customResponseField"
echo "2. Import de addCustomResponseToQuery"
echo "3. customResponseField na collection"
echo "4. customResponse?: string no tipo"
echo "5. Chamada correta de addCustomResponseToQuery"
echo ""

for endpoint in "${ENDPOINTS[@]}"; do
  file="nodes/Hotmart/v1/actions/${endpoint}.operation.ts"
  echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
  echo "📁 Verificando: $endpoint"
  
  if [ ! -f "$file" ]; then
    echo -e "${RED}❌ Arquivo não encontrado!${NC}"
    continue
  fi
  
  # 1. Verificar import de customResponseField
  if grep -q "import.*customResponseField.*from.*common.descriptions" "$file"; then
    echo -e "${GREEN}✓ Import customResponseField${NC}"
  else
    echo -e "${RED}✗ Falta import customResponseField${NC}"
  fi
  
  # 2. Verificar import de addCustomResponseToQuery
  if grep -q "import.*addCustomResponseToQuery.*from.*queryBuilder" "$file"; then
    echo -e "${GREEN}✓ Import addCustomResponseToQuery${NC}"
  else
    echo -e "${RED}✗ Falta import addCustomResponseToQuery${NC}"
  fi
  
  # 3. Verificar se customResponseField está na collection
  if grep -q "customResponseField," "$file"; then
    echo -e "${GREEN}✓ customResponseField na collection${NC}"
  else
    echo -e "${RED}✗ customResponseField não está na collection${NC}"
  fi
  
  # 4. Verificar se tem customResponse?: string no tipo
  if grep -q "customResponse\?:" "$file"; then
    echo -e "${GREEN}✓ customResponse no tipo${NC}"
  else
    echo -e "${YELLOW}⚠ Verificar se customResponse está no tipo${NC}"
  fi
  
  # 5. Verificar chamada de addCustomResponseToQuery
  if grep -q "addCustomResponseToQuery(" "$file"; then
    # Verificar qual variável está sendo usada
    VAR_USED=$(grep "addCustomResponseToQuery(" "$file" | grep -o "addCustomResponseToQuery([^,]*," | sed 's/addCustomResponseToQuery(//' | sed 's/,//')
    
    # Verificar se a variável existe
    if grep -q "const.*$VAR_USED.*=" "$file" || grep -q "let.*$VAR_USED.*=" "$file"; then
      echo -e "${GREEN}✓ addCustomResponseToQuery chamado com: $VAR_USED${NC}"
      
      # Verificar de onde vem o customResponse
      CUSTOM_RESP_SOURCE=$(grep "addCustomResponseToQuery(" "$file" | grep -o ", [^,)]*.customResponse" | sed 's/, //')
      echo -e "  ${YELLOW}└─ Custom Response de: $CUSTOM_RESP_SOURCE${NC}"
    else
      echo -e "${RED}✗ addCustomResponseToQuery usando variável inexistente: $VAR_USED${NC}"
    fi
  else
    echo -e "${RED}✗ Falta chamada de addCustomResponseToQuery${NC}"
  fi
  
  echo ""
done

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🔎 Verificando padrões de implementação..."
echo ""

# Verificar diferentes padrões de filters
echo "📊 Padrões de nome de variável de filtros:"
grep -h "getNodeParameter.*filters.*as {" nodes/Hotmart/v1/actions/*/*.operation.ts | grep -o "const [^ ]* =" | sort | uniq -c | sort -nr

echo ""
echo "📊 Padrões de chamada addCustomResponseToQuery:"
grep -h "addCustomResponseToQuery(" nodes/Hotmart/v1/actions/*/*.operation.ts | sed 's/^[[:space:]]*//' | sort | uniq -c | sort -nr