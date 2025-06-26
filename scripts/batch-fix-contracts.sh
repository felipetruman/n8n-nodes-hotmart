#!/bin/bash

echo "🔧 Corrigindo arquivos de contrato em batch..."

# Lista de arquivos de contrato que ainda precisam correção
CONTRACT_FILES=(
  "__tests__/unit/actions/sales/getParticipantesVendas.contract.test.ts"
  "__tests__/unit/actions/sales/getDetalhamentoPrecos.contract.test.ts"
  "__tests__/unit/actions/sales/getHistoricoVendas.contract.test.ts"
  "__tests__/unit/actions/sales/getComissoesVendas.contract.test.ts"
  "__tests__/unit/actions/tickets/getAll.contract.test.ts"
  "__tests__/unit/actions/coupon/get.contract.test.ts"
  "__tests__/unit/actions/club/getAll.contract.test.ts"
)

for file in "${CONTRACT_FILES[@]}"; do
  if [ -f "$file" ]; then
    echo "📝 Processando: $file"
    
    # Aplicar correções padrão
    sed -i '' \
      -e 's/expect(result\[0\])\.toHaveLength(1);$/expect(result[0]).toHaveLength(2); \/\/ 1 item + 1 metadata/g' \
      -e 's/expect(result\[0\])\.toHaveLength(2);$/expect(result[0]).toHaveLength(3); \/\/ 2 items + 1 metadata/g' \
      -e 's/expect(result\[0\])\.toHaveLength(3);$/expect(result[0]).toHaveLength(4); \/\/ 3 items + 1 metadata/g' \
      -e 's/expect(result\[0\]\[0\]\.json)\.toEqual(mockResponse\.items\[0\]);$/expect(result[0][1].json).toEqual(mockResponse.items[0]); \/\/ Metadata no índice 0, dados começam no índice 1/g' \
      -e 's/expect(result\[0\]\[1\]\.json)\.toEqual(mockResponse\.items\[0\]);$/expect(result[0][1].json).toEqual(mockResponse.items[0]); \/\/ Metadata no índice 0, dados começam no índice 1/g' \
      "$file"
    
    # Corrigir casos de erro
    sed -i '' \
      -e '/expect(result\[0\]\[.*\]\.json)\.toHaveProperty.*error.*/{
        i\
      // Quando há erro e continueOnFail=true, apenas o erro é retornado, sem metadata\
      expect(result[0]).toHaveLength(1);
        s/expect(result\[0\]\[.*\]\.json)/expect(result[0][0].json)/
      }' \
      "$file"
  else
    echo "⚠️  Arquivo não encontrado: $file"
  fi
done

echo "✅ Correções aplicadas!"
echo "📊 Executando testes de contrato..."
npm test -- __tests__/unit/actions/*/*.contract.test.ts 2>&1 | grep -E "(Test Suites:|Tests:)" | tail -2