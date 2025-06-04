#!/bin/bash

# Script rápido para verificação pré-commit
# Uso: ./scripts/pre-commit-check.sh

echo "🚀 Verificação Rápida Pré-Commit"
echo "================================"

# 1. Lint fix automático
echo "🧹 Corrigindo lint..."
npm run lint:fix --silent

# 2. Verificar tipos
echo "📘 Verificando tipos..."
if ! npm run typecheck --silent; then
  echo "❌ Erros de tipo! Corrija antes de continuar."
  exit 1
fi

# 3. Testes rápidos
echo "🧪 Rodando testes..."
if ! npm test -- --passWithNoTests --silent; then
  echo "❌ Testes falhando! Corrija antes de continuar."
  exit 1
fi

# 4. Build
echo "🔨 Verificando build..."
if ! npm run build --silent; then
  echo "❌ Build falhou! Corrija antes de continuar."
  exit 1
fi

echo ""
echo "✅ Tudo OK! Pronto para commit."
echo ""
echo "Sugestão de mensagem de commit:"
echo "  feat: implementar [funcionalidade]"
echo "  fix: corrigir [bug]"
echo "  chore: atualizar [configuração]"
echo "  docs: documentar [feature]"