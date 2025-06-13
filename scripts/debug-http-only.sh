#!/bin/bash

# 🔍 Script para debug apenas de requisições HTTP no n8n

# Cores
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

echo -e "${BLUE}🌐 DEBUG HTTP - Apenas requisições${NC}"
echo -e "${YELLOW}Mostrando apenas tráfego HTTP...${NC}\n"

# Configurações mínimas para logs HTTP
export LOG_LEVEL=info
export N8N_LOG_LEVEL=info
export N8N_LOG_OUTPUT=console

# Desabilitar logs desnecessários
unset DEBUG
unset N8N_DIAGNOSTICS_ENABLED
unset N8N_WORKFLOW_DEBUG

# Configurações básicas
export N8N_PROTOCOL=http
export N8N_HOST=localhost
export N8N_PORT=5678

echo -e "${GREEN}Filtros ativos:${NC}"
echo -e "  • Requisições HTTP (GET, POST, PUT, DELETE)"
echo -e "  • URLs de API"
echo -e "  • Status codes"
echo -e "  • Headers importantes"
echo -e ""
echo -e "${YELLOW}🌐 n8n em: http://localhost:5678${NC}"
echo -e "${YELLOW}🛑 Para parar: Ctrl+C${NC}\n"

# Iniciar n8n filtrando apenas HTTP
n8n start 2>&1 | grep --line-buffered -E "(HTTP|Request to:|Response from:|Status:|→|←|GET|POST|PUT|DELETE|PATCH|https://|http://|401|403|404|500)" | while IFS= read -r line; do
    # Colorir métodos HTTP
    line=$(echo "$line" | sed -E "s/(GET|POST|PUT|DELETE|PATCH)/${GREEN}\1${NC}/g")
    # Colorir status codes
    line=$(echo "$line" | sed -E "s/(200|201|204)/${GREEN}\1${NC}/g")
    line=$(echo "$line" | sed -E "s/(400|401|403|404)/${YELLOW}\1${NC}/g")
    line=$(echo "$line" | sed -E "s/(500|502|503)/${RED}\1${NC}/g")
    # Colorir URLs
    line=$(echo "$line" | sed -E "s/(https?:\/\/[^ ]+)/${BLUE}\1${NC}/g")
    
    echo -e "[$(date '+%H:%M:%S')] $line"
done