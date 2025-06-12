#!/bin/bash

# Script para executar suite completa de testes 10x e gerar relatório detalhado

echo "🚀 EXECUÇÃO COMPLETA DE TESTES - 100% COBERTURA"
echo "================================================"

# Configurações
RUNS=10
RESULTS_DIR="test-results"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
REPORT_FILE="$RESULTS_DIR/complete-coverage-report-$TIMESTAMP.txt"
SUMMARY_FILE="$RESULTS_DIR/coverage-summary-$TIMESTAMP.json"

# Criar diretório de resultados
mkdir -p $RESULTS_DIR

# Inicializar relatório
cat > $REPORT_FILE << EOF
================================================================================
                    RELATÓRIO COMPLETO DE TESTES - 100% COBERTURA
================================================================================
Data: $(date)
Total de execuções: $RUNS
Ambiente: $(node -v) | $(npm -v)
================================================================================

EOF

# Arrays para estatísticas
declare -a COVERAGE_STATEMENTS
declare -a COVERAGE_BRANCHES
declare -a COVERAGE_FUNCTIONS
declare -a COVERAGE_LINES
declare -a EXECUTION_TIMES
declare -a TEST_COUNTS
declare -a FAILED_TESTS

# Função para extrair métricas de cobertura
extract_coverage() {
    local output=$1
    local statements=$(echo "$output" | grep "Statements" | grep -oE '[0-9]+\.[0-9]+' | head -1)
    local branches=$(echo "$output" | grep "Branches" | grep -oE '[0-9]+\.[0-9]+' | head -1)
    local functions=$(echo "$output" | grep "Functions" | grep -oE '[0-9]+\.[0-9]+' | head -1)
    local lines=$(echo "$output" | grep "Lines" | grep -oE '[0-9]+\.[0-9]+' | head -1)
    
    echo "$statements|$branches|$functions|$lines"
}

# Executar testes múltiplas vezes
echo "🔄 Iniciando execuções..."
echo "" >> $REPORT_FILE

for i in $(seq 1 $RUNS); do
    echo -e "\n📊 EXECUÇÃO $i/$RUNS - $(date +%H:%M:%S)"
    echo -e "\n--- EXECUÇÃO $i/$RUNS ---" >> $REPORT_FILE
    
    START_TIME=$(date +%s)
    
    # Executar suite completa com cobertura
    TEST_OUTPUT=$(npm run test:coverage -- \
        --testPathPattern="__tests__/(unit|complete-suite)" \
        --verbose \
        --maxWorkers=4 \
        --coverage \
        --coverageReporters=text \
        --no-cache 2>&1)
    
    EXIT_CODE=$?
    END_TIME=$(date +%s)
    DURATION=$((END_TIME - START_TIME))
    
    # Salvar output completo
    echo "$TEST_OUTPUT" >> $REPORT_FILE
    
    # Extrair métricas
    METRICS=$(extract_coverage "$TEST_OUTPUT")
    IFS='|' read -r stmt branch func line <<< "$METRICS"
    
    # Armazenar métricas
    COVERAGE_STATEMENTS+=("$stmt")
    COVERAGE_BRANCHES+=("$branch")
    COVERAGE_FUNCTIONS+=("$func")
    COVERAGE_LINES+=("$line")
    EXECUTION_TIMES+=("$DURATION")
    
    # Contar testes
    TOTAL_TESTS=$(echo "$TEST_OUTPUT" | grep -E "Test Suites:|Tests:" | grep -oE '[0-9]+ total' | grep -oE '[0-9]+' | head -1)
    TEST_COUNTS+=("$TOTAL_TESTS")
    
    # Verificar falhas
    if [ $EXIT_CODE -ne 0 ]; then
        FAILED=$(echo "$TEST_OUTPUT" | grep -E "Test Suites:.*failed|Tests:.*failed" | grep -oE '[0-9]+ failed' | grep -oE '[0-9]+' | head -1)
        FAILED_TESTS+=("$FAILED")
        echo "❌ Execução $i: FALHA - $FAILED testes falharam"
    else
        FAILED_TESTS+=("0")
        echo "✅ Execução $i: SUCESSO - 100% dos testes passaram"
    fi
    
    echo "📈 Cobertura: Statements: ${stmt}% | Branches: ${branch}% | Functions: ${func}% | Lines: ${line}%"
    echo "⏱️  Tempo: ${DURATION}s"
    
    # Pequena pausa entre execuções
    sleep 2
done

# Calcular estatísticas
echo -e "\n\n📊 CALCULANDO ESTATÍSTICAS..." | tee -a $REPORT_FILE

