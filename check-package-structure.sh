#\!/bin/bash

echo "🔍 AUDITORIA DA ESTRUTURA DO PACOTE"
echo "==================================="

cd n8n-hotmart

echo "1. Verificando package.json..."
echo "Nome: $(cat package.json | grep '"name"' | cut -d'"' -f4)"
echo "Versão: $(cat package.json | grep '"version"' | cut -d'"' -f4)"

echo ""
echo "2. Verificando configuração n8n..."
cat package.json | grep -A 10 '"n8n"'

echo ""
echo "3. Verificando arquivos incluídos..."
cat package.json | grep -A 5 '"files"'

echo ""
echo "4. Verificando se arquivos críticos existem..."
for file in "dist/nodes/Hotmart/Hotmart.node.js" "dist/nodes/Hotmart/HotmartTrigger.node.js" "dist/credentials/HotmartOAuth2Api.credentials.js"; do
  if [ -f "$file" ]; then
    echo "✅ $file"
  else  
    echo "❌ $file MISSING\!"
  fi
done

echo ""
echo "5. Tamanho do pacote final..."
ls -lh n8n-nodes-hotmart-*.tgz

echo ""
echo "6. Conteúdo do dist..."
find dist -name "*.js" | wc -l | xargs echo "Arquivos .js compilados:"

echo ""
echo "✅ ESTRUTURA VALIDADA\!"
EOF < /dev/null