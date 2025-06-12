#!/bin/bash

# Script para corrigir issues de compatibilidade AI identificadas
echo "🔧 Corrigindo issues de compatibilidade AI..."
echo "============================================"

# 1. Fix negotiate/generateNegotiation
echo "📝 Corrigindo negotiate/generateNegotiation..."

# Adicionar description no campo CPF/CNPJ
sed -i '' "s/displayName: 'CPF\/CNPJ do Pagador',/displayName: 'CPF\/CNPJ do Pagador',\n    description: 'Documento do pagador (CPF ou CNPJ) para identificação fiscal',/" \
  /Users/thaleslaray/code/projetos/n8n-hotmart/nodes/Hotmart/v1/actions/negotiate/generateNegotiation.operation.ts

# Adicionar description e placeholder no campo Valor do Desconto
sed -i '' "/displayName: 'Valor do Desconto',/,/}/ {
  /displayName: 'Valor do Desconto',/ {
    a\\
    description: 'Valor do desconto a ser aplicado no parcelamento em reais',
  }
  /type: 'number',/ {
    a\\
    placeholder: '100.00',
  }
}" /Users/thaleslaray/code/projetos/n8n-hotmart/nodes/Hotmart/v1/actions/negotiate/generateNegotiation.operation.ts

# 2. Fix subscription/cancel
echo "📝 Corrigindo subscription/cancel..."
sed -i '' "s/displayName: 'Opções',/displayName: 'Opções',\n      description: 'Configurações adicionais para o cancelamento da assinatura',/" \
  /Users/thaleslaray/code/projetos/n8n-hotmart/nodes/Hotmart/v1/actions/subscription/cancel.operation.ts

# 3. Fix subscription/cancelList
echo "📝 Corrigindo subscription/cancelList..."
sed -i '' "s/displayName: 'Opções',/displayName: 'Opções',\n      description: 'Configurações adicionais para o cancelamento em lote de assinaturas',/" \
  /Users/thaleslaray/code/projetos/n8n-hotmart/nodes/Hotmart/v1/actions/subscription/cancelList.operation.ts

# 4. Fix subscription/reactivate
echo "📝 Corrigindo subscription/reactivate..."
sed -i '' "s/displayName: 'Opções de Reativação',/displayName: 'Opções de Reativação',\n      description: 'Configurações para reativação e cobrança imediata da assinatura',/" \
  /Users/thaleslaray/code/projetos/n8n-hotmart/nodes/Hotmart/v1/actions/subscription/reactivate.operation.ts

# 5. Fix subscription/reactivateList
echo "📝 Corrigindo subscription/reactivateList..."
sed -i '' "s/displayName: 'Opções de Reativação',/displayName: 'Opções de Reativação',\n      description: 'Configurações para reativação e cobrança em lote de assinaturas',/" \
  /Users/thaleslaray/code/projetos/n8n-hotmart/nodes/Hotmart/v1/actions/subscription/reactivateList.operation.ts

echo ""
echo "✅ Correções aplicadas!"
echo ""
echo "🔍 Verificando correções..."
./scripts/analyze-ai-compatibility.sh | grep -E "Total de issues|Operações com problemas|Campos sem description|RESUMO"

echo ""
echo "🎯 Próximos passos:"
echo "1. Execute 'npm test' para verificar se os testes continuam passando"
echo "2. Execute './install && ./start-n8n' para testar no n8n"
echo "3. Teste com um AI Agent para validar as melhorias"