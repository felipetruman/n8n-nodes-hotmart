#!/bin/bash

# Script para mostrar APENAS requests HTTP do n8n

# Cores
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

echo -e "${BLUE}🔍 n8n - Modo Debug HTTP Requests${NC}"
echo -e "${YELLOW}Mostrando apenas requisições HTTP...${NC}"
echo -e ""

# Configurar para mostrar apenas requests
export N8N_LOG_LEVEL=warn  # Reduz logs gerais
export DEBUG=axios         # Mostra requests axios
export NODE_OPTIONS="--max-old-space-size=4096"

# Se quiser ainda mais limpo, use estas opções:
# export DEBUG=http*       # Mostra TODOS os requests HTTP
# export DEBUG=*request*   # Mostra tudo relacionado a requests

echo -e "${GREEN}✅ Configurações aplicadas:${NC}"
echo -e "   • Logs gerais: ${RED}reduzidos${NC}"
echo -e "   • HTTP requests: ${GREEN}visíveis${NC}"
echo -e ""
echo -e "${YELLOW}🌐 n8n em: http://localhost:5678${NC}"
echo -e ""

# Iniciar n8n mostrando apenas requests
n8n start 2>&1 | grep -E "(Request:|Response:|GET|POST|PUT|DELETE|PATCH|axios|→)"