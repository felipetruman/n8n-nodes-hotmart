#!/bin/bash

echo "🔍 Verificando todos os links do README.md..."
echo "==========================================="

# Cores para output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Contadores
total=0
working=0
broken=0
local_missing=0

# Função para verificar URL
check_url() {
    local url=$1
    local response=$(curl -s -o /dev/null -w "%{http_code}" -L "$url" 2>/dev/null)
    
    if [[ $response -ge 200 && $response -lt 400 ]]; then
        echo -e "${GREEN}✓ $url${NC}"
        ((working++))
    else
        echo -e "${RED}✗ $url (HTTP $response)${NC}"
        ((broken++))
    fi
    ((total++))
}

# Função para verificar arquivo local
check_local_file() {
    local file=$1
    
    if [[ -f "$file" ]]; then
        echo -e "${GREEN}✓ $file${NC}"
        ((working++))
    else
        echo -e "${RED}✗ $file (arquivo não encontrado)${NC}"
        ((local_missing++))
    fi
    ((total++))
}

echo -e "\n📊 Verificando URLs externas..."
echo "--------------------------------"

# URLs do README
check_url "https://img.shields.io/badge/n8n-community-orange?style=for-the-badge"
check_url "https://img.shields.io/badge/Hotmart-API-red?style=for-the-badge"
check_url "https://img.shields.io/badge/TypeScript-100%25-blue?style=for-the-badge"
check_url "https://img.shields.io/badge/Coverage-100%25-brightgreen?style=for-the-badge"
check_url "https://img.shields.io/badge/Tests-1300+-success?style=for-the-badge"
check_url "https://github.com/thaleslaray/n8n-nodes-hotmart.git"
check_url "https://github.com/thaleslaray/n8n-nodes-hotmart"
check_url "https://github.com/thaleslaray"

echo -e "\n📁 Verificando arquivos de documentação local..."
echo "------------------------------------------------"

# Arquivos de documentação mencionados
check_local_file "docs/INSTALLATION.md"
check_local_file "docs/WEBHOOKS.md"
check_local_file "docs/EXAMPLES.md"
check_local_file "docs/API-REFERENCE.md"
check_local_file "docs/TROUBLESHOOTING.md"

echo -e "\n📊 RESUMO"
echo "========="
echo -e "Total de links verificados: ${YELLOW}$total${NC}"
echo -e "Links funcionando: ${GREEN}$working${NC}"
echo -e "Links quebrados: ${RED}$broken${NC}"
echo -e "Arquivos locais faltando: ${RED}$local_missing${NC}"

if [[ $broken -gt 0 || $local_missing -gt 0 ]]; then
    echo -e "\n${RED}⚠️  Foram encontrados problemas!${NC}"
    exit 1
else
    echo -e "\n${GREEN}✅ Todos os links estão funcionando!${NC}"
fi