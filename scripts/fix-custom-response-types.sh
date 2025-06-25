#!/bin/bash

echo "🔧 Corrigindo tipos de customResponse em todos os endpoints..."
echo ""

# Lista de endpoints que precisam ter customResponse no tipo de filters
ENDPOINTS=(
  "club/getAll"
  "tickets/getAll"
  "coupon/get"
  "sales/getDetalhamentoPrecos"
  "sales/getResumoVendas"
  "sales/getParticipantesVendas"
)

# Função para adicionar customResponse ao tipo
fix_type() {
  local file=$1
  
  # Procurar pela definição do tipo de filters/additionalFilters
  # Adicionar customResponse?: string; antes do fechamento
  
  # Para filters
  if grep -q "getNodeParameter.*'filters'.*as {" "$file"; then
    # Verificar se já tem customResponse
    if ! grep -A20 "getNodeParameter.*'filters'.*as {" "$file" | grep -q "customResponse\?:"; then
      echo "  → Adicionando customResponse ao tipo filters"
      # Adicionar antes do último };
      perl -i -pe 'BEGIN{$found=0} 
        if (/getNodeParameter.*filters.*as \{/) { $found=1; }
        if ($found && /\};/) { 
          s/(\s*)\};/$1  customResponse?: string;\n$1};/; 
          $found=0; 
        }' "$file"
    else
      echo "  ✓ customResponse já existe no tipo filters"
    fi
  fi
  
  # Para additionalFilters (como em getTransactions)
  if grep -q "getNodeParameter.*'additionalFilters'.*as {" "$file"; then
    # Verificar se já tem customResponse
    if ! grep -A20 "getNodeParameter.*'additionalFilters'.*as {" "$file" | grep -q "customResponse\?:"; then
      echo "  → Adicionando customResponse ao tipo additionalFilters"
      # Adicionar antes do último };
      perl -i -pe 'BEGIN{$found=0} 
        if (/getNodeParameter.*additionalFilters.*as \{/) { $found=1; }
        if ($found && /\};/) { 
          s/(\s*)\};/$1  customResponse?: string;\n$1};/; 
          $found=0; 
        }' "$file"
    else
      echo "  ✓ customResponse já existe no tipo additionalFilters"
    fi
  fi
}

# Processar cada endpoint
for endpoint in "${ENDPOINTS[@]}"; do
  file="nodes/Hotmart/v1/actions/${endpoint}.operation.ts"
  
  if [ -f "$file" ]; then
    echo "📝 Processando $endpoint..."
    fix_type "$file"
  else
    echo "⚠️  Arquivo não encontrado: $file"
  fi
done

echo ""
echo "🔍 Verificando resultado..."
echo ""

# Verificar todos os endpoints
ALL_ENDPOINTS=(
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

echo "📊 Status dos tipos customResponse:"
for endpoint in "${ALL_ENDPOINTS[@]}"; do
  file="nodes/Hotmart/v1/actions/${endpoint}.operation.ts"
  if [ -f "$file" ]; then
    # Verificar em filters ou additionalFilters
    if grep -A20 "getNodeParameter.*filters.*as {" "$file" 2>/dev/null | grep -q "customResponse\?:" || \
       grep -A20 "getNodeParameter.*additionalFilters.*as {" "$file" 2>/dev/null | grep -q "customResponse\?:"; then
      echo "✅ $endpoint"
    else
      echo "❌ $endpoint - falta customResponse no tipo"
    fi
  fi
done

echo ""
echo "✨ Processo concluído!"