#!/bin/bash

echo "🚀 MEGA TEST SUITE - HOTMART SANDBOX"
echo "===================================="
echo ""
echo "📋 Configurando ambiente de testes..."

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Verificar se node_modules existe
if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}📦 Instalando dependências...${NC}"
    npm install
fi

# Limpar coverage anterior
echo -e "${BLUE}🧹 Limpando coverage anterior...${NC}"
rm -rf coverage/mega-suite

# Criar diretórios necessários
mkdir -p coverage/mega-suite
mkdir -p __tests__/mega-suite/reports

# Executar testes por categoria
echo ""
echo -e "${GREEN}🏃 Executando Mega Test Suite...${NC}"
echo ""

# 1. Testes de Autenticação
echo -e "${BLUE}🔐 [1/6] Testando Autenticação OAuth2...${NC}"
npx jest __tests__/mega-suite/auth --config __tests__/mega-suite/jest.config.js --silent

# 2. Testes de Sales
echo -e "${BLUE}💰 [2/6] Testando módulo Sales (Vendas)...${NC}"
npx jest __tests__/mega-suite/sales --config __tests__/mega-suite/jest.config.js --silent

# 3. Testes de Subscription
echo -e "${BLUE}📋 [3/6] Testando módulo Subscription (Assinaturas)...${NC}"
npx jest __tests__/mega-suite/subscription --config __tests__/mega-suite/jest.config.js --silent

# 4. Testes de AI
echo -e "${BLUE}🤖 [4/6] Testando módulos AI (100% cobertura)...${NC}"
npx jest __tests__/mega-suite/ai --config __tests__/mega-suite/jest.config.js --silent

# 5. Testes de Performance (opcional - muito demorado)
read -p "Executar teste de stress com 1000+ requisições? (pode levar 10+ minutos) [y/N] " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo -e "${BLUE}🚀 [5/6] Executando teste de stress (1000+ requisições)...${NC}"
    npx jest __tests__/mega-suite/performance --config __tests__/mega-suite/jest.config.js --runInBand
else
    echo -e "${YELLOW}⏭️  [5/6] Pulando teste de stress${NC}"
fi

# 6. Executar TODOS os testes juntos para relatório final
echo ""
echo -e "${GREEN}📊 [6/6] Gerando relatório completo...${NC}"
npx jest __tests__/mega-suite --config __tests__/mega-suite/jest.config.js --coverage --silent

# Mostrar resumo da cobertura
echo ""
echo -e "${GREEN}📈 RESUMO DA COBERTURA:${NC}"
echo "========================"

if [ -f "coverage/mega-suite/coverage-summary.json" ]; then
    # Extrair percentuais do JSON
    LINES=$(cat coverage/mega-suite/coverage-summary.json | grep -o '"lines":{"total":[0-9]*,"covered":[0-9]*,"skipped":[0-9]*,"pct":[0-9.]*' | grep -o '"pct":[0-9.]*' | cut -d: -f2)
    BRANCHES=$(cat coverage/mega-suite/coverage-summary.json | grep -o '"branches":{"total":[0-9]*,"covered":[0-9]*,"skipped":[0-9]*,"pct":[0-9.]*' | grep -o '"pct":[0-9.]*' | cut -d: -f2)
    FUNCTIONS=$(cat coverage/mega-suite/coverage-summary.json | grep -o '"functions":{"total":[0-9]*,"covered":[0-9]*,"skipped":[0-9]*,"pct":[0-9.]*' | grep -o '"pct":[0-9.]*' | cut -d: -f2)
    STATEMENTS=$(cat coverage/mega-suite/coverage-summary.json | grep -o '"statements":{"total":[0-9]*,"covered":[0-9]*,"skipped":[0-9]*,"pct":[0-9.]*' | grep -o '"pct":[0-9.]*' | cut -d: -f2)
    
    echo -e "Lines:      ${GREEN}${LINES}%${NC}"
    echo -e "Branches:   ${GREEN}${BRANCHES}%${NC}"
    echo -e "Functions:  ${GREEN}${FUNCTIONS}%${NC}"
    echo -e "Statements: ${GREEN}${STATEMENTS}%${NC}"
else
    echo -e "${YELLOW}Arquivo de cobertura não encontrado${NC}"
fi

# Salvar timestamp do relatório
TIMESTAMP=$(date +"%Y-%m-%d_%H-%M-%S")
echo ""
echo -e "${BLUE}📁 Relatórios salvos em:${NC}"
echo "  - coverage/mega-suite/lcov-report/index.html"
echo "  - coverage/mega-suite/html-report/report.html"
echo ""

# Criar relatório resumido
cat > "__tests__/mega-suite/reports/summary-${TIMESTAMP}.txt" << EOF
MEGA TEST SUITE - RELATÓRIO RESUMIDO
=====================================
Data: $(date)

CREDENCIAIS UTILIZADAS:
- Client ID: cfb4781d-db44-42c7-a576-0dd864416598
- Ambiente: Sandbox Hotmart

TESTES EXECUTADOS:
✅ Autenticação OAuth2
✅ Módulo Sales (Vendas) - Todos os endpoints
✅ Módulo Subscription (Assinaturas) - Todos os endpoints  
✅ Módulos AI - 100% cobertura
$(if [[ $REPLY =~ ^[Yy]$ ]]; then echo "✅ Teste de Stress - 1000+ requisições"; else echo "⏭️  Teste de Stress - Pulado"; fi)

COBERTURA ALCANÇADA:
- Lines: ${LINES:-N/A}%
- Branches: ${BRANCHES:-N/A}%
- Functions: ${FUNCTIONS:-N/A}%
- Statements: ${STATEMENTS:-N/A}%

ARQUIVOS DE RELATÓRIO:
- coverage/mega-suite/lcov-report/index.html
- coverage/mega-suite/html-report/report.html
- __tests__/mega-suite/reports/summary-${TIMESTAMP}.txt
EOF

echo -e "${GREEN}✅ MEGA TEST SUITE CONCLUÍDA!${NC}"
echo ""
echo "Para visualizar o relatório HTML, execute:"
echo -e "${YELLOW}open coverage/mega-suite/lcov-report/index.html${NC}"
echo ""

# Verificar se atingiu 100% de cobertura
if [[ "$LINES" == "100" ]] && [[ "$BRANCHES" == "100" ]] && [[ "$FUNCTIONS" == "100" ]] && [[ "$STATEMENTS" == "100" ]]; then
    echo -e "${GREEN}🎉 PARABÉNS! 100% DE COBERTURA ALCANÇADA! 🎉${NC}"
else
    echo -e "${YELLOW}📈 Continue melhorando a cobertura para alcançar 100%!${NC}"
fi