#!/bin/bash

echo "🔍 Procurando por arquivos com sintaxe quebrada..."

# Procurar por padrões de sintaxe quebrada
grep -r "\.json;" __tests__/ | grep -v "\.backup" || echo "✅ Nenhum arquivo com '.json;' encontrado"
grep -r "expect(result\[0\]\[1\]\.json;" __tests__/ | grep -v "\.backup" || echo "✅ Nenhum arquivo com sintaxe quebrada tipo 1"
grep -r "; //" __tests__/ | grep -v "\.backup" | grep -v "eslint" || echo "✅ Nenhum arquivo com '; //' encontrado"

# Procurar por outros padrões problemáticos
echo ""
echo "🔍 Verificando outros padrões problemáticos..."
grep -r "toHaveLength([0-9]*); // [0-9]* items" __tests__/ | grep -v "\.backup" || echo "✅ Nenhum problema de toHaveLength duplicado"

echo ""
echo "🔍 Rodando validação de sintaxe TypeScript..."
# Usar o compilador TypeScript para verificar sintaxe
find __tests__/ -name "*.test.ts" -not -name "*.backup" -exec npx tsc --noEmit {} \; 2>&1 | grep -E "error TS" | head -20 || echo "✅ Nenhum erro de sintaxe TypeScript encontrado"

echo ""
echo "💡 Se foram encontrados problemas, corrija manualmente ou restaure do backup."