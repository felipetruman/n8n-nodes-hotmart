#!/bin/bash

# Script para corrigir placeholders críticos no projeto n8n-hotmart
# Baseado na auditoria completa de placeholders realizada em 07/06/2025

set -e

echo "🔧 Iniciando correção de placeholders críticos..."

# Criar backup antes das alterações
echo "📦 Criando backup de segurança..."
./backup

# Contadores
total_corrections=0
files_modified=0

# Função para aplicar correções
apply_correction() {
    local file="$1"
    local old_pattern="$2"
    local new_value="$3"
    local description="$4"
    
    if grep -q "$old_pattern" "$file" 2>/dev/null; then
        echo "  🔄 $description"
        echo "     Arquivo: $(basename "$file")"
        echo "     Antes: $old_pattern"
        echo "     Depois: $new_value"
        
        # Aplicar correção
        sed -i.bak "s/$old_pattern/$new_value/g" "$file"
        
        # Verificar se a correção foi aplicada
        if grep -q "$new_value" "$file"; then
            echo "     ✅ Correção aplicada com sucesso"
            ((total_corrections++))
        else
            echo "     ❌ Erro ao aplicar correção"
            return 1
        fi
        echo ""
    fi
}

echo ""
echo "🎯 FASE 1: Correções Críticas - Prefixos Incorretos"
echo "=================================================="

# 1. CORRIGIR PREFIXOS prod_ (7 ocorrências)
echo ""
echo "📝 Corrigindo prefixos 'prod_' incorretos..."

files_to_fix=(
    "nodes/Hotmart/v1/actions/club/getPages.operation.ts"
    "nodes/Hotmart/v1/actions/coupon/create.operation.ts"
    "nodes/Hotmart/v1/actions/coupon/delete.operation.ts"
    "nodes/Hotmart/v1/actions/coupon/get.operation.ts"
    "nodes/Hotmart/v1/actions/sales/getComissoesVendas.operation.ts"
    "nodes/Hotmart/v1/actions/sales/getDetalhamentoPrecos.operation.ts"
    "nodes/Hotmart/v1/actions/sales/getParticipantesVendas.operation.ts"
    "nodes/Hotmart/v1/actions/sales/getResumoVendas.operation.ts"
)

for file in "${files_to_fix[@]}"; do
    if [[ -f "$file" ]]; then
        apply_correction "$file" "placeholder: 'prod_1234567890'" "placeholder: '1234567'" "Corrigindo ID de produto"
        ((files_modified++))
    fi
done

# 2. CORRIGIR PREFIXOS sub_ (14 ocorrências)
echo ""
echo "📝 Corrigindo prefixos 'sub_' incorretos..."

# Correções específicas para subscription IDs
apply_correction "nodes/Hotmart/v1/actions/subscription/cancel.operation.ts" \
    "placeholder: 'sub_1234567890abcdef'" \
    "placeholder: 'SUB67E6CDA0'" \
    "Corrigindo ID de assinatura em cancel"

apply_correction "nodes/Hotmart/v1/actions/subscription/changeBillingDate.operation.ts" \
    "placeholder: 'sub_1234567890abcdef'" \
    "placeholder: 'SUB67E6CDA0'" \
    "Corrigindo ID de assinatura em changeBillingDate"

apply_correction "nodes/Hotmart/v1/actions/subscription/getPurchases.operation.ts" \
    "placeholder: 'sub_1234567890abcdef'" \
    "placeholder: 'SUB67E6CDA0'" \
    "Corrigindo ID de assinatura em getPurchases"

apply_correction "nodes/Hotmart/v1/actions/subscription/reactivate.operation.ts" \
    "placeholder: 'sub_1234567890abcdef'" \
    "placeholder: 'SUB67E6CDA0'" \
    "Corrigindo ID de assinatura em reactivate"

# Correções para listas de subscription IDs
apply_correction "nodes/Hotmart/v1/actions/subscription/cancelList.operation.ts" \
    "placeholder: 'sub_123abc, sub_456def, sub_789ghi'" \
    "placeholder: 'SUB67E6CDA0, SUB740B37F5, SUB89A1B2C3'" \
    "Corrigindo lista de IDs de assinatura em cancelList"

apply_correction "nodes/Hotmart/v1/actions/subscription/reactivateList.operation.ts" \
    "placeholder: 'sub_123abc, sub_456def, sub_789ghi'" \
    "placeholder: 'SUB67E6CDA0, SUB740B37F5, SUB89A1B2C3'" \
    "Corrigindo lista de IDs de assinatura em reactivateList"

