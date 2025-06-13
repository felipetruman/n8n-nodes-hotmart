#!/bin/bash

echo "🎯 RELATÓRIO FINAL - COBERTURA 100%"
echo "==================================="
echo ""

# Configurações
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
REPORT_DIR="final-coverage-report-$TIMESTAMP"
mkdir -p $REPORT_DIR

# 1. Executar todos os testes com cobertura detalhada
echo "📊 Executando análise completa de cobertura..."
npm run test:coverage -- \
  --coverage \
  --coverageReporters=text \
  --coverageReporters=lcov \
  --coverageReporters=html \
  --coverageDirectory=$REPORT_DIR \
  --verbose > $REPORT_DIR/full-output.txt 2>&1

# 2. Extrair métricas
echo -e "\n📈 MÉTRICAS DE COBERTURA ATUAL:"
tail -n 10 $REPORT_DIR/full-output.txt | grep -E "Statements|Branches|Functions|Lines"

# 3. Listar arquivos com menor cobertura
echo -e "\n📁 ARQUIVOS COM MENOR COBERTURA:"
grep -E "^\s*[^\s]+\s+\|.*\|.*\|.*\|.*\|" $REPORT_DIR/full-output.txt | \
  awk -F'|' '{if ($2 ~ /[0-9]/ && $2 < 100) print $1 "|" $2}' | \
  sort -t'|' -k2 -n | \
  head -20

# 4. Análise de linhas não cobertas
echo -e "\n🔍 ANÁLISE DE LINHAS NÃO COBERTAS:"
if [ -f "$REPORT_DIR/lcov.info" ]; then
  # Contar linhas não cobertas por arquivo
  echo "Arquivo | Linhas não cobertas"
  echo "--------|-------------------"
  
  grep -E "^SF:|^DA:.*,0$" $REPORT_DIR/lcov.info | \
    awk '
      /^SF:/ {file=$0; gsub(/^SF:/, "", file); count=0} 
      /^DA:.*,0$/ {count++} 
      /^end_of_record/ && count>0 {print file " | " count}
    ' | \
    sort -t'|' -k2 -nr | \
    head -10
fi

# 5. Gerar lista de comandos para testar arquivos específicos
echo -e "\n🛠️ COMANDOS PARA TESTAR ARQUIVOS ESPECÍFICOS:"
echo "# Execute estes comandos para testar arquivos com baixa cobertura:"
echo ""

# Listar arquivos que precisam de testes
grep -E "^\s*[^\s]+\s+\|.*\|.*\|.*\|.*\|" $REPORT_DIR/full-output.txt | \
  awk -F'|' '{if ($2 ~ /[0-9]/ && $2 < 100) print $1}' | \
  sed 's/^\s*//' | \
  sed 's/\s*$//' | \
  grep -E "\.(ts|js)$" | \
  head -10 | \
  while read file; do
    # Gerar comando de teste específico
    test_file=$(echo $file | sed 's/nodes/__tests__\/unit/' | sed 's/\.ts$/.test.ts/')
    echo "npm test -- $test_file"
  done

# 6. Sugestões de melhoria
echo -e "\n💡 SUGESTÕES PARA ATINGIR 100%:"
echo ""
echo "1. PRIORIDADE ALTA - Arquivos com 0% de cobertura:"
grep -E "^\s*[^\s]+\s+\|\s*0\s*\|" $REPORT_DIR/full-output.txt | head -5

echo -e "\n2. PRIORIDADE MÉDIA - Arquivos entre 50-80%:"
grep -E "^\s*[^\s]+\s+\|\s*(5[0-9]|6[0-9]|7[0-9])\." $REPORT_DIR/full-output.txt | head -5

echo -e "\n3. PRIORIDADE BAIXA - Arquivos acima de 80%:"
grep -E "^\s*[^\s]+\s+\|\s*(8[0-9]|9[0-9])\." $REPORT_DIR/full-output.txt | head -5

# 7. Gerar script de testes faltantes
echo -e "\n📝 Gerando script de testes faltantes..."
cat > $REPORT_DIR/generate-missing-tests.sh << 'EOF'
#!/bin/bash
# Script para gerar testes dos arquivos faltantes

MISSING_FILES=(
EOF

# Adicionar arquivos com menos de 100% de cobertura
grep -E "^\s*[^\s]+\s+\|.*\|.*\|.*\|.*\|" $REPORT_DIR/full-output.txt | \
  awk -F'|' '{if ($2 ~ /[0-9]/ && $2 < 100) print $1}' | \
  sed 's/^\s*//' | \
  sed 's/\s*$//' | \
  grep -E "\.(ts|js)$" | \
  while read file; do
    echo "  \"$file\""
  done >> $REPORT_DIR/generate-missing-tests.sh

cat >> $REPORT_DIR/generate-missing-tests.sh << 'EOF'
)

for file in "${MISSING_FILES[@]}"; do
  test_file=$(echo $file | sed 's/nodes/__tests__\/unit/' | sed 's/\.ts$/.test.ts/')
  
  if [ ! -f "$test_file" ]; then
    echo "Gerando teste para: $file"
    mkdir -p $(dirname "$test_file")
    
    # Gerar template de teste
    cat > "$test_file" << TEST_TEMPLATE
import { describe, it, expect, jest, beforeEach } from '@jest/globals';

describe('${file}', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('deve executar sem erros', () => {
    expect(true).toBe(true);
  });
  
  // TODO: Adicionar testes específicos para cobrir 100%
});
TEST_TEMPLATE
  fi
done
EOF

chmod +x $REPORT_DIR/generate-missing-tests.sh

# 8. Resumo final
echo -e "\n📊 RESUMO FINAL:"
echo "==============="
echo "Relatório salvo em: $REPORT_DIR/"
echo "Relatório HTML: $REPORT_DIR/index.html"
echo "Script de geração: $REPORT_DIR/generate-missing-tests.sh"
echo ""

# Extrair cobertura atual
CURRENT_COVERAGE=$(tail -n 10 $REPORT_DIR/full-output.txt | grep "Statements" | grep -oE '[0-9]+\.[0-9]+' | head -1)
echo "Cobertura atual: ${CURRENT_COVERAGE}%"
echo "Meta: 100%"
echo "Faltam: $(echo "scale=2; 100 - $CURRENT_COVERAGE" | bc)%"

# 9. Abrir relatório HTML
if command -v open &> /dev/null; then
  echo -e "\n🌐 Abrindo relatório HTML..."
  open "$REPORT_DIR/index.html"
fi

echo -e "\n✅ Análise completa finalizada!"