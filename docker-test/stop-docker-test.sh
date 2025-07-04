#!/bin/bash

echo "🛑 Parando ambiente de teste..."
docker-compose down

echo "🗑️ Deseja limpar os dados? (s/n)"
read -r response
if [[ "$response" == "s" ]]; then
    docker volume rm n8n-hotmart-test_n8n_data
    echo "✅ Volume removido"
fi