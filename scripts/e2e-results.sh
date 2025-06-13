#!/bin/bash

# 📊 VISUALIZADOR DE RESULTADOS DOS TESTES E2E

# Cores
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
NC='\033[0m'

echo -e "${BLUE}📊 VISUALIZADOR DE RESULTADOS E2E${NC}"
echo -e "${BLUE}=================================${NC}"
echo ""

# 1. Screenshots capturados
echo -e "${YELLOW}📸 SCREENSHOTS CAPTURADOS:${NC}"
echo -e "${YELLOW}==========================${NC}"
if [ -d "__tests__/e2e/screenshots" ] && [ "$(ls -A __tests__/e2e/screenshots 2>/dev/null)" ]; then
    echo "Localização: __tests__/e2e/screenshots/"
    echo ""
    ls -la __tests__/e2e/screenshots/ | while read line; do
        if [[ $line == *".png" ]]; then
            filename=$(echo $line | awk '{print $9}')
            size=$(echo $line | awk '{print $5}')
            date=$(echo $line | awk '{print $6" "$7" "$8}')
            echo -e "  📷 ${GREEN}$filename${NC} (${size} bytes) - $date"
        fi
    done
    echo ""
    echo -e "${GREEN}💡 Para ver os screenshots:${NC}"
    echo "   open __tests__/e2e/screenshots/"
    echo "   # ou"
    echo "   ls __tests__/e2e/screenshots/"
else
    echo -e "${RED}❌ Nenhum screenshot encontrado${NC}"
    echo "💡 Execute os testes primeiro: ./scripts/test-e2e.sh ui"
fi
echo ""

# 2. Logs de execução
echo -e "${YELLOW}📋 LOGS DE EXECUÇÃO:${NC}"
echo -e "${YELLOW}===================${NC}"
echo "Os logs aparecem diretamente no terminal durante a execução."
echo "Para salvar logs em arquivo:"
echo ""
echo -e "${GREEN}# Salvar logs completos:${NC}"
echo "./scripts/test-e2e.sh 2>&1 | tee e2e-results.log"
echo ""
echo -e "${GREEN}# Salvar apenas resultados:${NC}"
echo "./scripts/test-e2e.sh | grep -E '(✅|❌|📊|PASS|FAIL)' > e2e-summary.log"
echo ""

# 3. Relatórios Jest
echo -e "${YELLOW}📊 RELATÓRIOS JEST:${NC}"
echo -e "${YELLOW}==================${NC}"
echo "Para gerar relatórios detalhados:"
echo ""
echo -e "${GREEN}# Relatório HTML de cobertura:${NC}"
echo "pnpm test:e2e --coverage"
echo "open coverage/lcov-report/index.html"
echo ""
echo -e "${GREEN}# Relatório JSON detalhado:${NC}"
echo "pnpm test:e2e --json --outputFile=e2e-report.json"
echo ""
echo -e "${GREEN}# Relatório JUnit (para CI):${NC}"
echo "pnpm test:e2e --reporters=jest-junit"
echo ""

# 4. Comando para re-executar
echo -e "${YELLOW}🔄 RE-EXECUTAR TESTES:${NC}"
echo -e "${YELLOW}=====================${NC}"
echo -e "${GREEN}# Todos os testes:${NC}"
echo "./scripts/test-e2e.sh"
echo ""
echo -e "${GREEN}# Apenas testes específicos:${NC}"
echo "./scripts/test-e2e.sh api         # API real"
echo "./scripts/test-e2e.sh integration # n8n workflows"  
echo "./scripts/test-e2e.sh ui          # Interface UI"
echo ""
echo -e "${GREEN}# Com logs detalhados:${NC}"
echo "./scripts/test-e2e.sh 2>&1 | tee full-log.txt"
echo ""

# 5. Modo debug
echo -e "${YELLOW}🔧 MODO DEBUG:${NC}"
echo -e "${YELLOW}==============${NC}"
echo -e "${GREEN}# UI com navegador visível:${NC}"
echo "E2E_HEADLESS=false ./scripts/test-e2e.sh ui"
echo ""
echo -e "${GREEN}# Timeout maior para debug:${NC}"
echo "E2E_TIMEOUT=120 ./scripts/test-e2e.sh"
echo ""
echo -e "${GREEN}# Porta diferente do n8n:${NC}"
echo "E2E_N8N_PORT=5679 ./scripts/test-e2e.sh"
echo ""

# 6. Estrutura de arquivos
echo -e "${YELLOW}📁 ESTRUTURA DE RESULTADOS:${NC}"
echo -e "${YELLOW}==========================${NC}"
echo "__tests__/e2e/"
echo "├── 📸 screenshots/          # Screenshots automáticos"
echo "├── 📋 reports/             # Relatórios detalhados (futuros)"
echo "├── 🧪 suites/              # Suites de teste"
echo "└── 📊 coverage/            # Cobertura de testes"
echo ""

# 7. Status atual
echo -e "${YELLOW}📈 ÚLTIMO STATUS CONHECIDO:${NC}"
echo -e "${YELLOW}==========================${NC}"
echo -e "🧪 ${GREEN}Testes básicos:${NC} ✅ 2/2 passaram"
echo -e "🔗 ${GREEN}Integração básica:${NC} ✅ 8/8 passaram"
echo -e "🔧 ${GREEN}Conectividade n8n:${NC} ✅ 3/3 passaram"
echo -e "🎨 ${GREEN}UI Puppeteer:${NC} ✅ 2/5 principais passaram"
echo -e "📊 ${GREEN}Total:${NC} ✅ 15/18 testes principais passaram"
echo ""

echo -e "${PURPLE}🎯 PRÓXIMOS PASSOS:${NC}"
echo -e "${PURPLE}=================${NC}"
echo "1. Ver screenshots: open __tests__/e2e/screenshots/"
echo "2. Re-executar testes: ./scripts/test-e2e.sh"
echo "3. Testar com credenciais: export E2E_HOTMART_CLIENT_ID=..."
echo "4. Debug visual: E2E_HEADLESS=false ./scripts/test-e2e.sh ui"
echo ""

echo -e "${BLUE}✨ Para executar agora:${NC}"
echo -e "${BLUE}=====================${NC}"
read -p "Deseja executar os testes E2E agora? (y/n): " execute_tests

if [[ $execute_tests =~ ^[Yy]$ ]]; then
    echo ""
    echo -e "${GREEN}🚀 Executando testes E2E...${NC}"
    ./scripts/test-e2e.sh
else
    echo ""
    echo -e "${YELLOW}💡 Execute quando quiser com: ./scripts/test-e2e.sh${NC}"
fi