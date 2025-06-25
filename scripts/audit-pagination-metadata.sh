#!/bin/bash

echo "🔍 AUDITORIA COMPLETA: Uso de processPaginatedResults nos endpoints paginados"
echo "============================================================================"
echo ""

# Diretório base
BASE_DIR="/Users/thaleslaray/code/projetos/n8n-hotmart/nodes/Hotmart/v1/actions"

# Contador
total_endpoints=0
using_handlePagination=0
using_processPaginatedResults_directly=0
not_using_either=0

echo "📋 LISTA DE TODOS OS ENDPOINTS COM PAGINAÇÃO:"
echo ""

# Encontrar todos os arquivos que usam handlePagination
for file in $(grep -l "handlePagination" "$BASE_DIR"/*/*.operation.ts 2>/dev/null); do
    total_endpoints=$((total_endpoints + 1))
    
    # Extrair nome do endpoint
    endpoint=$(echo "$file" | sed 's|.*/actions/||' | sed 's|.operation.ts||')
    
    # Verificar se está usando handlePagination
    if grep -q "handlePagination" "$file"; then
        using_handlePagination=$((using_handlePagination + 1))
        
        # Verificar se handlePagination está sendo chamado corretamente
        if grep -q "await handlePagination" "$file"; then
            status="✅ OK - Usando handlePagination corretamente"
        else
            status="⚠️  AVISO - handlePagination importado mas pode não estar sendo usado"
        fi
    else
        # Verificar se usa processPaginatedResults diretamente
        if grep -q "processPaginatedResults" "$file"; then
            using_processPaginatedResults_directly=$((using_processPaginatedResults_directly + 1))
            status="✅ OK - Usando processPaginatedResults diretamente"
        else
            not_using_either=$((not_using_either + 1))
            status="❌ ERRO - Não está usando metadados de paginação"
        fi
    fi
    
    echo "- $endpoint: $status"
    
    # Mostrar detalhes da implementação
    echo "  Arquivo: $file"
    
    # Verificar imports
    echo -n "  Imports: "
    if grep -q "import.*handlePagination" "$file"; then
        echo -n "handlePagination "
    fi
    if grep -q "import.*processPaginatedResults" "$file"; then
        echo -n "processPaginatedResults"
    fi
    echo ""
    
    # Mostrar trecho do código de paginação
    echo "  Implementação:"
    grep -A5 "handlePagination\|processPaginatedResults" "$file" 2>/dev/null | head -10 | sed 's/^/    /'
    echo ""
done

# Verificar endpoints que podem ter paginação mas não foram detectados
echo ""
echo "🔎 VERIFICANDO OUTROS ENDPOINTS QUE PODEM TER PAGINAÇÃO:"
echo ""

# Buscar por padrões que indicam paginação (returnAll, limit, page_token)
for file in $(find "$BASE_DIR" -name "*.operation.ts" -type f); do
    # Pular se já foi processado
    if grep -q "handlePagination" "$file" 2>/dev/null; then
        continue
    fi
    
    # Verificar se tem indícios de paginação
    if grep -q -E "returnAll|limit|page_token|max_results|getAllItems" "$file" 2>/dev/null; then
        endpoint=$(echo "$file" | sed 's|.*/actions/||' | sed 's|.operation.ts||')
        echo "⚠️  POSSÍVEL ENDPOINT COM PAGINAÇÃO NÃO DETECTADO: $endpoint"
        echo "  Arquivo: $file"
        echo "  Evidências:"
        grep -n -E "returnAll|limit|page_token|max_results|getAllItems" "$file" 2>/dev/null | head -5 | sed 's/^/    /'
        echo ""
    fi
done

# Resumo final
echo ""
echo "📊 RESUMO DA AUDITORIA:"
echo "======================"
echo "Total de endpoints com paginação detectada: $total_endpoints"
echo "✅ Usando handlePagination: $using_handlePagination"
echo "✅ Usando processPaginatedResults diretamente: $using_processPaginatedResults_directly"
echo "❌ Não usando metadados: $not_using_either"
echo ""

# Verificar se handlePagination usa processPaginatedResults
echo "🔍 VERIFICANDO IMPLEMENTAÇÃO DE handlePagination:"
HANDLER_FILE="$BASE_DIR/../helpers/paginationHandler.ts"
if grep -q "processPaginatedResults" "$HANDLER_FILE" 2>/dev/null; then
    echo "✅ handlePagination ESTÁ usando processPaginatedResults corretamente!"
    echo ""
    echo "Trechos relevantes:"
    grep -A2 -B2 "processPaginatedResults" "$HANDLER_FILE" | sed 's/^/  /'
else
    echo "❌ ERRO CRÍTICO: handlePagination NÃO está usando processPaginatedResults!"
fi

echo ""
echo "✅ Auditoria concluída!"