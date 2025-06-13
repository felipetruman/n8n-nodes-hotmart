#!/bin/bash

echo "🌐 Iniciando n8n com proxy HTTP para debug"
echo "=========================================="

# Verificar se mitmproxy está instalado
if ! command -v mitmweb &> /dev/null; then
    echo "📦 Instalando mitmproxy..."
    brew install mitmproxy || {
        echo "❌ Erro ao instalar. Tente: pip install mitmproxy"
        exit 1
    }
fi

echo "✅ Iniciando proxy web na porta 8080..."
echo "🌐 Interface web do proxy: http://localhost:8081"
echo ""

# Iniciar mitmweb em background
mitmweb --no-web-open-browser &
PROXY_PID=$!

sleep 2

echo "🚀 Iniciando n8n com proxy configurado..."
echo "Configure no n8n:"
echo "  Settings > n8n API > HTTP Request Options"
echo "  Proxy: http://localhost:8080"
echo ""

# Configurar proxy para n8n
export HTTP_PROXY=http://localhost:8080
export HTTPS_PROXY=http://localhost:8080
export NODE_TLS_REJECT_UNAUTHORIZED=0

# Iniciar n8n
n8n start

# Limpar ao sair
trap "kill $PROXY_PID 2>/dev/null" EXIT