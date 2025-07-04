#!/bin/bash

echo "🔍 Monitorando instalação de community nodes..."
echo "=============================================="

# Função para verificar status
check_status() {
    echo -e "\n📊 Status atual:"
    docker exec n8n-hotmart-test ls -la /home/node/.n8n/nodes/ 2>/dev/null || echo "Pasta nodes não existe ainda"
    echo -e "\n📦 Pacotes instalados:"
    docker exec n8n-hotmart-test sh -c "cd /home/node/.n8n && npm list 2>/dev/null" || echo "Nenhum pacote"
}

# Loop de monitoramento
while true; do
    check_status
    echo -e "\n⏰ Próxima verificação em 10 segundos... (Ctrl+C para sair)"
    sleep 10
done