#!/bin/bash

# Script para corrigir a implementação do Custom Response nos endpoints

echo "🔧 Corrigindo implementação do Custom Response..."

# Lista de endpoints para processar
ENDPOINTS=(
  "sales/getDetalhamentoPrecos"
  "club/getAll"
  "tickets/getAll"
  "subscription/getTransactions"
  "coupon/get"
  "sales/getResumoVendas"
  "sales/getParticipantesVendas"
)

# Função para adicionar customResponseField na collection
add_field_to_collection() {
  local file=$1
  
  # Procurar pelo final da collection (],) e adicionar customResponseField antes
  if ! grep -q "customResponseField," "$file"; then
    # Encontrar o último campo antes do fechamento da collection
    perl -i -pe 's/(\s*)(}\s*,)(\s*\],)/$1},$1customResponseField,$3/g' "$file"
  fi
}

# Função para adicionar a chamada na execução
add_custom_response_call() {
  local file=$1
  
  # Verificar se já tem a extração do customResponse
  if ! grep -q "const { customResponse" "$file"; then
    # Procurar onde os filtros são obtidos e adicionar a extração
    perl -i -pe 's/(const filters = this\.getNodeParameter\(.filters., i, \{\}\) as \{[^}]+)(}\);)/$1  customResponse?: string;\n$2/' "$file"
  fi
  
  # Verificar se já tem a chamada para addCustomResponseToQuery
  if ! grep -q "addCustomResponseToQuery" "$file" || ! grep -q "addCustomResponseToQuery(queryParams" "$file"; then
    # Adicionar antes de handlePagination
    perl -i -pe 's/(.*)(const executionData = await handlePagination)/      \/\/ Adicionar Custom Response se especificado\n      addCustomResponseToQuery(queryParams, filters?.customResponse, this.logger);\n\n$1$2/m' "$file"
  fi
}

# Processar cada endpoint
for endpoint in "${ENDPOINTS[@]}"; do
  file="nodes/Hotmart/v1/actions/${endpoint}.operation.ts"
  
  if [ -f "$file" ]; then
    echo "📝 Corrigindo $endpoint..."
    
    # Aplicar correções
    add_field_to_collection "$file"
    add_custom_response_call "$file"
    
    echo "✅ $endpoint corrigido"
  else
    echo "⚠️  Arquivo não encontrado: $file"
  fi
done

echo "🎉 Correções concluídas!"
echo "📦 Executando build para verificar..."

npm run build

echo "✨ Processo finalizado!"