#!/bin/bash

# 🤖 Initialize AI System
# Este script prepara o sistema AI para uso

set -e

echo "🤖 Inicializando Sistema AI..."
echo ""

# Verificar se os arquivos base existem
if [ ! -f "ai/START.md" ]; then
    echo "❌ Erro: Arquivos AI não encontrados!"
    echo "Execute este script da raiz do projeto."
    exit 1
fi

# Criar timestamp
TIMESTAMP=$(date +"%Y-%m-%d %H:%M:%S")

# Atualizar NOW.md com timestamp
echo "" >> ai/NOW.md
echo "---" >> ai/NOW.md
echo "**Sistema AI inicializado em**: $TIMESTAMP" >> ai/NOW.md

# Verificar estado do projeto
echo "📊 Verificando estado do projeto..."
echo ""

# Contar testes
if [ -d "n8n-hotmart/__tests__" ]; then
    TEST_COUNT=$(find n8n-hotmart/__tests__ -name "*.test.ts" -type f | wc -l)
    echo "✅ Testes encontrados: $TEST_COUNT arquivos"
fi

# Verificar node_modules
if [ -d "n8n-hotmart/node_modules" ]; then
    echo "✅ Dependências instaladas"
else
    echo "⚠️  Dependências não instaladas - execute: cd n8n-hotmart && pnpm install"
fi

# Verificar build
if [ -d "n8n-hotmart/dist" ]; then
    echo "✅ Build encontrado"
else
    echo "⚠️  Build não encontrado - execute: cd n8n-hotmart && pnpm build"
fi

echo ""
echo "📚 Documentação AI:"
echo "- START.md: Contexto e início"
echo "- NOW.md: Estado atual"
echo "- NEXT.md: Próximos passos"
echo "- MEMORY.md: Histórico"

echo ""
echo "✨ Sistema AI pronto para uso!"
echo ""
echo "💡 Dica: Use './ai/scripts/snapshot.sh' para salvar o estado atual"