#!/bin/bash

# 🚀 START SCRIPT - n8n-hotmart
# Este script inicializa o ambiente de desenvolvimento

set -e

echo "🚀 Iniciando n8n-hotmart..."
echo ""

# Cores para output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Verificar se estamos na raiz do projeto
if [ ! -f "package.json" ] || [ ! -d "n8n-hotmart" ]; then
    echo "❌ Erro: Execute este script da raiz do projeto!"
    exit 1
fi

# Menu principal
echo -e "${BLUE}O que você deseja fazer?${NC}"
echo ""
echo "1) 🏗️  Build do node"
echo "2) 🧪 Executar testes"
echo "3) 📦 Instalar no n8n"
echo "4) 🚀 Iniciar n8n"
echo "5) 🔧 Modo desenvolvimento"
echo "6) 🤖 Sistema AI"
echo "7) 📚 Ver documentação"
echo "8) 🔄 Atualizar dependências"
echo ""

read -p "Escolha uma opção (1-8): " choice

case $choice in
    1)
        echo -e "\n${YELLOW}Building node...${NC}"
        cd n8n-hotmart && pnpm build
        echo -e "${GREEN}✅ Build concluído!${NC}"
        ;;
    2)
        echo -e "\n${YELLOW}Executando testes...${NC}"
        cd n8n-hotmart && pnpm test
        ;;
    3)
        echo -e "\n${YELLOW}Instalando no n8n...${NC}"
        cd n8n-hotmart
        pnpm build
        pnpm pack
        npm install --prefix ~/.n8n/nodes *.tgz
        rm *.tgz
        echo -e "${GREEN}✅ Node instalado!${NC}"
        ;;
    4)
        echo -e "\n${YELLOW}Iniciando n8n...${NC}"
        export N8N_LOG_LEVEL=info
        export NODE_OPTIONS="--max-old-space-size=4096"
        n8n start
        ;;
    5)
        echo -e "\n${YELLOW}Modo desenvolvimento...${NC}"
        cd n8n-hotmart && pnpm dev
        ;;
    6)
        echo -e "\n${BLUE}Sistema AI${NC}"
        echo "1) Inicializar sistema"
        echo "2) Criar snapshot"
        echo "3) Ver status"
        read -p "Escolha (1-3): " ai_choice
        
        case $ai_choice in
            1) ./ai/scripts/init-ai-system.sh ;;
            2) ./ai/scripts/snapshot.sh ;;
            3) cat ai/NOW.md ;;
            *) echo "Opção inválida" ;;
        esac
        ;;
    7)
        echo -e "\n${BLUE}Documentação disponível:${NC}"
        echo "- README.md principal"
        echo "- ai/START.md - Sistema AI"
        echo "- ai/NOW.md - Estado atual"
        echo "- ai/NEXT.md - Próximos passos"
        echo "- docs/guides/ - Guias"
        ;;
    8)
        echo -e "\n${YELLOW}Atualizando dependências...${NC}"
        cd n8n-hotmart && pnpm update
        echo -e "${GREEN}✅ Dependências atualizadas!${NC}"
        ;;
    *)
        echo "❌ Opção inválida!"
        exit 1
        ;;
esac

echo -e "\n${GREEN}Pronto!${NC}"