# Função para calcular média
calculate_average() {
    local arr=("$@")
    local sum=0
    local count=${#arr[@]}
    
    for val in "${arr[@]}"; do
        sum=$(echo "$sum + $val" | bc)
    done
    
    echo "scale=2; $sum / $count" | bc
}

# Calcular médias
AVG_STATEMENTS=$(calculate_average "${COVERAGE_STATEMENTS[@]}")
AVG_BRANCHES=$(calculate_average "${COVERAGE_BRANCHES[@]}")
AVG_FUNCTIONS=$(calculate_average "${COVERAGE_FUNCTIONS[@]}")
AVG_LINES=$(calculate_average "${COVERAGE_LINES[@]}")
AVG_TIME=$(calculate_average "${EXECUTION_TIMES[@]}")

# Encontrar min/max
MIN_STATEMENTS=$(printf '%s\n' "${COVERAGE_STATEMENTS[@]}" | sort -n | head -1)
MAX_STATEMENTS=$(printf '%s\n' "${COVERAGE_STATEMENTS[@]}" | sort -n | tail -1)

MIN_BRANCHES=$(printf '%s\n' "${COVERAGE_BRANCHES[@]}" | sort -n | head -1)
MAX_BRANCHES=$(printf '%s\n' "${COVERAGE_BRANCHES[@]}" | sort -n | tail -1)

# Contar falhas totais
TOTAL_FAILURES=0
for f in "${FAILED_TESTS[@]}"; do
    TOTAL_FAILURES=$((TOTAL_FAILURES + f))
done

# Gerar resumo final
cat >> $REPORT_FILE << EOF

================================================================================
                              RESUMO FINAL
================================================================================

📊 MÉTRICAS DE COBERTURA (Médias de $RUNS execuções):
  - Statements: ${AVG_STATEMENTS}% (Min: ${MIN_STATEMENTS}% | Max: ${MAX_STATEMENTS}%)
  - Branches:   ${AVG_BRANCHES}% (Min: ${MIN_BRANCHES}% | Max: ${MAX_BRANCHES}%)
  - Functions:  ${AVG_FUNCTIONS}%
  - Lines:      ${AVG_LINES}%

⏱️  PERFORMANCE:
  - Tempo médio por execução: ${AVG_TIME}s
  - Tempo total: $(($(IFS=+; echo "${EXECUTION_TIMES[*]}")))s

✅ CONFIABILIDADE:
  - Execuções bem-sucedidas: $((RUNS - (TOTAL_FAILURES > 0 ? 1 : 0)))/$RUNS
  - Total de falhas: $TOTAL_FAILURES
  - Taxa de sucesso: $(echo "scale=2; ((RUNS - (TOTAL_FAILURES > 0 ? 1 : 0)) * 100) / RUNS" | bc)%

📈 ANÁLISE DE CONSISTÊNCIA:
EOF

# Verificar se atingiu 100% de cobertura
if (( $(echo "$AVG_STATEMENTS >= 100" | bc -l) )); then
    echo "  ✅ OBJETIVO ATINGIDO: 100% de cobertura de statements!" >> $REPORT_FILE
else
    echo "  ⚠️  Cobertura abaixo de 100%: ${AVG_STATEMENTS}%" >> $REPORT_FILE
fi

# Gerar JSON com resumo
cat > $SUMMARY_FILE << EOF
{
  "timestamp": "$TIMESTAMP",
  "runs": $RUNS,
  "coverage": {
    "statements": {
      "average": $AVG_STATEMENTS,
      "min": $MIN_STATEMENTS,
      "max": $MAX_STATEMENTS,
      "values": [${COVERAGE_STATEMENTS[@]}]
    },
    "branches": {
      "average": $AVG_BRANCHES,
      "min": $MIN_BRANCHES,
      "max": $MAX_BRANCHES,
      "values": [${COVERAGE_BRANCHES[@]}]
    },
    "functions": {
      "average": $AVG_FUNCTIONS,
      "values": [${COVERAGE_FUNCTIONS[@]}]
    },
    "lines": {
      "average": $AVG_LINES,
      "values": [${COVERAGE_LINES[@]}]
    }
  },
  "performance": {
    "averageTime": $AVG_TIME,
    "totalTime": $(($(IFS=+; echo "${EXECUTION_TIMES[*]}"))),
    "times": [${EXECUTION_TIMES[@]}]
  },
  "reliability": {
    "successRate": $(echo "scale=2; ((RUNS - (TOTAL_FAILURES > 0 ? 1 : 0)) * 100) / RUNS" | bc),
    "totalFailures": $TOTAL_FAILURES,
    "failuresByRun": [${FAILED_TESTS[@]}]
  }
}
EOF

# Gerar relatório detalhado de gaps se não atingiu 100%
if (( $(echo "$AVG_STATEMENTS < 100" | bc -l) )); then
    echo -e "\n\n🔍 ANALISANDO GAPS DE COBERTURA..." | tee -a $REPORT_FILE
    
    # Executar análise detalhada
    npm run test:coverage -- \
        --testPathPattern="__tests__/(unit|complete-suite)" \
        --coverage \
        --coverageReporters=text-lcov \
        --coverageDirectory=$RESULTS_DIR/coverage-$TIMESTAMP > /dev/null 2>&1
    
    # Listar arquivos não cobertos
    echo -e "\n📁 ARQUIVOS COM COBERTURA INCOMPLETA:" >> $REPORT_FILE
    grep -E "^SF:|^DA:" $RESULTS_DIR/coverage-$TIMESTAMP/lcov.info | \
        awk '/^SF:/{file=$0} /^DA:.*,0$/{print file}' | \
        sort -u | \
        sed 's/^SF:/  - /' >> $REPORT_FILE
fi

# Finalizar
echo -e "\n\n✅ EXECUÇÃO COMPLETA!" | tee -a $REPORT_FILE
echo "📄 Relatório detalhado: $REPORT_FILE"
echo "📊 Resumo JSON: $SUMMARY_FILE"

# Verificar se atingiu o objetivo
if (( $(echo "$AVG_STATEMENTS >= 100 && $AVG_BRANCHES >= 100 && $AVG_FUNCTIONS >= 100 && $AVG_LINES >= 100" | bc -l) )); then
    echo -e "\n🎉 PARABÉNS! 100% DE COBERTURA ATINGIDA!"
    exit 0
else
    echo -e "\n⚠️  Ainda há trabalho a fazer para atingir 100% de cobertura."
    exit 1
fi