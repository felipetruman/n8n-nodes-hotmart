#!/bin/bash

echo "🐳 Configurando ambiente Docker para teste..."
echo "================================================"

# Parar container se já existir
docker-compose down

# Limpar volume anterior (para teste limpo)
docker volume rm n8n-hotmart-test_n8n_data 2>/dev/null || true

echo "🚀 Iniciando n8n no Docker..."
docker-compose up -d

echo "⏳ Aguardando n8n iniciar (30 segundos)..."
sleep 30

echo "✅ n8n está rodando em: http://localhost:5679"
echo ""
echo "📋 Instruções para teste:"
echo "1. Acesse http://localhost:5679"
echo "2. Vá em Settings > Community Nodes"
echo "3. Instale: n8n-nodes-hotmart"
echo "4. Verifique se aparece o erro"
echo ""
echo "🔍 Para ver logs em tempo real:"
echo "docker logs -f n8n-hotmart-test"