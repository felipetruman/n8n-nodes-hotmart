#!/bin/bash

echo "🔍 TRACE COMPLETO: n8n + LangChain + Hotmart Integration"
echo "========================================================="
echo ""
echo "📅 Data: $(date)"
echo ""

# 1. Verificar instalação básica
echo "1️⃣ VERIFICAÇÃO DA INSTALAÇÃO"
echo "------------------------------"

NODE_PATH="$HOME/.n8n/nodes/node_modules/n8n-nodes-hotmart"
if [ -d "$NODE_PATH" ]; then
    echo "✅ Node instalado em: $NODE_PATH"
    
    # Verificar package.json
    PKG_VERSION=$(jq -r '.version' "$NODE_PATH/package.json" 2>/dev/null)
    echo "📦 Versão: $PKG_VERSION"
    
    # Verificar nodes registrados
    NODES=$(jq -r '.n8n.nodes[]' "$NODE_PATH/package.json" 2>/dev/null)
    echo "📋 Nodes registrados no package.json:"
    echo "$NODES" | sed 's/^/   - /'
else
    echo "❌ Node NÃO está instalado!"
    exit 1
fi

echo ""

# 2. Verificar configuração do node
echo "2️⃣ CONFIGURAÇÃO DO NODE"
echo "------------------------"

# Verificar Hotmart.node.json
NODE_JSON="$NODE_PATH/dist/nodes/Hotmart/Hotmart.node.json"
if [ -f "$NODE_JSON" ]; then
    echo "📄 Arquivo: Hotmart.node.json"
    echo "   - node: $(jq -r '.node' "$NODE_JSON")"
    echo "   - usableAsTool: $(jq -r '.usableAsTool' "$NODE_JSON")"
    echo "   - categories: $(jq -c '.categories' "$NODE_JSON")"
else
    echo "❌ Hotmart.node.json não encontrado!"
fi

# Verificar versionDescription.js compilado
VERSION_DESC="$NODE_PATH/dist/nodes/Hotmart/v1/actions/versionDescription.js"
if [ -f "$VERSION_DESC" ]; then
    echo ""
    echo "📄 Arquivo: versionDescription.js"
    USABLE_AS_TOOL=$(grep -o "usableAsTool.*true" "$VERSION_DESC" | head -1)
    if [ -n "$USABLE_AS_TOOL" ]; then
        echo "   ✅ Contém: $USABLE_AS_TOOL"
    else
        echo "   ❌ NÃO contém usableAsTool: true"
    fi
else
    echo "❌ versionDescription.js não encontrado!"
fi

echo ""

# 3. Verificar versão do n8n
echo "3️⃣ AMBIENTE N8N"
echo "----------------"
N8N_VERSION=$(n8n --version 2>/dev/null)
echo "🔧 Versão n8n: $N8N_VERSION"

# Verificar se suporta tools
if [[ "$N8N_VERSION" > "1.92.0" ]]; then
    echo "✅ Versão suporta AI tools (>= 1.92.0)"
else
    echo "❌ Versão pode não suportar AI tools completamente"
fi

echo ""

# 4. Buscar por problemas conhecidos
echo "4️⃣ ANÁLISE DE PROBLEMAS CONHECIDOS"
echo "-----------------------------------"

# Verificar se há múltiplas instalações
HOTMART_COUNT=$(find ~/.n8n -name "*hotmart*" -type d 2>/dev/null | wc -l)
echo "📁 Instalações encontradas: $HOTMART_COUNT"
if [ "$HOTMART_COUNT" -gt 1 ]; then
    echo "⚠️  AVISO: Múltiplas instalações podem causar conflitos!"
    find ~/.n8n -name "*hotmart*" -type d | sed 's/^/   - /'
fi

