#!/bin/bash

# Script para executar todos os testes 10 vezes e gerar relatório

RUNS=10
RESULTS_DIR="test-results"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
REPORT_FILE="$RESULTS_DIR/complete-test-report-$TIMESTAMP.txt"

# Criar diretório de resultados
mkdir -p $RESULTS_DIR

echo "=== EXECUÇÃO COMPLETA DE TESTES ===" > $REPORT_FILE
echo "Data: $(date)" >> $REPORT_FILE
echo "Total de execuções: $RUNS" >> $REPORT_FILE
echo "" >> $REPORT_FILE

# Executar testes múltiplas vezes
for i in $(seq 1 $RUNS); do
  echo "Execução $i de $RUNS..." | tee -a $REPORT_FILE
  
  # Executar com cobertura
  npm run test:coverage -- --verbose 2>&1 | tee -a $REPORT_FILE
  
  # Capturar código de saída
  EXIT_CODE=$?
  
  if [ $EXIT_CODE -eq 0 ]; then
    echo "✅ Execução $i: SUCESSO" | tee -a $REPORT_FILE
  else
    echo "❌ Execução $i: FALHA (código: $EXIT_CODE)" | tee -a $REPORT_FILE
  fi
  
  echo "---" >> $REPORT_FILE
done

# Gerar resumo
echo "" >> $REPORT_FILE
echo "=== RESUMO ===" >> $REPORT_FILE
grep -c "✅" $REPORT_FILE | xargs echo "Total de sucessos:" >> $REPORT_FILE
grep -c "❌" $REPORT_FILE | xargs echo "Total de falhas:" >> $REPORT_FILE

# Análise de cobertura
echo "" >> $REPORT_FILE
echo "=== COBERTURA FINAL ===" >> $REPORT_FILE
npm run test:coverage -- --coverageReporters=text-summary 2>&1 | tail -n 10 >> $REPORT_FILE

echo "Relatório completo salvo em: $REPORT_FILE"
