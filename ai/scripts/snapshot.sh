#!/bin/bash

# 📸 AI System Snapshot
# Salva o estado atual do sistema para referência futura

set -e

echo "📸 Criando snapshot do sistema AI..."
echo ""

# Criar diretório de snapshots se não existir
mkdir -p ai/snapshots

# Timestamp para o snapshot
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
SNAPSHOT_DIR="ai/snapshots/snapshot_$TIMESTAMP"

# Criar diretório do snapshot
mkdir -p "$SNAPSHOT_DIR"

# Copiar arquivos AI atuais
echo "📋 Salvando estado atual..."
cp ai/START.md "$SNAPSHOT_DIR/"
cp ai/NOW.md "$SNAPSHOT_DIR/"
cp ai/NEXT.md "$SNAPSHOT_DIR/"
cp ai/MEMORY.md "$SNAPSHOT_DIR/"

# Salvar informações do projeto
echo "📊 Coletando métricas..."
{
    echo "# Snapshot do Sistema - $TIMESTAMP"
    echo ""
    echo "## Estado do Projeto"
    echo ""
    
    # Versão
    if [ -f "n8n-hotmart/package.json" ]; then
        VERSION=$(grep '"version"' n8n-hotmart/package.json | cut -d'"' -f4)
        echo "- **Versão**: $VERSION"
    fi
    
    # Git status
    if [ -d ".git" ]; then
        BRANCH=$(git branch --show-current)
        COMMIT=$(git rev-parse --short HEAD)
        echo "- **Branch**: $BRANCH"
        echo "- **Commit**: $COMMIT"
    fi
    
    # Contagem de arquivos
    echo ""
    echo "## Métricas"
    echo ""
    
    if [ -d "n8n-hotmart/__tests__" ]; then
        TEST_COUNT=$(find n8n-hotmart/__tests__ -name "*.test.ts" -type f | wc -l)
        echo "- **Arquivos de teste**: $TEST_COUNT"
    fi
    
    if [ -d "n8n-hotmart/nodes" ]; then
        NODE_COUNT=$(find n8n-hotmart/nodes -name "*.ts" -type f | wc -l)
        echo "- **Arquivos do node**: $NODE_COUNT"
    fi
    
    # Tamanho do projeto
    if [ -d "n8n-hotmart" ]; then
        SIZE=$(du -sh n8n-hotmart | cut -f1)
        echo "- **Tamanho do node**: $SIZE"
    fi
    
} > "$SNAPSHOT_DIR/metrics.md"

# Criar índice de snapshots
echo "## Snapshot: $TIMESTAMP" >> ai/snapshots/INDEX.md
echo "- Local: $SNAPSHOT_DIR" >> ai/snapshots/INDEX.md
echo "- Data: $(date)" >> ai/snapshots/INDEX.md
echo "" >> ai/snapshots/INDEX.md

echo ""
echo "✅ Snapshot criado com sucesso!"
echo "📁 Local: $SNAPSHOT_DIR"
echo ""
echo "💡 Use este snapshot para restaurar o estado do sistema AI no futuro"