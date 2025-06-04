#!/bin/bash

echo "🔧 FIX RÁPIDO: Criando link simbólico para HotmartTool"
echo "======================================================"
echo ""

# Verificar se o node está instalado
NODE_PATH="$HOME/.n8n/nodes/node_modules/n8n-nodes-hotmart"
if [ ! -d "$NODE_PATH" ]; then
    echo "❌ Node não está instalado em $NODE_PATH"
    echo "   Execute ./install primeiro"
    exit 1
fi

# Criar links simbólicos
echo "📁 Criando links simbólicos..."

# Link para HotmartTool.node.js
cd "$NODE_PATH/dist/nodes/Hotmart" || exit 1
if [ -f "Hotmart.node.js" ]; then
    ln -sf Hotmart.node.js HotmartTool.node.js
    echo "✅ Link criado: HotmartTool.node.js -> Hotmart.node.js"
else
    echo "❌ Hotmart.node.js não encontrado"
fi

# Link para HotmartTool.node.json
if [ -f "Hotmart.node.json" ]; then
    # Criar cópia modificada do JSON
    cat Hotmart.node.json | jq '.node = "n8n-nodes-hotmart.hotmartTool"' > HotmartTool.node.json
    echo "✅ Criado: HotmartTool.node.json com nome correto"
else
    echo "❌ Hotmart.node.json não encontrado"
fi

# Atualizar package.json para incluir HotmartTool
cd "$NODE_PATH" || exit 1
echo ""
echo "📦 Atualizando package.json..."

# Fazer backup
cp package.json package.json.bak

# Adicionar HotmartTool se não existir
if ! grep -q "HotmartTool" package.json; then
    # Usar jq para adicionar o novo node
    jq '.n8n.nodes += ["dist/nodes/Hotmart/HotmartTool.node.js"]' package.json > package.json.tmp
    mv package.json.tmp package.json
    echo "✅ Adicionado HotmartTool ao package.json"
else
    echo "ℹ️  HotmartTool já existe no package.json"
fi

echo ""
echo "🎯 Status final:"
echo "----------------"
ls -la "$NODE_PATH/dist/nodes/Hotmart/" | grep -E "(Hotmart|Tool)"

echo ""
echo "✅ Fix aplicado!"
echo ""
echo "🚀 Próximos passos:"
echo "1. Reinicie o n8n: pkill -f n8n && ./start-n8n"
echo "2. Crie novo workflow"
echo "3. Adicione AI Agent"
echo "4. Procure por 'Hotmart' em Add Tool"
echo ""
echo "⚠️  Este é um workaround temporário!"
echo "   A solução definitiva é ajustar o código fonte."