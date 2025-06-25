#!/bin/bash

# Lista de arquivos que precisam ser corrigidos
CONTRACT_FILES=(
  "__tests__/unit/actions/tickets/getAll.contract.test.ts"
  "__tests__/unit/actions/sales/getHistoricoVendas.contract.test.ts"
  "__tests__/unit/actions/sales/getResumoVendas.contract.test.ts"
  "__tests__/unit/actions/sales/getComissoesVendas.contract.test.ts"
  "__tests__/unit/actions/sales/getDetalhamentoPrecos.contract.test.ts"
  "__tests__/unit/actions/sales/getParticipantesVendas.contract.test.ts"
  "__tests__/unit/actions/product/getAll.contract.test.ts"
  "__tests__/unit/actions/subscription/getTransactions.contract.test.ts"
  "__tests__/unit/actions/subscription/getSummary.contract.test.ts"
)

# Para cada arquivo, corrigir o padrão de erro
for file in "${CONTRACT_FILES[@]}"; do
  echo "Fixing $file..."
  
  # Substituir o padrão de erro para não esperar metadata
  sed -i '' 's/expect(result\[0\]).toHaveLength(2); \/\/ metadata + error/expect(result[0]).toHaveLength(1); \/\/ only error (no metadata for errors)/g' "$file"
  
  # Corrigir o índice do erro de [1] para [0]
  sed -i '' 's/expect(result\[0\]\[1\]\.json)\.toHaveProperty('\''error'\''); \/\/ error is now at index 1 after metadata/expect(result[0][0].json).toHaveProperty('\''error'\'');/g' "$file"
  
  # Corrigir o acesso ao erro de [1] para [0]
  sed -i '' 's/expect(result\[0\]\[1\]\.json\.error)/expect(result[0][0].json.error)/g' "$file"
  
done

echo "Error tests fixed!"