#!/bin/bash

# 🔍 Proxy HTTP para capturar todas as requisições

echo "🌐 HTTP Proxy Debug para n8n"
echo "============================"
echo ""

# Verificar se mitmproxy está instalado
if ! command -v mitmproxy &> /dev/null; then
    echo "📦 Instalando mitmproxy..."
    brew install mitmproxy 2>/dev/null || {
        echo "❌ Erro: Instale o mitmproxy manualmente:"
        echo "   brew install mitmproxy"
        echo "   ou"
        echo "   pip install mitmproxy"
        exit 1
    }
fi

echo "✅ Iniciando proxy HTTP na porta 8080..."
echo ""
echo "🔧 Configure no n8n:"
echo "   1. Settings > n8n API"
echo "   2. HTTP Request Options"
echo "   3. Proxy: http://localhost:8080"
echo ""
echo "📊 Todas as requisições aparecerão aqui!"
echo "🛑 Para parar: Ctrl+C"
echo ""

# Iniciar mitmproxy em modo simples mostrando apenas requisições
mitmdump -s /dev/null --set confdir=~/.mitmproxy --flow-detail 1