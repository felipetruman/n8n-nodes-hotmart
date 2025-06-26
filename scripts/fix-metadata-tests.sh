#!/bin/bash

# Script para corrigir testes que precisam acomodar metadata como primeiro item

echo "🔧 Iniciando correção dos testes para acomodar sistema de metadata..."

# Lista de arquivos de teste que precisam ser atualizados
TEST_FILES=(
  "__tests__/unit/actions/club/getAll.contract.test.ts"
  "__tests__/unit/actions/coupon/get.contract.test.ts"
  "__tests__/unit/actions/sales/getComissoesVendas.contract.test.ts"
  "__tests__/unit/actions/sales/getDetalhamentoPrecos.contract.test.ts"
  "__tests__/unit/actions/sales/getHistoricoVendas.contract.test.ts"
  "__tests__/unit/actions/sales/getParticipantesVendas.contract.test.ts"
  "__tests__/unit/actions/sales/getResumoVendas.contract.test.ts"
  "__tests__/unit/actions/subscription/getAll.contract.test.ts"
  "__tests__/unit/actions/subscription/getSummary.contract.test.ts"
  "__tests__/unit/actions/subscription/getTransactions.contract.test.ts"
  "__tests__/unit/actions/tickets/getAll.contract.test.ts"
  "__tests__/unit/actions/club/getAll.test.ts"
  "__tests__/unit/actions/coupon/get.test.ts"
  "__tests__/unit/actions/product/getAll.test.ts"
  "__tests__/unit/actions/sales/getComissoesVendas.test.ts"
  "__tests__/unit/actions/sales/getDetalhamentoPrecos.test.ts"
  "__tests__/unit/actions/sales/getHistoricoVendas.test.ts"
  "__tests__/unit/actions/sales/getParticipantesVendas.test.ts"
  "__tests__/unit/actions/sales/getResumoVendas.test.ts"
  "__tests__/unit/actions/subscription/getAll.test.ts"
  "__tests__/unit/actions/subscription/getSummary.test.ts"
  "__tests__/unit/actions/subscription/getTransactions.test.ts"
  "__tests__/unit/actions/tickets/getAll.test.ts"
  "__tests__/unit/actions/club/getModules.test.ts"
  "__tests__/unit/actions/club/getPages.test.ts"
  "__tests__/unit/actions/club/getStudentProgress.test.ts"
  "__tests__/unit/actions/club/getStudents.test.ts"
  "__tests__/unit/actions/subscription/getAll.limit-test.ts"
  "__tests__/unit/actions/subscription/getAll.pagination.test.ts"
  "__tests__/unit/actions/subscription/getAll.quickPeriod.test.ts"
  "__tests__/unit/actions/subscription/exemplo-real.test.ts"
)

# Função para atualizar arquivos de teste
update_test_file() {
  local file="$1"
  echo "📝 Atualizando: $file"
  
  # Fazer backup
  cp "$file" "${file}.backup"
  
  # Padrões comuns a serem atualizados
  # 1. expect(result[0]).toHaveLength(N) → toHaveLength(N+1)
  # 2. expect(result[0][X]) → expect(result[0][X+1])
  
  # Usar sed para fazer as substituições
  # Esta é uma abordagem simplificada - pode precisar de ajustes manuais
  sed -i '' \
    -e 's/expect(result\[0\])\.toHaveLength(\([0-9]*\))/expect(result[0]).toHaveLength(\1 + 1)/g' \
    -e 's/result\[0\]\[0\]/result[0][1]/g' \
    -e 's/result\[0\]\[1\]/result[0][2]/g' \
    -e 's/result\[0\]\[2\]/result[0][3]/g' \
    "$file"
  
  # Adicionar comentários explicativos
  sed -i '' \
    -e 's/toHaveLength(\([0-9]*\) + 1)/toHaveLength(\1 + 1) \/\/ +1 for metadata/g' \
    "$file"
}

# Processar cada arquivo
for file in "${TEST_FILES[@]}"; do
  if [ -f "$file" ]; then
    update_test_file "$file"
  else
    echo "⚠️  Arquivo não encontrado: $file"
  fi
done

echo "✅ Correção automatizada concluída!"
echo "⚠️  IMPORTANTE: Revise manualmente cada arquivo para garantir que as correções estão corretas."
echo "📋 Próximos passos:"
echo "   1. Rodar npm test para verificar quais testes ainda falham"
echo "   2. Ajustar manualmente casos especiais"
echo "   3. Remover arquivos .backup após verificação"