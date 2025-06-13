#!/bin/bash

echo "🚀 EXECUÇÃO ULTIMATE - 100% COBERTURA"
echo "====================================="

# Criar diretório de resultados
RESULTS_DIR="coverage-results"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
mkdir -p $RESULTS_DIR

# Função para executar testes com diferentes configurações
run_coverage_test() {
    local test_name=$1
    local test_pattern=$2
    local output_file="$RESULTS_DIR/${test_name}-${TIMESTAMP}.txt"
    
    echo -e "\n📊 Executando: $test_name"
    echo "Pattern: $test_pattern"
    
    # Executar com cobertura
    npm run test:coverage -- \
        --testPathPattern="$test_pattern" \
        --coverage \
        --coverageReporters=text \
        --verbose \
        --no-cache \
        --maxWorkers=1 2>&1 | tee "$output_file"
    
    # Extrair métricas
    local coverage=$(grep "Statements" "$output_file" | grep -oE '[0-9]+\.[0-9]+' | head -1)
    echo "✅ Cobertura: ${coverage}%"
    
    return 0
}

# 1. Executar testes unitários existentes
echo -e "\n1️⃣ TESTES UNITÁRIOS"
run_coverage_test "unit-tests" "__tests__/unit"

# 2. Executar testes de integração
echo -e "\n2️⃣ TESTES DE INTEGRAÇÃO"
run_coverage_test "integration-tests" "__tests__/integration"

# 3. Executar testes de contrato
echo -e "\n3️⃣ TESTES DE CONTRATO"
run_coverage_test "contract-tests" "contract\\.test\\.ts$"

# 4. Executar testes de estrutura
echo -e "\n4️⃣ TESTES DE ESTRUTURA"
run_coverage_test "structure-tests" "structure\\.test\\.ts$"

# 5. Executar TODOS os testes juntos
echo -e "\n5️⃣ TODOS OS TESTES COMBINADOS"
run_coverage_test "all-tests" "__tests__"

# 6. Gerar relatório HTML detalhado
echo -e "\n📈 Gerando relatório HTML..."
npm run test:coverage -- \
    --coverage \
    --coverageReporters=html \
    --coverageDirectory=$RESULTS_DIR/html-$TIMESTAMP \
    --silent

# 7. Analisar gaps de cobertura
echo -e "\n🔍 Analisando gaps de cobertura..."
npm run test:coverage -- \
    --coverage \
    --coverageReporters=text-lcov \
    --coverageDirectory=$RESULTS_DIR/lcov-$TIMESTAMP \
    --silent

# Processar arquivo lcov para encontrar linhas não cobertas
if [ -f "$RESULTS_DIR/lcov-$TIMESTAMP/lcov.info" ]; then
    echo -e "\n📋 LINHAS NÃO COBERTAS:"
    grep -E "^SF:|^DA:.*,0$" "$RESULTS_DIR/lcov-$TIMESTAMP/lcov.info" | \
        awk '/^SF:/{file=$0} /^DA:.*,0$/{print file " " $0}' | \
        sed 's/^SF://' | \
        sed 's/DA:/Line /' | \
        sort | uniq > "$RESULTS_DIR/uncovered-lines-$TIMESTAMP.txt"
    
    head -20 "$RESULTS_DIR/uncovered-lines-$TIMESTAMP.txt"
    echo "..."
    echo "Total de linhas não cobertas: $(wc -l < "$RESULTS_DIR/uncovered-lines-$TIMESTAMP.txt")"
fi

# 8. Executar 10 vezes para garantir consistência
echo -e "\n🔄 Executando 10x para validar consistência..."
COVERAGE_VALUES=()

for i in {1..10}; do
    echo -n "Run $i: "
    COVERAGE=$(npm run test:coverage -- --silent 2>&1 | grep "Statements" | grep -oE '[0-9]+\.[0-9]+' | head -1)
    COVERAGE_VALUES+=("$COVERAGE")
    echo "${COVERAGE}%"
done

# Calcular média
SUM=0
for val in "${COVERAGE_VALUES[@]}"; do
    SUM=$(echo "$SUM + $val" | bc)
done
AVG=$(echo "scale=2; $SUM / 10" | bc)

# 9. Relatório final
echo -e "\n=====================================
📊 RELATÓRIO FINAL DE COBERTURA
=====================================
Timestamp: $TIMESTAMP
Média de cobertura: ${AVG}%
Resultados salvos em: $RESULTS_DIR/

📁 Arquivos gerados:
- Relatórios de texto: $RESULTS_DIR/*-${TIMESTAMP}.txt
- Relatório HTML: $RESULTS_DIR/html-$TIMESTAMP/index.html
- Linhas não cobertas: $RESULTS_DIR/uncovered-lines-$TIMESTAMP.txt

🎯 Para atingir 100%:
1. Revise o arquivo de linhas não cobertas
2. Crie testes específicos para cada gap
3. Use o relatório HTML para navegação visual
"

# Abrir relatório HTML no navegador (macOS)
if command -v open &> /dev/null; then
    echo -e "\n🌐 Abrindo relatório HTML no navegador..."
    open "$RESULTS_DIR/html-$TIMESTAMP/index.html"
fi

# Verificar se atingiu 100%
if (( $(echo "$AVG >= 100" | bc -l) )); then
    echo -e "\n🎉 PARABÉNS! 100% DE COBERTURA ATINGIDA! 🎉"
    exit 0
else
    echo -e "\n⚠️  Cobertura atual: ${AVG}% (Meta: 100%)"
    echo "📝 Revise os arquivos não cobertos e adicione testes específicos."
    exit 1
fi