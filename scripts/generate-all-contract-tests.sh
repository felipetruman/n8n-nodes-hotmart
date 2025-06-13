#!/bin/bash

echo "🚀 Gerando todos os testes de contrato faltantes..."

# Lista de todas as operações que precisam de teste de contrato
operations=(
  "club/getAll"
  "club/getModules"
  "club/getPages"
  "club/getProgress"
  "coupon/create"
  "coupon/delete"
  "coupon/get"
  "negotiate/generateNegotiation"
  "product/getAll"
  "sales/getComissoesVendas"
  "sales/getDetalhamentoPrecos"
  "sales/getHistoricoVendas"
  "sales/getParticipantesVendas"
  "sales/getResumoVendas"
  "sales/solicitarReembolso"
  "subscription/cancel"
  "subscription/cancelList"
  "subscription/changeBillingDate"
  "subscription/getAll"
  "subscription/getPurchases"
  "subscription/getSummary"
  "subscription/getTransactions"
  "subscription/reactivate"
  "subscription/reactivateList"
  "tickets/getAll"
  "tickets/getInfo"
)

# Contador de progresso
total=${#operations[@]}
current=0

# Gerar cada teste
for operation in "${operations[@]}"; do
  current=$((current + 1))
  echo ""
  echo "[$current/$total] Gerando teste de contrato para: $operation"
  npm run test:generate -- --operation="$operation" --type=contract
  
  if [ $? -eq 0 ]; then
    echo "✅ Sucesso: $operation"
  else
    echo "❌ Erro ao gerar: $operation"
  fi
done

echo ""
echo "✅ Processo concluído! Gerados $total testes de contrato."