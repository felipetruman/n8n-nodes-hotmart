#!/bin/bash

echo "🔧 Corrigindo imports dos testes para nova estrutura..."

# Corrigir imports para nodes
find __tests__ -name "*.test.ts" -type f -exec sed -i '' 's|nodes/Hotmart|n8n-hotmart/nodes/Hotmart|g' {} \;

# Corrigir imports para credentials  
find __tests__ -name "*.test.ts" -type f -exec sed -i '' 's|credentials/Hotmart|n8n-hotmart/credentials/Hotmart|g' {} \;

echo "✅ Imports dos testes corrigidos!"