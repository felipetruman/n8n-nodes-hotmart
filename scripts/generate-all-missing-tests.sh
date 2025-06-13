#!/bin/bash

echo "🚀 Gerando todos os testes de estrutura faltantes..."

# Club
npm run test:generate -- --operation=club/getAll --type=structure
npm run test:generate -- --operation=club/getModules --type=structure
npm run test:generate -- --operation=club/getPages --type=structure
npm run test:generate -- --operation=club/getProgress --type=structure

# Coupon
npm run test:generate -- --operation=coupon/create --type=structure
npm run test:generate -- --operation=coupon/delete --type=structure
npm run test:generate -- --operation=coupon/get --type=structure

# Negotiate
npm run test:generate -- --operation=negotiate/generateNegotiation --type=structure

# Product
npm run test:generate -- --operation=product/getAll --type=structure

# Sales
npm run test:generate -- --operation=sales/getComissoesVendas --type=structure
npm run test:generate -- --operation=sales/getDetalhamentoPrecos --type=structure
npm run test:generate -- --operation=sales/getHistoricoVendas --type=structure
npm run test:generate -- --operation=sales/getParticipantesVendas --type=structure
npm run test:generate -- --operation=sales/getResumoVendas --type=structure
npm run test:generate -- --operation=sales/solicitarReembolso --type=structure

# Subscription
npm run test:generate -- --operation=subscription/cancelList --type=structure
npm run test:generate -- --operation=subscription/changeBillingDate --type=structure
npm run test:generate -- --operation=subscription/getPurchases --type=structure
npm run test:generate -- --operation=subscription/reactivate --type=structure
npm run test:generate -- --operation=subscription/reactivateList --type=structure

# Tickets
npm run test:generate -- --operation=tickets/getAll --type=structure
npm run test:generate -- --operation=tickets/getInfo --type=structure

echo "✅ Todos os testes de estrutura foram gerados!"
echo "📊 Total: 22 testes de estrutura"
echo ""
echo "🔍 Executando npm run test:missing para verificar..."
npm run test:missing