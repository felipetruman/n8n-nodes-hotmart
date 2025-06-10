#!/bin/bash

# Script para corrigir todos os testes de contrato

echo "🔧 Corrigindo testes de contrato..."

# Lista de arquivos para corrigir
CONTRACT_TESTS=(
  "__tests__/unit/actions/club/getModules.contract.test.ts"
  "__tests__/unit/actions/club/getPages.contract.test.ts"
  "__tests__/unit/actions/club/getProgress.contract.test.ts"
  "__tests__/unit/actions/coupon/create.contract.test.ts"
  "__tests__/unit/actions/coupon/delete.contract.test.ts"
  "__tests__/unit/actions/coupon/get.contract.test.ts"
  "__tests__/unit/actions/tickets/getAll.contract.test.ts"
  "__tests__/unit/actions/tickets/getInfo.contract.test.ts"
)

# Função para adicionar imports e mocks necessários
fix_contract_test() {
  local file=$1
  echo "Corrigindo: $file"
  
  # Adicionar import do queryBuilder se não existir
  if ! grep -q "queryBuilder" "$file"; then
    sed -i '' "/import.*requestTyped/a\\
import * as queryBuilder from '../../../../nodes/Hotmart/v1/helpers/queryBuilder';" "$file"
  fi
  
  # Adicionar mock do queryBuilder se não existir
  if ! grep -q "jest.mock.*queryBuilder" "$file"; then
    sed -i '' "/jest.mock.*requestTyped/a\\
jest.mock('../../../../nodes/Hotmart/v1/helpers/queryBuilder');" "$file"
  fi
  
  # Adicionar mock de credentials no beforeEach
  if ! grep -q "mockThis.getCredentials" "$file"; then
    sed -i '' "/mockApiRequest = /a\\
\\
    // Mock credentials\\
    mockThis.getCredentials.mockResolvedValue({\\
      environment: 'production',\\
      clientId: 'test-client-id',\\
      clientSecret: 'test-client-secret'\\
    });\\
\\
    // Mock buildQueryParams\\
    (queryBuilder.buildQueryParams as jest.Mock).mockImplementation((filters) => {\\
      const result: any = {};\\
      Object.entries(filters).forEach(([key, value]) => {\\
        if (key.includes('date') && typeof value === 'string') {\\
          result[key] = new Date(value).getTime();\\
        } else {\\
          result[key] = value;\\
        }\\
      });\\
      return result;\\
    });" "$file"
  fi
}

# Processar cada arquivo
for test_file in "${CONTRACT_TESTS[@]}"; do
  if [ -f "$test_file" ]; then
    fix_contract_test "$test_file"
  fi
done

echo "✅ Correções aplicadas!"