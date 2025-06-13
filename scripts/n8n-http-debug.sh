#!/bin/bash

# 🔍 Script para debug de TODAS as requisições HTTP/HTTPS no n8n

# Cores
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

echo -e "${RED}🔍 N8N DEBUG - INTERCEPTANDO TODAS AS REQUISIÇÕES HTTP/HTTPS${NC}"
echo -e "${YELLOW}⚠️  AVISO: Isso mostrará TODAS as requisições, incluindo internas!${NC}\n"

# Configurações básicas do n8n
export N8N_PROTOCOL=http
export N8N_HOST=localhost
export N8N_PORT=5678
export N8N_LOG_LEVEL=info

# Injetar o interceptador usando NODE_OPTIONS
export NODE_OPTIONS="--require $(pwd)/scripts/http-interceptor.js"

echo -e "${BLUE}📋 Configurações:${NC}"
echo -e "   • Interceptador HTTP/HTTPS: ${GREEN}ATIVO${NC}"
echo -e "   • Porta: ${GREEN}5678${NC}"
echo -e "   • Logs incluem: ${GREEN}Todas as requisições HTTP/HTTPS${NC}"
echo -e ""
echo -e "${YELLOW}💡 Filtros úteis:${NC}"
echo -e "   • Apenas Hotmart: ${GREEN}| grep -i hotmart${NC}"
echo -e "   • Apenas erros: ${GREEN}| grep -E '(4[0-9]{2}|5[0-9]{2})'${NC}"
echo -e "   • Apenas POST/PUT: ${GREEN}| grep -E '(POST|PUT)'${NC}"
echo -e ""
echo -e "${YELLOW}🌐 n8n em: http://localhost:5678${NC}"
echo -e "${YELLOW}🛑 Para parar: Ctrl+C${NC}\n"

# Iniciar n8n com interceptador
n8n start