#!/bin/bash

echo "🔧 Corrigindo sintaxe quebrada .json; em todos os arquivos de teste..."

# Corrigir padrão quebrado .json;
find __tests__/ -name "*.test.ts" -not -name "*.backup" -exec sed -i '' 's/\.json; \/\/ Metadata no índice 0, dados começam no índice 1/\.json/g' {} \;

echo "✅ Sintaxe corrigida!"
echo "📊 Verificando quantas ocorrências restam..."
REMAINING=$(grep -r "\.json;" __tests__/ | grep -v "\.backup" | wc -l)
echo "Ocorrências restantes: $REMAINING"