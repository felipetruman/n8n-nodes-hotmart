#!/bin/bash

# Script de instalação do n8n-nodes-hotmart
# Este script automatiza todo o processo de build e instalação

set -e

echo "🚀 Iniciando instalação do n8n-nodes-hotmart..."

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Função para logging
log() {
    echo -e "${GREEN}[$(date +'%H:%M:%S')]${NC} $1"
}

warn() {
    echo -e "${YELLOW}[$(date +'%H:%M:%S')] WARNING:${NC} $1"
}

error() {
    echo -e "${RED}[$(date +'%H:%M:%S')] ERROR:${NC} $1"
    exit 1
}

# Verificar se estamos no diretório correto
if [ ! -f "package.json" ]; then
    error "package.json não encontrado. Execute este script na raiz do projeto."
fi

# Instalar dependências
log "📦 Instalando dependências..."
npm install

# Build do projeto
log "🔨 Fazendo build do projeto..."
npm run build

# Criar pacote
log "📋 Criando pacote npm..."
npm pack

# Encontrar o arquivo .tgz mais recente
TGZ_FILE=$(ls -t *.tgz 2>/dev/null | head -n1)

if [ -z "$TGZ_FILE" ]; then
    error "Arquivo .tgz não encontrado após npm pack"
fi

log "📦 Pacote criado: $TGZ_FILE"

# Instalar no n8n
log "⚙️ Instalando no n8n..."
N8N_NODES_DIR="$HOME/.n8n/nodes"

# Criar diretório se não existir
mkdir -p "$N8N_NODES_DIR"

# Instalar usando npm
if npm install --prefix "$N8N_NODES_DIR" "./$TGZ_FILE"; then
    log "✅ Instalação concluída com sucesso!"
    log "📋 Para usar:"
    log "   1. Reinicie o n8n se estiver rodando"
    log "   2. O nó Hotmart estará disponível na categoria 'Sales'"
    
    # Verificar se n8n está rodando
    if pgrep -f "n8n" > /dev/null; then
        warn "n8n está rodando. Reinicie-o para ver as mudanças:"
        echo "   pkill -f n8n && n8n start"
    fi
else
    error "Falha na instalação no n8n"
fi

log "🎉 Processo concluído!"