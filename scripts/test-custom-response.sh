#!/bin/bash

echo "🧪 Testando Custom Response em diferentes endpoints"
echo ""

# Função para testar endpoint
test_endpoint() {
  local endpoint=$1
  local operation=$2
  local customResponse=$3
  
  echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
  echo "📍 Testando: $endpoint/$operation"
  echo "📝 Custom Response: $customResponse"
  
  # Verificar se o campo está presente no arquivo
  file="nodes/Hotmart/v1/actions/${endpoint}/${operation}.operation.ts"
  
  if [ -f "$file" ]; then
    # Verificar se customResponseField está na collection
    if grep -q "customResponseField," "$file"; then
      echo "✅ Campo presente na collection"
      
      # Verificar onde está localizado
      LOCATION=$(grep -B5 "customResponseField," "$file" | grep -E "(displayName|name).*:" | tail -1)
      echo "📍 Localização: $LOCATION"
      
      # Verificar se addCustomResponseToQuery está sendo chamado
      CALL=$(grep "addCustomResponseToQuery(" "$file" | sed 's/^[[:space:]]*//')
      echo "🔧 Chamada: $CALL"
    else
      echo "❌ Campo NÃO encontrado na collection!"
    fi
  else
    echo "❌ Arquivo não encontrado!"
  fi
  
  echo ""
}

# Testar endpoints problemáticos
test_endpoint "subscription" "getTransactions" "transaction,value,status"
test_endpoint "sales" "getHistoricoVendas" "transaction,buyer.email,status"
test_endpoint "subscription" "getAll" "subscriber_code,status"
test_endpoint "product" "getAll" "id,name,status"

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "📊 Resumo de verificações de tipo:"
echo ""

# Verificar tipos de filters
echo "🔍 Tipos de parâmetro 'filters':"
grep -h "getNodeParameter.*filters.*as {" nodes/Hotmart/v1/actions/*/*.operation.ts | while read line; do
  FILE=$(grep -l "$line" nodes/Hotmart/v1/actions/*/*.operation.ts | head -1)
  ENDPOINT=$(echo $FILE | sed 's/.*actions\///' | sed 's/.operation.ts//')
  
  # Verificar se tem customResponse no tipo
  if echo "$line" | grep -q "customResponse"; then
    echo "✅ $ENDPOINT - tem customResponse no tipo"
  else
    # Verificar nas próximas linhas
    if grep -A10 "$line" "$FILE" | grep -q "customResponse\?:"; then
      echo "✅ $ENDPOINT - tem customResponse no tipo (linhas seguintes)"
    else
      echo "❌ $ENDPOINT - NÃO tem customResponse no tipo!"
    fi
  fi
done