#!/bin/bash

# Script para monitorar apenas requests da API Hotmart

echo "🔍 Monitorando requests da API Hotmart..."
echo "================================================"

# Cores para melhor visualização
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[0;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Função para formatar e exibir requests
format_request() {
    while IFS= read -r line; do
        if [[ $line == *"Hotmart API Request"* ]]; then
            echo -e "\n${BLUE}━━━ REQUEST ━━━${NC}"
            echo "$line" | sed 's/.*"url":"\([^"]*\)".*/URL: \1/'
            echo "$line" | grep -o '"method":"[^"]*"' | sed 's/"method":"/Method: /' | sed 's/"//'
            
            # Extrair e formatar queryParams
            if [[ $line == *"queryParams"* ]]; then
                echo -e "${YELLOW}Query Params:${NC}"
                echo "$line" | grep -o '"queryParams":{[^}]*}' | sed 's/"queryParams"://' | jq '.' 2>/dev/null || echo "$line" | grep -o '"queryParams":{[^}]*}'
            fi
        elif [[ $line == *"Hotmart API Response"* ]]; then
            echo -e "${GREEN}━━━ RESPONSE ━━━${NC}"
            echo "$line" | grep -o '"status":[0-9]*' | sed 's/"status":/Status: /'
            
            # Mostrar total de items se existir
            if [[ $line == *"total_results"* ]]; then
                echo "$line" | grep -o '"total_results":[0-9]*' | sed 's/"total_results":/Total Results: /'
            fi
        elif [[ $line == *"Hotmart API Rate Limit"* ]]; then
            echo -e "${RED}━━━ RATE LIMIT ━━━${NC}"
            echo "$line" | grep -o '"remaining":[0-9]*' | sed 's/"remaining":/Remaining: /'
            echo "$line" | grep -o '"limit":[0-9]*' | sed 's/"limit":/Limit: /'
        fi
    done
}

# Se passar arquivo como parâmetro, ler dele
if [ -n "$1" ]; then
    echo "Lendo do arquivo: $1"
    grep -E "(Hotmart API Request|Hotmart API Response|Hotmart API Rate Limit)" "$1" | format_request
else
    echo "Monitorando logs em tempo real..."
    echo "Dica: Execute './debug-n8n' em outro terminal"
    echo ""
    
    # Tentar diferentes locais de log
    if command -v n8n &> /dev/null; then
        # Se n8n está rodando, pegar output direto
        n8n start 2>&1 | grep -E "(Hotmart API Request|Hotmart API Response|Hotmart API Rate Limit)" | format_request
    else
        echo "Por favor, inicie o n8n com './debug-n8n' em outro terminal"
        exit 1
    fi
fi