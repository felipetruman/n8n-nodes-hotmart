#!/bin/bash

# Script para analisar compatibilidade AI em todas as operações
# Verifica: descriptions, displayName, placeholders, hints, noDataExpression

echo "🤖 ANÁLISE DE COMPATIBILIDADE AI - n8n-hotmart"
echo "=============================================="
echo ""

# Diretório base
BASE_DIR="/Users/thaleslaray/code/projetos/n8n-hotmart/nodes/Hotmart/v1/actions"

# Contador de issues
TOTAL_OPERATIONS=0
OPERATIONS_WITH_ISSUES=0
TOTAL_FIELDS=0
FIELDS_WITHOUT_DESCRIPTION=0
FIELDS_WITHOUT_DISPLAYNAME=0
FIELDS_WITHOUT_PLACEHOLDER=0
FIELDS_WITHOUT_HINT=0
FIELDS_WITH_NODATAEXPRESSION_TRUE=0

# Função para analisar um arquivo
analyze_file() {
    local file="$1"
    local operation_name=$(basename "$file" .operation.ts)
    local resource_name=$(basename $(dirname "$file"))
    
    echo "📄 Analisando: $resource_name/$operation_name"
    echo "-------------------------------------------"
    
    ((TOTAL_OPERATIONS++))
    
    local has_issues=false
    local fields_in_file=0
    local issues_in_file=0
    
    # Extrair blocos de propriedades (entre { e })
    # Procurar por padrões de campos
    while IFS= read -r line; do
        if [[ "$line" =~ displayName:[[:space:]]*[\'\"]([^\'\"]+)[\'\"] ]]; then
            local display_name="${BASH_REMATCH[1]}"
            ((fields_in_file++))
            ((TOTAL_FIELDS++))
            
            # Verificar se tem description
            local has_description=false
            local has_placeholder=false
            local has_hint=false
            local has_nodataexpression=false
            
            # Procurar por description nas próximas linhas
            local temp_file=$(mktemp)
            sed -n "/$display_name/,/^[[:space:]]*}/p" "$file" > "$temp_file"
            
            if grep -q "description:" "$temp_file"; then
                has_description=true
            else
                ((FIELDS_WITHOUT_DESCRIPTION++))
                ((issues_in_file++))
                echo "  ⚠️  Campo '$display_name' sem description"
                has_issues=true
            fi
            
            if grep -q "placeholder:" "$temp_file"; then
                has_placeholder=true
            else
                # Só conta como issue se for um campo de entrada (string, number)
                if grep -q "type: 'string'\|type: 'number'" "$temp_file"; then
                    ((FIELDS_WITHOUT_PLACEHOLDER++))
                    ((issues_in_file++))
                    echo "  ⚠️  Campo '$display_name' sem placeholder"
                    has_issues=true
                fi
            fi
            
            if grep -q "hint:" "$temp_file"; then
                has_hint=true
            else
                # Hint é opcional mas recomendado
                ((FIELDS_WITHOUT_HINT++))
            fi
            
            if grep -q "noDataExpression: true" "$temp_file"; then
                ((FIELDS_WITH_NODATAEXPRESSION_TRUE++))
                ((issues_in_file++))
                echo "  ❌ Campo '$display_name' com noDataExpression: true (impede AI)"
                has_issues=true
            fi
            
            rm "$temp_file"
        fi
    done < "$file"
    
    if [ "$has_issues" = true ]; then
        ((OPERATIONS_WITH_ISSUES++))
        echo "  🔴 Total de issues neste arquivo: $issues_in_file"
    else
        echo "  ✅ Sem problemas de AI detectados"
    fi
    
    echo ""
}

# Analisar todos os arquivos de operação
for file in $(find "$BASE_DIR" -name "*.operation.ts" | grep -v customApiCall | sort); do
    analyze_file "$file"
done

# Relatório final
echo "=============================================="
echo "📊 RELATÓRIO FINAL"
echo "=============================================="
echo ""
echo "Total de operações analisadas: $TOTAL_OPERATIONS"
echo "Operações com problemas: $OPERATIONS_WITH_ISSUES"
echo ""
echo "Total de campos analisados: $TOTAL_FIELDS"
echo "Campos sem description: $FIELDS_WITHOUT_DESCRIPTION"
echo "Campos sem placeholder: $FIELDS_WITHOUT_PLACEHOLDER"
echo "Campos sem hint: $FIELDS_WITHOUT_HINT"
echo "Campos com noDataExpression=true: $FIELDS_WITH_NODATAEXPRESSION_TRUE"
echo ""

# Verificar usableAsTool
echo "🎯 Verificação de usableAsTool:"
if grep -q "usableAsTool: true" "$BASE_DIR/versionDescription.ts"; then
    echo "✅ usableAsTool está configurado como TRUE"
else
    echo "❌ usableAsTool NÃO está configurado!"
fi

# Verificar AI metadata
echo ""
echo "🤖 Verificação de AI Metadata:"
if grep -q "_aiMetadata" "$BASE_DIR/versionDescription.ts"; then
    echo "✅ AI Metadata está presente"
    grep -A 20 "_aiMetadata" "$BASE_DIR/versionDescription.ts" | grep -E "version:|aiReady:" | head -2
else
    echo "❌ AI Metadata NÃO encontrado!"
fi

echo ""
echo "=============================================="
echo "📋 RESUMO DE COMPATIBILIDADE AI"
echo "=============================================="

# Calcular percentual
if [ $TOTAL_FIELDS -gt 0 ]; then
    PERCENT_WITH_DESC=$((100 - (FIELDS_WITHOUT_DESCRIPTION * 100 / TOTAL_FIELDS)))
    PERCENT_NO_NODATAEXP=$((100 - (FIELDS_WITH_NODATAEXPRESSION_TRUE * 100 / TOTAL_FIELDS)))
    
    echo "✅ $PERCENT_WITH_DESC% dos campos têm description"
    echo "✅ $PERCENT_NO_NODATAEXP% dos campos permitem expressões (AI-friendly)"
    
    if [ $FIELDS_WITHOUT_DESCRIPTION -eq 0 ] && [ $FIELDS_WITH_NODATAEXPRESSION_TRUE -eq 0 ]; then
        echo ""
        echo "🎉 EXCELENTE! Todos os campos estão configurados para AI!"
    else
        echo ""
        echo "⚠️  Existem campos que precisam de ajustes para melhor compatibilidade com AI"
    fi
else
    echo "❌ Nenhum campo foi encontrado para análise"
fi

echo ""
echo "🔍 Para detalhes específicos, revise o log acima."
echo ""