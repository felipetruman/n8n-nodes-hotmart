#!/bin/bash

# 🔍 Debug específico para requisições HTTP da Hotmart

echo "🔥 Debug HTTP Hotmart - Mostrando apenas requisições para API Hotmart"
echo "=================================================="
echo ""

# Configurações mínimas
export LOG_LEVEL=info
export N8N_LOG_LEVEL=info

# Iniciar n8n filtrando apenas Hotmart
n8n start 2>&1 | grep --line-buffered -iE "(hotmart|developers-api\.hotmart|sandbox\.hotmart)" | grep -E "(HTTP|GET|POST|PUT|DELETE|→|←|Status|Bearer)" | while IFS= read -r line; do
    # Destacar informações importantes
    if [[ $line == *"GET"* ]]; then
        echo -e "🔵 [$(date '+%H:%M:%S')] $line"
    elif [[ $line == *"POST"* ]]; then
        echo -e "🟢 [$(date '+%H:%M:%S')] $line"
    elif [[ $line == *"DELETE"* ]]; then
        echo -e "🔴 [$(date '+%H:%M:%S')] $line"
    elif [[ $line == *"401"* ]] || [[ $line == *"403"* ]]; then
        echo -e "⚠️  [$(date '+%H:%M:%S')] $line"
    elif [[ $line == *"200"* ]] || [[ $line == *"201"* ]]; then
        echo -e "✅ [$(date '+%H:%M:%S')] $line"
    else
        echo -e "   [$(date '+%H:%M:%S')] $line"
    fi
done