# Subscriber codes
apply_correction "nodes/Hotmart/v1/actions/subscription/getAll.operation.ts" \
    "placeholder: 'sub_1234567890abcdef'" \
    "placeholder: 'SUB67E6CDA0'" \
    "Corrigindo subscriber code em getAll"

apply_correction "nodes/Hotmart/v1/actions/subscription/getSummary.operation.ts" \
    "placeholder: 'sub_1234567890abcdef'" \
    "placeholder: 'SUB67E6CDA0'" \
    "Corrigindo subscriber code em getSummary"

apply_correction "nodes/Hotmart/v1/actions/subscription/getTransactions.operation.ts" \
    "placeholder: 'sub_1234567890abcdef'" \
    "placeholder: 'SUB67E6CDA0'" \
    "Corrigindo subscriber code em getTransactions"

# Negotiate
apply_correction "nodes/Hotmart/v1/actions/negotiate/generateNegotiation.operation.ts" \
    "placeholder: 'sub_AbCdEfGhIjKlMnOp'" \
    "placeholder: 'SUB67E6CDA0'" \
    "Corrigindo subscription ID em negotiate"

# 3. CORRIGIR PLAN ID INCORRETO
echo ""
echo "📝 Corrigindo formato de Plan ID..."

apply_correction "nodes/Hotmart/v1/actions/subscription/getAll.operation.ts" \
    "placeholder: 'plan_abc123def456'" \
    "placeholder: '558689'" \
    "Corrigindo Plan ID para formato numérico"

# 4. CORRIGIR IDIOMA INCONSISTENTE
echo ""
echo "📝 Corrigindo inconsistências de idioma..."

apply_correction "nodes/Hotmart/v1/actions/subscription/getAll.operation.ts" \
    "placeholder: 'Choose status'" \
    "placeholder: 'Escolha um status'" \
    "Corrigindo idioma para português"

# 5. CORRIGIR MÓDULOS E USUÁRIOS DO CLUB
echo ""
echo "📝 Corrigindo formatos de Club..."

apply_correction "nodes/Hotmart/v1/actions/club/getPages.operation.ts" \
    "placeholder: 'mod_xxxxxxxxxxxxx'" \
    "placeholder: 'MOD123456789'" \
    "Corrigindo Module ID"

apply_correction "nodes/Hotmart/v1/actions/club/getProgress.operation.ts" \
    "placeholder: 'usr_xxxxxxxxxxxxx'" \
    "placeholder: 'USR123456789'" \
    "Corrigindo User ID"

echo ""
echo "🎯 FASE 2: Melhorias de Qualidade"
echo "=================================="

# 6. MELHORAR E-MAILS GENÉRICOS
echo ""
echo "📝 Melhorando exemplos de e-mail..."

apply_correction "nodes/Hotmart/v1/actions/club/getAll.operation.ts" \
    "placeholder: 'aluno@email.com'" \
    "placeholder: 'aluno@exemplo.com.br'" \
    "Melhorando exemplo de e-mail"

# 7. MELHORAR CÓDIGOS DE TRANSAÇÃO CURTOS
echo ""
echo "📝 Melhorando códigos de transação..."

apply_correction "nodes/Hotmart/v1/actions/subscription/getAll.operation.ts" \
    "placeholder: 'HP1234567890'" \
    "placeholder: 'HP12345678901234567890'" \
    "Melhorando código de transação em getAll"

apply_correction "nodes/Hotmart/v1/actions/subscription/getTransactions.operation.ts" \
    "placeholder: 'HP1234567890'" \
    "placeholder: 'HP12345678901234567890'" \
    "Melhorando código de transação em getTransactions"

# Remover arquivos de backup temporários
echo ""
echo "🧹 Limpando arquivos temporários..."
find nodes/Hotmart/v1/actions -name "*.bak" -delete 2>/dev/null || true

echo ""
echo "✅ CORREÇÕES CONCLUÍDAS"
echo "======================="
echo "📊 Total de correções aplicadas: $total_corrections"
echo "📁 Arquivos modificados: $files_modified"

echo ""
echo "🔄 PRÓXIMOS PASSOS:"
echo "1. Executar testes de estrutura:"
echo "   npm run test:structure"
echo ""
echo "2. Regenerar snapshots se necessário:"
echo "   npm run test:structure:update"
echo ""
echo "3. Executar todos os testes:"
echo "   npm test"
echo ""
echo "4. Verificar se não há problemas:"
echo "   ./scripts/dev-check.sh"

echo ""
echo "🎉 Script concluído com sucesso!"