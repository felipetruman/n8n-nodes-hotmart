#!/bin/bash

echo "🔧 Corrigindo sintaxe quebrada .json..."

# Fazer backup dos arquivos
echo "📦 Criando backups..."
find __tests__/ -name "*.test.ts" -not -name "*.backup" -exec cp {} {}.syntax-backup \;

# Corrigir o padrão quebrado
echo "🔨 Aplicando correções..."
find __tests__/ -name "*.test.ts" -not -name "*.backup" -exec sed -i '' 's/\.json; \/\/ Metadata no índice 0, dados começam no índice 1)/\.json)/g' {} \;

# Contar arquivos corrigidos
FIXED_COUNT=$(find __tests__/ -name "*.test.ts" -exec grep -l "\.json)" {} \; | wc -l)

echo "✅ Sintaxe corrigida em aproximadamente $FIXED_COUNT arquivos"
echo ""
echo "💡 Próximos passos:"
echo "   1. Execute: npm test"
echo "   2. Se tudo estiver OK, remova os backups: find __tests__/ -name '*.syntax-backup' -delete"