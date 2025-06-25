#!/bin/bash

# Script para implementar Custom Response em endpoints com paginação

echo "🚀 Implementando Custom Response nos endpoints restantes..."

# Lista de endpoints para processar
ENDPOINTS=(
  "sales/getDetalhamentoPrecos"
  "club/getAll"
  "tickets/getAll"
  "subscription/getTransactions"
  "coupon/get"
  "sales/getResumoVendas"
  "sales/getParticipantesVendas"
)

# Função para adicionar imports se não existirem
add_imports() {
  local file=$1
  
  # Verificar se customResponseField já está importado
  if ! grep -q "customResponseField" "$file"; then
    # Adicionar customResponseField aos imports de common.descriptions
    sed -i '' "s/} from '..\/common.descriptions';/,\n  customResponseField\n} from '..\/common.descriptions';/" "$file"
  fi
  
  # Verificar se addCustomResponseToQuery já está importado
  if ! grep -q "addCustomResponseToQuery" "$file"; then
    # Verificar se já importa algo de queryBuilder
    if grep -q "from '..\/..\/helpers\/queryBuilder'" "$file"; then
      # Adicionar à importação existente
      sed -i '' "s/import { \([^}]*\) } from '..\/..\/helpers\/queryBuilder';/import { \1, addCustomResponseToQuery } from '..\/..\/helpers\/queryBuilder';/" "$file"
    else
      # Adicionar nova linha de import
      sed -i '' "/import.*handlePagination/a\\
import { addCustomResponseToQuery } from '../../helpers/queryBuilder';" "$file"
    fi
  fi
}

# Função para adicionar customResponse ao tipo de filters
add_to_filter_type() {
  local file=$1
  
  # Adicionar customResponse?: string; ao tipo de filters se não existir
  if grep -q "getNodeParameter.*filters.*as.*{" "$file" && ! grep -q "customResponse\?:" "$file"; then
    # Encontrar a linha com o fechamento do tipo e adicionar customResponse antes
    sed -i '' '/getNodeParameter.*filters.*as.*{/,/};/ {
      /};/i\
        customResponse?: string;
    }' "$file"
  fi
}

# Função para adicionar campo na collection
add_to_collection() {
  local file=$1
  
  # Verificar se já tem customResponseField
  if ! grep -q "customResponseField" "$file"; then
    # Procurar por ],\n  },\n]; no final de uma collection
    # e adicionar customResponseField antes do fechamento
    perl -i -pe 's/(\s*)\],\n(\s*)\},\n(\s*)\];/$1  customResponseField,\n$1],\n$2},\n$3];/g' "$file"
  fi
}

# Função para adicionar a chamada de addCustomResponseToQuery
add_query_call() {
  local file=$1
  
  # Verificar se já tem a chamada
  if ! grep -q "addCustomResponseToQuery" "$file"; then
    # Procurar por handlePagination e adicionar antes
    perl -i -pe 's/(.*handlePagination.*\{)/      \/\/ Adicionar Custom Response se especificado\n      addCustomResponseToQuery(queryParams || qs, filters?.customResponse, this.logger);\n\n$1/m' "$file"
  fi
}

# Processar cada endpoint
for endpoint in "${ENDPOINTS[@]}"; do
  file="nodes/Hotmart/v1/actions/${endpoint}.operation.ts"
  
  if [ -f "$file" ]; then
    echo "📝 Processando $endpoint..."
    
    # Fazer backup
    cp "$file" "${file}.bak"
    
    # Aplicar modificações
    add_imports "$file"
    add_to_filter_type "$file"
    add_to_collection "$file"
    add_query_call "$file"
    
    echo "✅ $endpoint processado"
  else
    echo "⚠️  Arquivo não encontrado: $file"
  fi
done

echo "🎉 Implementação concluída!"
echo "📦 Executando build para verificar..."

npm run build

echo "✨ Processo finalizado!"