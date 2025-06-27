#\!/bin/bash

echo "🔥 TESTE COMPLETO DE DEPLOY"
echo "================================"

cd n8n-hotmart

echo "1. Build..."
npm run build || exit 1

echo "2. Pack..."
npm pack || exit 1

echo "3. Install no n8n..."
npm install --prefix ~/.n8n/nodes ./n8n-nodes-hotmart-*.tgz || exit 1

echo "4. Verificar instalação..."
ls -la ~/.n8n/nodes/node_modules/ | grep hotmart

echo "✅ DEPLOY FUNCIONANDO\!"
EOF < /dev/null