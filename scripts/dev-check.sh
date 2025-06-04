#!/bin/bash

# Script de verificação completa antes de commit
# Uso: ./scripts/dev-check.sh

set -e  # Parar em caso de erro

echo "🔍 Verificando estado do projeto..."
echo "=================================="

# 1. Verificar branch
BRANCH=$(git branch --show-current)
if [ "$BRANCH" = "main" ]; then
  echo "⚠️  AVISO: Você está no branch main!"
  echo "Crie um branch para sua feature: git checkout -b feat/nome-da-feature"
  exit 1
fi
echo "✅ Branch: $BRANCH"

# 2. Testes
echo -e "\n📋 Rodando testes..."
if npm test -- --passWithNoTests > /dev/null 2>&1; then
  echo "✅ Testes passando"
else
  echo "❌ Testes falharam!"
  echo "Execute: npm test"
  exit 1
fi

# 3. Testes de estrutura
echo -e "\n🏗️  Verificando estrutura de campos..."
if npm run test:structure -- --passWithNoTests > /dev/null 2>&1; then
  echo "✅ Estrutura OK"
else
  echo "⚠️  Problemas de estrutura detectados"
  echo "Execute: npm run test:structure"
fi

# 4. Lint
echo -e "\n🧹 Verificando lint..."
if npm run lint > /dev/null 2>&1; then
  echo "✅ Lint OK"
else
  echo "⚠️  Problemas de lint detectados"
  echo "Corrigindo automaticamente..."
  npm run lint:fix
  echo "✅ Lint corrigido"
fi

# 5. TypeScript
echo -e "\n📘 Verificando tipos..."
if npm run typecheck > /dev/null 2>&1; then
  echo "✅ TypeScript OK"
else
  echo "❌ Erros de tipo encontrados!"
  echo "Execute: npm run typecheck"
  exit 1
fi

# 6. Build
echo -e "\n🔨 Fazendo build..."
if npm run build > /dev/null 2>&1; then
  echo "✅ Build bem-sucedido"
else
  echo "❌ Build falhou!"
  exit 1
fi

# 7. Verificar testes faltando
echo -e "\n🔎 Verificando testes faltando..."
MISSING=$(npm run test:missing 2>/dev/null | grep "Total de testes faltando:" | grep -o '[0-9]*' | tail -1)
if [ "$MISSING" -gt "0" ]; then
  echo "⚠️  $MISSING testes faltando"
  echo "Execute: npm run test:missing"
else
  echo "✅ Todos os testes necessários presentes"
fi

# 8. Relatório final
echo -e "\n📊 Gerando relatório de qualidade..."
SCORE=$(npm run test:quality-report 2>/dev/null | grep "Score Total:" | grep -o '[0-9]*' | head -1)
if [ -n "$SCORE" ]; then
  if [ "$SCORE" -ge "85" ]; then
    echo "✅ Score de qualidade: $SCORE/100"
  else
    echo "⚠️  Score de qualidade: $SCORE/100 (mínimo: 85)"
  fi
fi

# Resumo
echo -e "\n=================================="
echo "📋 RESUMO:"
echo "=================================="
echo "✅ Testes: OK"
echo "✅ Lint: OK" 
echo "✅ TypeScript: OK"
echo "✅ Build: OK"

if [ "$MISSING" -gt "0" ]; then
  echo "⚠️  Testes faltando: $MISSING"
fi

echo -e "\n✅ Projeto pronto para commit!"
echo -e "\nPróximos passos:"
echo "1. git add ."
echo "2. git commit -m \"feat: sua mensagem\""
echo "3. ./install  (para testar no n8n)"
echo "4. git push origin $BRANCH"