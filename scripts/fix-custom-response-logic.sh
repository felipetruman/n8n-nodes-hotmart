#!/bin/bash

echo "🔧 Corrigindo lógica do Custom Response em todos os endpoints..."
echo ""

# 1. Corrigir subscription/getTransactions
echo "📝 Corrigindo subscription/getTransactions..."
cat > /tmp/fix-transactions.patch << 'EOF'
      Object.entries(additionalFilters).forEach(([key, value]) => {
        if (value !== undefined && value !== '') {
          // Pular customResponse - será tratado separadamente
          if (key === 'customResponse') {
            return;
          }
          // Converter datas para timestamp
          if (key === 'transaction_date' || key === 'end_transaction_date') {
            queryParams[key] = new Date(value).getTime();
          } else {
            queryParams[key] = value;
          }
        }
      });
EOF

# Aplicar correção
perl -i -pe 'BEGIN{undef $/;} s/Object\.entries\(additionalFilters\)\.forEach\(\(\[key, value\]\) => \{[^}]+\}\);/`cat \/tmp\/fix-transactions.patch`/smge' nodes/Hotmart/v1/actions/subscription/getTransactions.operation.ts

echo "✅ Corrigido loop para pular customResponse"

# 2. Padronizar todas as chamadas de addCustomResponseToQuery
echo ""
echo "📝 Padronizando chamadas de addCustomResponseToQuery..."

# Lista de correções específicas
declare -A CORRECTIONS
CORRECTIONS["subscription/getAll"]="filters?.customResponse"
CORRECTIONS["subscription/getSummary"]="customResponse"
CORRECTIONS["subscription/getTransactions"]="additionalFilters.customResponse"
CORRECTIONS["sales/getHistoricoVendas"]="customResponse"
CORRECTIONS["sales/getComissoesVendas"]="filters?.customResponse"
CORRECTIONS["sales/getDetalhamentoPrecos"]="filters?.customResponse"
CORRECTIONS["sales/getResumoVendas"]="filters?.customResponse"
CORRECTIONS["sales/getParticipantesVendas"]="filters?.customResponse"
CORRECTIONS["product/getAll"]="filters?.customResponse"
CORRECTIONS["coupon/get"]="filters?.customResponse"
CORRECTIONS["club/getAll"]="filters?.customResponse"
CORRECTIONS["tickets/getAll"]="filters?.customResponse"

for endpoint in "${!CORRECTIONS[@]}"; do
  file="nodes/Hotmart/v1/actions/${endpoint}.operation.ts"
  correct_value="${CORRECTIONS[$endpoint]}"
  
  if [ -f "$file" ]; then
    echo "  → $endpoint: usando $correct_value"
    
    # Substituir a linha de addCustomResponseToQuery
    perl -i -pe "s/addCustomResponseToQuery\([^,]+,\s*[^,]+,\s*this\.logger\);/addCustomResponseToQuery(queryParams, $correct_value, this.logger);/g" "$file"
    
    # Para alguns endpoints que usam 'qs' ao invés de 'queryParams'
    if [[ "$endpoint" == "subscription/getSummary" ]] || [[ "$endpoint" == "product/getAll" ]] || [[ "$endpoint" == "coupon/get" ]] || [[ "$endpoint" == "club/getAll" ]] || [[ "$endpoint" == "tickets/getAll" ]]; then
      perl -i -pe "s/addCustomResponseToQuery\(queryParams,/addCustomResponseToQuery(qs,/g" "$file"
    fi
  fi
done

echo ""
echo "🔍 Verificando resultado final..."
echo ""

# Verificar padrões finais
echo "📊 Padrões de chamada após correção:"
grep -h "addCustomResponseToQuery(" nodes/Hotmart/v1/actions/*/*.operation.ts | sed 's/^[[:space:]]*//' | sort | uniq -c | sort -nr

echo ""
echo "✨ Correções concluídas!"