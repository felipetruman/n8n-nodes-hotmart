#!/bin/bash

# 📊 GERADOR DE RELATÓRIOS E2E AUTOMATIZADO

# Cores
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
NC='\033[0m'

echo -e "${BLUE}📊 GERADOR DE RELATÓRIO E2E${NC}"
echo -e "${BLUE}============================${NC}"
echo ""

# 1. Executar testes e gerar JSON
echo -e "${YELLOW}🧪 Executando testes E2E...${NC}"
pnpm test __tests__/e2e/suites/working-n8n.test.ts --json --outputFile=e2e-results.json --verbose

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Testes executados com sucesso!${NC}"
else
    echo -e "${RED}❌ Falha na execução dos testes${NC}"
    exit 1
fi

# 2. Extrair dados do JSON
echo -e "${YELLOW}📋 Processando resultados...${NC}"
TOTAL_TESTS=$(cat e2e-results.json | jq '.numTotalTests')
PASSED_TESTS=$(cat e2e-results.json | jq '.numPassedTests')
FAILED_TESTS=$(cat e2e-results.json | jq '.numFailedTests')
SUCCESS_RATE=$(echo "scale=1; $PASSED_TESTS * 100 / $TOTAL_TESTS" | bc)
EXECUTION_TIME=$(cat e2e-results.json | jq '.testResults[0].endTime - .testResults[0].startTime')

# 3. Verificar screenshots
SCREENSHOT_COUNT=$(ls -1 __tests__/e2e/screenshots/*.png 2>/dev/null | wc -l)

# 4. Criar relatório markdown
TIMESTAMP=$(date +"%d/%m/%Y %H:%M:%S")
REPORT_FILE="docs/contexto/RELATORIO-E2E-$(date +%Y%m%d-%H%M%S).md"

cat > "$REPORT_FILE" << EOF
# 📊 RELATÓRIO AUTOMÁTICO E2E

**Gerado em**: $TIMESTAMP  
**Executor**: Sistema Automático  
**Ambiente**: $(uname -s) $(uname -r)

---

## 🎯 RESUMO EXECUTIVO

### ✅ **MÉTRICAS PRINCIPAIS**
- **Total de Testes**: $TOTAL_TESTS
- **Testes Passaram**: $PASSED_TESTS  
- **Testes Falharam**: $FAILED_TESTS
- **Taxa de Sucesso**: $SUCCESS_RATE%
- **Tempo de Execução**: ${EXECUTION_TIME}ms
- **Screenshots Gerados**: $SCREENSHOT_COUNT

### 📊 **STATUS GERAL**
$(if [ $FAILED_TESTS -eq 0 ]; then echo "🟢 **TODOS OS TESTES PASSARAM** ✅"; else echo "🔴 **EXISTEM FALHAS** ❌"; fi)

---

## 📸 EVIDÊNCIAS VISUAIS

### Screenshots Automáticos:
EOF

# Adicionar lista de screenshots
if [ $SCREENSHOT_COUNT -gt 0 ]; then
    echo "$(ls -la __tests__/e2e/screenshots/*.png | while read line; do
        filename=$(echo $line | awk '{print $9}' | xargs basename)
        size=$(echo $line | awk '{print $5}')
        echo "- 📷 **$filename** (${size} bytes)"
    done)" >> "$REPORT_FILE"
else
    echo "- ⚠️ Nenhum screenshot encontrado" >> "$REPORT_FILE"
fi

# 5. Adicionar detalhes dos testes
cat >> "$REPORT_FILE" << EOF

---

## 🔍 DETALHES DOS TESTES

$(cat e2e-results.json | jq -r '.testResults[0].assertionResults[] | "### \(.title)\n- **Status**: \(if .status == "passed" then "✅ PASSOU" else "❌ FALHOU" end)\n- **Duração**: \(.duration)ms\n- **Assertivas**: \(.numPassingAsserts) passaram\n"')

---

## 📈 ANÁLISE DE PERFORMANCE

### ⚡ Tempos de Resposta:
$(cat e2e-results.json | jq -r '.testResults[0].assertionResults[] | "- **\(.title)**: \(.duration)ms"')

---

## 🛠️ COMANDOS PARA RE-EXECUTAR

\`\`\`bash
# Executar todos os testes E2E
./scripts/test-e2e.sh

# Gerar novo relatório
./scripts/generate-e2e-report.sh

# Ver screenshots
open __tests__/e2e/screenshots/
\`\`\`

---

*Relatório gerado automaticamente em $(date)*
EOF

# 6. Mostrar resumo
echo ""
echo -e "${GREEN}📊 RELATÓRIO GERADO: $REPORT_FILE${NC}"
echo ""
echo -e "${BLUE}📋 RESUMO:${NC}"
echo -e "  📊 Total: $TOTAL_TESTS testes"
echo -e "  ✅ Passou: $PASSED_TESTS"
echo -e "  ❌ Falhou: $FAILED_TESTS" 
echo -e "  📈 Taxa: $SUCCESS_RATE%"
echo -e "  ⏱️  Tempo: ${EXECUTION_TIME}ms"
echo -e "  📷 Screenshots: $SCREENSHOT_COUNT"
echo ""

# 7. Abrir relatório
echo -e "${YELLOW}💡 Deseja abrir o relatório? (y/n):${NC}"
read -p "" open_report

if [[ $open_report =~ ^[Yy]$ ]]; then
    open "$REPORT_FILE"
    echo -e "${GREEN}📖 Relatório aberto!${NC}"
fi

echo ""
echo -e "${GREEN}🎉 Processo concluído com sucesso!${NC}"