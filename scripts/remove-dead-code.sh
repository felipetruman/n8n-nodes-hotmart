#!/bin/bash

# Script para remover código morto identificado na análise de cobertura
# Criado em: 2025-06-25

echo "🧹 Removendo código morto para melhorar cobertura de testes..."

# Backup antes de modificar
echo "📦 Criando backup..."
./backup

# 1. Remover funções não utilizadas de aiDocumentation.ts
echo "🔧 Removendo funções não utilizadas de aiDocumentation.ts..."

# Criar arquivo temporário sem as funções não utilizadas
cat > /tmp/aiDoc_functions_to_remove.txt << EOF
searchOperations
validateOperation
getDocumentationStats
calculateQualityScore
EOF

# Fazer backup do arquivo original
cp nodes/Hotmart/v1/docs/aiDocumentation.ts nodes/Hotmart/v1/docs/aiDocumentation.ts.bak

# Remover as funções (Python é mais confiável para isso)
python3 << 'PYTHON_SCRIPT'
import re

# Ler o arquivo
with open('nodes/Hotmart/v1/docs/aiDocumentation.ts', 'r') as f:
    content = f.read()

# Funções para remover
functions_to_remove = [
    'searchOperations',
    'validateOperation', 
    'getDocumentationStats',
    'calculateQualityScore'
]

# Remover cada função
for func in functions_to_remove:
    # Padrão para encontrar a função completa
    if func == 'calculateQualityScore':
        # Função privada tem padrão diferente
        pattern = rf'\/\*\*[\s\S]*?\*\/\s*function\s+{func}\s*\([^{{]*\{{'
    else:
        # Funções exportadas
        pattern = rf'\/\*\*[\s\S]*?\*\/\s*export\s+function\s+{func}\s*\([^{{]*\{{'
    
    # Encontrar início da função
    match = re.search(pattern, content)
    if match:
        start = match.start()
        # Encontrar o fim da função contando chaves
        brace_count = 1
        i = match.end()
        while i < len(content) and brace_count > 0:
            if content[i] == '{':
                brace_count += 1
            elif content[i] == '}':
                brace_count -= 1
            i += 1
        
        # Remover a função
        content = content[:start] + content[i:]
        print(f"✅ Removida função: {func}")

# Remover console.logs dos exemplos
content = re.sub(r'^\s*\*\s*console\.log.*$', '', content, flags=re.MULTILINE)
print("✅ Removidos console.logs dos exemplos")

# Salvar arquivo modificado
with open('nodes/Hotmart/v1/docs/aiDocumentation.ts', 'w') as f:
    f.write(content)
PYTHON_SCRIPT

# 2. Remover getClubSubdomains de loadOptions.ts
echo "🔧 Removendo getClubSubdomains de loadOptions.ts..."

# Fazer backup
cp nodes/Hotmart/v1/methods/loadOptions.ts nodes/Hotmart/v1/methods/loadOptions.ts.bak

# Remover a função e sua exportação
python3 << 'PYTHON_SCRIPT'
import re

# Ler o arquivo
with open('nodes/Hotmart/v1/methods/loadOptions.ts', 'r') as f:
    content = f.read()

# Remover a exportação de getClubSubdomains
content = re.sub(r'^\s*getClubSubdomains,?\s*$', '', content, flags=re.MULTILINE)

# Remover a função getClubSubdomains
pattern = r'export\s+async\s+function\s+getClubSubdomains\s*\([^{]*\{[\s\S]*?\n\}'
content = re.sub(pattern, '', content)

print("✅ Removida função: getClubSubdomains")

# Salvar arquivo modificado
with open('nodes/Hotmart/v1/methods/loadOptions.ts', 'w') as f:
    f.write(content)
PYTHON_SCRIPT

# 3. Limpar linhas vazias extras
echo "🧹 Limpando formatação..."
for file in nodes/Hotmart/v1/docs/aiDocumentation.ts nodes/Hotmart/v1/methods/loadOptions.ts; do
    # Remover múltiplas linhas vazias consecutivas
    sed -i '' -e '/^$/N;/^\n$/d' "$file"
done

# 4. Executar formatação
echo "🎨 Formatando código..."
npm run format 2>/dev/null || true

# 5. Executar testes para verificar
echo "🧪 Verificando testes..."
npm test 2>&1 | grep -E "(PASS|FAIL|Test Suites)"

# 6. Verificar nova cobertura
echo "📊 Calculando nova cobertura..."
npm run test:coverage 2>&1 | grep -E "(Statements|Branches|Functions|Lines)"

echo "✅ Concluído! Arquivos de backup criados com extensão .bak"
echo "💡 Para reverter: mv arquivo.ts.bak arquivo.ts"