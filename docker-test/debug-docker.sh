#!/bin/bash

echo "🐛 Debug do ambiente Docker n8n"
echo "==============================="

echo -e "\n1️⃣ Informações do container:"
docker inspect n8n-hotmart-test | grep -E "User|WorkingDir" || echo "Container não encontrado"

echo -e "\n2️⃣ Permissões do diretório .n8n:"
docker exec n8n-hotmart-test ls -la /home/node/.n8n/

echo -e "\n3️⃣ Usuário atual no container:"
docker exec n8n-hotmart-test whoami

echo -e "\n4️⃣ Permissões de escrita:"
docker exec n8n-hotmart-test touch /home/node/.n8n/test-write 2>&1 && echo "✅ Pode escrever" || echo "❌ Não pode escrever"

echo -e "\n5️⃣ NPM config:"
docker exec n8n-hotmart-test npm config list

echo -e "\n6️⃣ Teste de instalação manual:"
docker exec n8n-hotmart-test sh -c "cd /home/node/.n8n && npm install n8n-nodes-hotmart --dry-run 2>&1"