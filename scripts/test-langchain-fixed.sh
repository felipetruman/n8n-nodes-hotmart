#!/bin/bash

echo "🧪 TESTE: Verificando se HotmartAI resolve o problema LangChain"
echo "=============================================================="
echo ""

# 1. Verificar se HotmartAI foi instalado
echo "1️⃣ Verificando instalação do HotmartAI:"
if [ -f ~/.n8n/nodes/node_modules/n8n-nodes-hotmart/dist/nodes/Hotmart/HotmartAI.node.json ]; then
    echo "   ✅ HotmartAI.node.json existe"
    
    # Verificar nome do node
    NODE_NAME=$(jq -r '.node' ~/.n8n/nodes/node_modules/n8n-nodes-hotmart/dist/nodes/Hotmart/HotmartAI.node.json)
    echo "   📝 Nome do node: $NODE_NAME"
    
    # Verificar se é LangChain compatível
    if [[ "$NODE_NAME" =~ ^[a-zA-Z0-9._-]+$ ]]; then
        echo "   ✅ Nome é compatível com regex básico"
    else
        echo "   ❌ Nome NÃO é compatível"
    fi
    
    # Verificar especificamente LangChain regex
    if [[ "$NODE_NAME" =~ ^[a-zA-Z0-9_-]+$ ]]; then
        echo "   ❌ Nome ainda contém ponto (.) - NÃO compatível com LangChain"
        echo "   💡 Precisamos remover o ponto do prefixo também!"
    else
        echo "   ✅ Nome é compatível com LangChain regex"
    fi
    
    # Mostrar detalhes
    echo ""
    echo "   📋 Detalhes do node:"
    echo "      - usableAsTool: $(jq -r '.usableAsTool' ~/.n8n/nodes/node_modules/n8n-nodes-hotmart/dist/nodes/Hotmart/HotmartAI.node.json)"
    echo "      - categories: $(jq -c '.categories' ~/.n8n/nodes/node_modules/n8n-nodes-hotmart/dist/nodes/Hotmart/HotmartAI.node.json)"
    
else
    echo "   ❌ HotmartAI.node.json não encontrado!"
fi

echo ""

# 2. Verificar package.json
echo "2️⃣ Verificando registro no package.json:"
if grep -q "HotmartAI" ~/.n8n/nodes/node_modules/n8n-nodes-hotmart/package.json; then
    echo "   ✅ HotmartAI está registrado no package.json"
    echo "   📋 Nodes registrados:"
    jq -r '.n8n.nodes[]' ~/.n8n/nodes/node_modules/n8n-nodes-hotmart/package.json | sed 's/^/      - /'
else
    echo "   ❌ HotmartAI NÃO está registrado no package.json"
fi

echo ""

# 3. Análise do problema
echo "3️⃣ ANÁLISE DO PROBLEMA REAL:"
echo "   🎯 LangChain regex: ^[a-zA-Z0-9_-]+$"
echo "   ❌ Nosso nome atual: n8n-nodes-hotmart.hotmart_ai"
echo "   💡 O PONTO (.) no prefixo ainda é proibido!"
echo ""
echo "   🔧 SOLUÇÃO NECESSÁRIA:"
echo "      Opção 1: Remover prefixo → apenas 'hotmart_ai'"
echo "      Opção 2: Trocar pontos por underscores → 'n8n_nodes_hotmart_hotmart_ai'"
echo "      Opção 3: Usar hífen → 'n8n-nodes-hotmart-hotmart-ai'"

echo ""

# 4. Próximos passos
echo "4️⃣ PRÓXIMOS PASSOS:"
echo "   1. Testar no n8n:"
echo "      - Novo workflow"
echo "      - AI Agent"
echo "      - Add Tool"
echo "      - Procurar 'Hotmart'"
echo ""
echo "   2. Se ainda não funcionar:"
echo "      - Alterar nome para apenas 'hotmart_ai'"
echo "      - Ou investigar se prefixo é obrigatório"
echo ""
echo "   3. Debug com logs:"
echo "      pkill -f n8n"
echo "      LOG_LEVEL=debug n8n start 2>&1 | grep -i 'tool\\|hotmart\\|langchain'"

echo ""
echo "🚀 TESTE MANUAL RECOMENDADO:"
echo "   Vá para http://localhost:5678"
echo "   Crie novo workflow"
echo "   Adicione 'AI Agent'"
echo "   Clique 'Add Tool'"
echo "   Procure 'Hotmart' ou 'AI'"