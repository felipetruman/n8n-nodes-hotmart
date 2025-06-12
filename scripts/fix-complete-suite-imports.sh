#!/bin/bash

# Script para corrigir os imports nos testes da suite completa

echo "🔧 Corrigindo imports da suite completa..."

# Diretório dos testes
TEST_DIR="__tests__/complete-suite"

# Corrigir imports de operações (remover um nível de ../
find $TEST_DIR -name "*.test.ts" -exec sed -i '' 's|../../../../../nodes/|../../../../nodes/|g' {} \;

# Corrigir imports de helpers (remover um nível de ../
find $TEST_DIR -name "*.test.ts" -exec sed -i '' 's|../../../../helpers/|../helpers/|g' {} \;

# Corrigir imports específicos no edge-cases.test.ts
sed -i '' 's|../../nodes/|../../../nodes/|g' $TEST_DIR/edge-cases.test.ts

# Corrigir imports específicos no coverage-gaps.test.ts
sed -i '' 's|../../nodes/|../../../nodes/|g' $TEST_DIR/coverage-gaps.test.ts

# Corrigir imports específicos no force-100-coverage.test.ts
sed -i '' 's|../../nodes/|../../../nodes/|g' $TEST_DIR/force-100-coverage.test.ts

echo "✅ Imports corrigidos!"