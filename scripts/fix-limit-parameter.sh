#!/bin/bash

# Script para corrigir o uso de 'limit' para 'maxResults' em todos os endpoints paginados

echo "🔧 Corrigindo parâmetro 'limit' para 'maxResults' em todos os endpoints..."

# Lista de arquivos a corrigir
files=(
  "nodes/Hotmart/v1/actions/club/getAll.operation.ts"
  "nodes/Hotmart/v1/actions/tickets/getAll.operation.ts"
  "nodes/Hotmart/v1/actions/sales/getResumoVendas.operation.ts"
  "nodes/Hotmart/v1/actions/sales/getParticipantesVendas.operation.ts"
  "nodes/Hotmart/v1/actions/sales/getComissoesVendas.operation.ts"
  "nodes/Hotmart/v1/actions/sales/getHistoricoVendas.operation.ts"
  "nodes/Hotmart/v1/actions/sales/getDetalhamentoPrecos.operation.ts"
  "nodes/Hotmart/v1/actions/coupon/get.operation.ts"
  "nodes/Hotmart/v1/actions/product/getAll.operation.ts"
  "nodes/Hotmart/v1/actions/subscription/getTransactions.operation.ts"
  "nodes/Hotmart/v1/actions/subscription/getSummary.operation.ts"
)

# Fazer backup antes
echo "📦 Criando backup..."
mkdir -p backups/fix-limit-$(date +%Y%m%d_%H%M%S)

for file in "${files[@]}"; do
  if [ -f "$file" ]; then
    echo "📝 Processando: $file"
    
    # Backup
    cp "$file" "backups/fix-limit-$(date +%Y%m%d_%H%M%S)/$(basename $file)"
    
    # Substituir getNodeParameter('limit' por getNodeParameter('maxResults'
    sed -i '' "s/getNodeParameter('limit'/getNodeParameter('maxResults'/g" "$file"
    
    # Remover importação de limitOption e adicionar maxResultsOption se necessário
    # Primeiro, verificar se já importa maxResultsOption
    if ! grep -q "maxResultsOption" "$file"; then
      # Se importa limitOption, substituir por maxResultsOption
      sed -i '' "s/limitOption/maxResultsOption/g" "$file"
    else
      # Se já tem maxResultsOption, apenas remover limitOption
      sed -i '' "/limitOption,/d" "$file"
      # Remover linha vazia se houver
      sed -i '' "s/,\n  maxResultsOption,/, maxResultsOption,/g" "$file"
    fi
    
    # Remover definição duplicada de limitOption nos campos
    # Isso é mais complexo e precisa ser feito manualmente ou com um script mais elaborado
    
    echo "✅ Concluído: $file"
  else
    echo "⚠️ Arquivo não encontrado: $file"
  fi
done

echo ""
echo "🎉 Correção concluída!"
echo "📁 Backup salvo em: backups/fix-limit-$(date +%Y%m%d_%H%M%S)"
echo ""
echo "⚠️ IMPORTANTE: Alguns arquivos podem precisar de ajustes manuais:"
echo "1. Remover definições duplicadas de campos (limitOption vs maxResultsOption)"
echo "2. Verificar se as importações estão corretas"
echo "3. Executar 'npm test' para garantir que tudo está funcionando"