#!/bin/bash

echo "🔧 Corrigindo imports de customResponseField em todos os endpoints..."

# Lista de endpoints para corrigir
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

# Função para adicionar customResponseField ao import existente
fix_import() {
  local file=$1
  
  # Verificar se já tem customResponseField no import
  if grep -q "customResponseField" "$file"; then
    echo "  ✓ customResponseField já está importado"
    return
  fi
  
  # Verificar se tem import de common.descriptions
  if grep -q "} from '\.\./common\.descriptions';" "$file"; then
    # Adicionar customResponseField ao import existente
    # Procurar a última vírgula ou item antes do } e adicionar customResponseField
    perl -i -pe "s/(.*)(}\s*from\s*'\.\.\/common\.descriptions';)/\$1,\n  customResponseField\n\$2/" "$file"
    echo "  ✅ Adicionado customResponseField ao import existente"
  else
    echo "  ⚠️  Não encontrado import de common.descriptions - verificar manualmente"
  fi
}

# Processar cada endpoint
for endpoint in "${ENDPOINTS[@]}"; do
  file="nodes/Hotmart/v1/actions/${endpoint}.operation.ts"
  
  if [ -f "$file" ]; then
    echo "📝 Processando $endpoint..."
    fix_import "$file"
  else
    echo "⚠️  Arquivo não encontrado: $file"
  fi
done

echo ""
echo "🔍 Verificando resultado..."
echo ""

# Verificar se todos os arquivos têm o import correto
echo "📊 Status dos imports:"
for endpoint in "${ENDPOINTS[@]}"; do
  file="nodes/Hotmart/v1/actions/${endpoint}.operation.ts"
  if [ -f "$file" ]; then
    if grep -q "customResponseField" "$file"; then
      echo "✅ $endpoint"
    else
      echo "❌ $endpoint - ainda falta o import"
    fi
  fi
done

echo ""
echo "✨ Processo concluído!"