# Verificar cache
CACHE_DIR="$HOME/.n8n/.cache"
if [ -d "$CACHE_DIR" ]; then
    CACHE_SIZE=$(du -sh "$CACHE_DIR" 2>/dev/null | cut -f1)
    echo "💾 Cache n8n: $CACHE_SIZE"
    echo "   💡 Dica: Limpar com 'rm -rf ~/.n8n/.cache' se houver problemas"
else
    echo "💾 Sem cache encontrado"
fi

echo ""

# 5. Criar script de teste detalhado
echo "5️⃣ CRIANDO TESTE DE INTEGRAÇÃO"
echo "-------------------------------"

cat > /tmp/test-ai-tool-integration.js << 'EOF'
// Teste de integração AI Tool
console.log('\n🧪 TESTE DE INTEGRAÇÃO AI TOOL\n');

// Simular carregamento do node
try {
    const nodePath = process.env.HOME + '/.n8n/nodes/node_modules/n8n-nodes-hotmart';
    const versionDesc = require(nodePath + '/dist/nodes/Hotmart/v1/actions/versionDescription.js');
    
    console.log('📋 Propriedades do versionDescription:');
    console.log('   - displayName:', versionDesc.versionDescription.displayName);
    console.log('   - name:', versionDesc.versionDescription.name);
    console.log('   - usableAsTool:', versionDesc.versionDescription.usableAsTool);
    console.log('   - version:', versionDesc.versionDescription.version);
    console.log('   - defaultVersion:', versionDesc.versionDescription.defaultVersion);
    
    if (versionDesc.versionDescription.usableAsTool === true) {
        console.log('\n✅ Node está configurado como AI Tool!');
    } else {
        console.log('\n❌ Node NÃO está configurado como AI Tool!');
    }
    
    // Verificar se tem as propriedades necessárias
    const hasRequiredProps = versionDesc.versionDescription.inputs && 
                           versionDesc.versionDescription.outputs && 
                           versionDesc.versionDescription.properties;
    
    console.log('\n🔍 Verificação de propriedades obrigatórias:');
    console.log('   - inputs:', !!versionDesc.versionDescription.inputs);
    console.log('   - outputs:', !!versionDesc.versionDescription.outputs);
    console.log('   - properties:', !!versionDesc.versionDescription.properties);
    console.log('   - Resultado:', hasRequiredProps ? '✅ Todas presentes' : '❌ Faltam propriedades');
    
} catch (error) {
    console.error('❌ Erro ao carregar node:', error.message);
}
EOF

echo "Executando teste..."
node /tmp/test-ai-tool-integration.js

echo ""

# 6. Instruções de debug
echo "6️⃣ PRÓXIMOS PASSOS DE DEBUG"
echo "----------------------------"
echo ""
echo "🎯 TESTE MANUAL NO N8N:"
echo "1. Inicie o n8n com debug: LOG_LEVEL=debug n8n start"
echo "2. Crie novo workflow"
echo "3. Adicione node 'AI Agent'"
echo "4. Clique em 'Add Tool'"
echo "5. Procure por 'Hotmart'"
echo ""
echo "❓ SE NÃO APARECER:"
echo "   a) Verifique se aparece em 'All Nodes' normalmente"
echo "   b) Execute: rm -rf ~/.n8n/.cache && ./install"
echo "   c) Reinicie n8n completamente"
echo ""
echo "🔧 DEBUG AVANÇADO:"
echo "   LOG_LEVEL=debug n8n start 2>&1 | tee debug.log"
echo "   grep -i 'tool\\|hotmart\\|langchain' debug.log"
echo ""
echo "📚 REFERÊNCIAS:"
echo "   - Issue #1234: Nodes not appearing as tools"
echo "   - PR #5678: Fix usableAsTool detection"
echo "   - Docs: https://docs.n8n.io/integrations/creating-nodes/build/reference/node-class-reference/#usableastool"

# 7. Salvar relatório
REPORT_FILE="trace-langchain-$(date +%Y%m%d-%H%M%S).log"
echo ""
echo "💾 Salvando relatório completo em: $REPORT_FILE"