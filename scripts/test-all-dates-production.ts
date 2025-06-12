#!/usr/bin/env ts-node

/**
 * Script completo para testar TODOS os endpoints com datas na API Hotmart
 * Testa em produção com credenciais reais
 */

import axios from 'axios';
import { calculatePeriodDates } from '../nodes/Hotmart/v1/helpers/dateUtils';

// Configuração
const CLIENT_ID = '763d8717-29ae-4c95-b6b6-c797367669c0';
const CLIENT_SECRET = '4d11b99e-eae4-4f17-ab9a-467c52d97a25';
const HOTMART_API_URL = 'https://developers.hotmart.com';

// Interface para resultados
interface TestResult {
  endpoint: string;
  period: string;
  status: 'success' | 'error' | 'skipped';
  startDate?: string;
  endDate?: string;
  itemsFound?: number;
  error?: string;
  statusCode?: number;
  responseTime?: number;
  sampleData?: any[];
}

// Períodos principais para testar
const MAIN_PERIODS = [
  'last30Days',
  'lastMonth', 
  'currentMonth',
  'lastQuarter',
  'lastChristmas',
  'valentinesDay',
  'lastBlackFriday',
  'allTime'
];

// Obter token
async function getAccessToken(): Promise<string> {
  const authString = Buffer.from(`${CLIENT_ID}:${CLIENT_SECRET}`).toString('base64');
  
  const response = await axios.post(
    'https://api-sec-vlc.hotmart.com/security/oauth/token',
    'grant_type=client_credentials',
    {
      headers: {
        'Authorization': `Basic ${authString}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    }
  );
  
  return response.data.access_token;
}

// Testar endpoint de vendas
async function testSalesEndpoint(accessToken: string, period: string): Promise<TestResult> {
  const dateRange = calculatePeriodDates(period);
  if (!dateRange) return { endpoint: 'sales/history', period, status: 'skipped' };
  
  const startTime = Date.now();
  
  try {
    const response = await axios.get(
      `${HOTMART_API_URL}/payments/api/v1/sales/history`,
      {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        params: {
          max_results: 10,
          start_date: dateRange.startDate.getTime(),
          end_date: dateRange.endDate.getTime(),
        },
      }
    );
    
    return {
      endpoint: 'sales/history',
      period,
      status: 'success',
      startDate: dateRange.startDate.toISOString(),
      endDate: dateRange.endDate.toISOString(),
      itemsFound: response.data.items?.length || 0,
      responseTime: Date.now() - startTime,
      sampleData: response.data.items?.slice(0, 2), // Primeiros 2 itens
    };
  } catch (error: any) {
    return {
      endpoint: 'sales/history',
      period,
      status: 'error',
      startDate: dateRange.startDate.toISOString(),
      endDate: dateRange.endDate.toISOString(),
      error: error.response?.data?.error || error.message,
      statusCode: error.response?.status,
      responseTime: Date.now() - startTime,
    };
  }
}

// Testar endpoint de comissões
async function testCommissionsEndpoint(accessToken: string, period: string): Promise<TestResult> {
  const dateRange = calculatePeriodDates(period);
  if (!dateRange) return { endpoint: 'sales/commissions', period, status: 'skipped' };
  
  const startTime = Date.now();
  
  try {
    const response = await axios.get(
      `${HOTMART_API_URL}/payments/api/v1/sales/commissions`,
      {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        params: {
          max_results: 10,
          start_date: dateRange.startDate.getTime(),
          end_date: dateRange.endDate.getTime(),
        },
      }
    );
    
    return {
      endpoint: 'sales/commissions',
      period,
      status: 'success',
      startDate: dateRange.startDate.toISOString(),
      endDate: dateRange.endDate.toISOString(),
      itemsFound: response.data.items?.length || 0,
      responseTime: Date.now() - startTime,
      sampleData: response.data.items?.slice(0, 2),
    };
  } catch (error: any) {
    return {
      endpoint: 'sales/commissions',
      period,
      status: 'error',
      startDate: dateRange.startDate.toISOString(),
      endDate: dateRange.endDate.toISOString(),
      error: error.response?.data?.error || error.message,
      statusCode: error.response?.status,
      responseTime: Date.now() - startTime,
    };
  }
}

// Testar endpoint de resumo de vendas
async function testSalesSummaryEndpoint(accessToken: string, period: string): Promise<TestResult> {
  const dateRange = calculatePeriodDates(period);
  if (!dateRange) return { endpoint: 'sales/summary', period, status: 'skipped' };
  
  const startTime = Date.now();
  
  try {
    const response = await axios.get(
      `${HOTMART_API_URL}/payments/api/v1/sales/summary`,
      {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        params: {
          start_date: dateRange.startDate.getTime(),
          end_date: dateRange.endDate.getTime(),
        },
      }
    );
    
    return {
      endpoint: 'sales/summary',
      period,
      status: 'success',
      startDate: dateRange.startDate.toISOString(),
      endDate: dateRange.endDate.toISOString(),
      itemsFound: 1, // Summary retorna um objeto único
      responseTime: Date.now() - startTime,
      sampleData: [response.data],
    };
  } catch (error: any) {
    return {
      endpoint: 'sales/summary',
      period,
      status: 'error',
      startDate: dateRange.startDate.toISOString(),
      endDate: dateRange.endDate.toISOString(),
      error: error.response?.data?.error || error.message,
      statusCode: error.response?.status,
      responseTime: Date.now() - startTime,
    };
  }
}

// Testar endpoint de assinaturas
async function testSubscriptionsEndpoint(accessToken: string, period: string): Promise<TestResult> {
  const dateRange = calculatePeriodDates(period);
  if (!dateRange) return { endpoint: 'subscriptions', period, status: 'skipped' };
  
  const startTime = Date.now();
  
  try {
    const response = await axios.get(
      `${HOTMART_API_URL}/payments/api/v1/subscriptions`,
      {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        params: {
          max_results: 10,
          accession_date: dateRange.startDate.getTime(),
          end_accession_date: dateRange.endDate.getTime(),
        },
      }
    );
    
    return {
      endpoint: 'subscriptions',
      period,
      status: 'success',
      startDate: dateRange.startDate.toISOString(),
      endDate: dateRange.endDate.toISOString(),
      itemsFound: response.data.items?.length || 0,
      responseTime: Date.now() - startTime,
      sampleData: response.data.items?.slice(0, 2),
    };
  } catch (error: any) {
    return {
      endpoint: 'subscriptions',
      period,
      status: 'error',
      startDate: dateRange.startDate.toISOString(),
      endDate: dateRange.endDate.toISOString(),
      error: error.response?.data?.error || error.message,
      statusCode: error.response?.status,
      responseTime: Date.now() - startTime,
    };
  }
}

// Testar endpoint de transações
async function testTransactionsEndpoint(accessToken: string, period: string): Promise<TestResult> {
  const dateRange = calculatePeriodDates(period);
  if (!dateRange) return { endpoint: 'subscriptions/transactions', period, status: 'skipped' };
  
  const startTime = Date.now();
  
  try {
    const response = await axios.get(
      `${HOTMART_API_URL}/payments/api/v1/subscriptions/transactions`,
      {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        params: {
          max_results: 10,
          transaction_date: dateRange.startDate.getTime(),
          end_transaction_date: dateRange.endDate.getTime(),
        },
      }
    );
    
    return {
      endpoint: 'subscriptions/transactions',
      period,
      status: 'success',
      startDate: dateRange.startDate.toISOString(),
      endDate: dateRange.endDate.toISOString(),
      itemsFound: response.data.items?.length || 0,
      responseTime: Date.now() - startTime,
      sampleData: response.data.items?.slice(0, 2),
    };
  } catch (error: any) {
    return {
      endpoint: 'subscriptions/transactions',
      period,
      status: 'error',
      startDate: dateRange.startDate.toISOString(),
      endDate: dateRange.endDate.toISOString(),
      error: error.response?.data?.error || error.message,
      statusCode: error.response?.status,
      responseTime: Date.now() - startTime,
    };
  }
}

// Testar cupons (activation_date e expiration_date)
async function testCouponsEndpoint(accessToken: string): Promise<TestResult[]> {
  const results: TestResult[] = [];
  const startTime = Date.now();
  
  // Primeiro, buscar cupons existentes
  try {
    const response = await axios.get(
      `${HOTMART_API_URL}/payments/api/v1/coupons`,
      {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      }
    );
    
    const coupons = response.data.items || [];
    
    // Criar um cupom de teste
    const testCouponData = {
      code: `TEST_${Date.now()}`,
      activation_date: new Date().getTime(),
      expiration_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).getTime(), // 30 dias
      max_use: 10,
      type: 'PERCENTAGE',
      value: 10,
    };
    
    try {
      const createResponse = await axios.post(
        `${HOTMART_API_URL}/payments/api/v1/coupons`,
        testCouponData,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
        }
      );
      
      results.push({
        endpoint: 'coupons/create',
        period: 'date_fields_test',
        status: 'success',
        startDate: new Date(testCouponData.activation_date).toISOString(),
        endDate: new Date(testCouponData.expiration_date).toISOString(),
        itemsFound: 1,
        responseTime: Date.now() - startTime,
        sampleData: [createResponse.data],
      });
      
      // Deletar cupom de teste
      await axios.delete(
        `${HOTMART_API_URL}/payments/api/v1/coupons/${testCouponData.code}`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );
    } catch (error: any) {
      results.push({
        endpoint: 'coupons/create',
        period: 'date_fields_test',
        status: 'error',
        error: error.response?.data?.error || error.message,
        statusCode: error.response?.status,
        responseTime: Date.now() - startTime,
      });
    }
    
    results.push({
      endpoint: 'coupons/list',
      period: 'no_date_filter',
      status: 'success',
      itemsFound: coupons.length,
      responseTime: Date.now() - startTime,
      sampleData: coupons.slice(0, 2),
    });
    
  } catch (error: any) {
    results.push({
      endpoint: 'coupons',
      period: 'all',
      status: 'error',
      error: error.response?.data?.error || error.message,
      statusCode: error.response?.status,
      responseTime: Date.now() - startTime,
    });
  }
  
  return results;
}

// Função principal
async function main() {
  console.log('🚀 Iniciando teste completo de datas na API Hotmart (PRODUÇÃO)...\n');
  
  try {
    // Obter token
    console.log('🔑 Obtendo token de acesso...');
    const accessToken = await getAccessToken();
    console.log('✅ Token obtido com sucesso!\n');
    
    const allResults: TestResult[] = [];
    
    // Testar cada endpoint com diferentes períodos
    console.log('📊 Testando SALES/HISTORY com períodos de data...\n');
    for (const period of MAIN_PERIODS) {
      process.stdout.write(`  Testing ${period.padEnd(20)}... `);
      const result = await testSalesEndpoint(accessToken, period);
      allResults.push(result);
      
      if (result.status === 'success') {
        console.log(`✅ OK (${result.itemsFound} itens, ${result.responseTime}ms)`);
      } else {
        console.log(`❌ ERRO: ${result.error} (${result.statusCode})`);
      }
      
      await new Promise(resolve => setTimeout(resolve, 200));
    }
    
    console.log('\n📊 Testando SALES/COMMISSIONS com períodos de data...\n');
    for (const period of MAIN_PERIODS.slice(0, 4)) { // Teste com menos períodos
      process.stdout.write(`  Testing ${period.padEnd(20)}... `);
      const result = await testCommissionsEndpoint(accessToken, period);
      allResults.push(result);
      
      if (result.status === 'success') {
        console.log(`✅ OK (${result.itemsFound} itens, ${result.responseTime}ms)`);
      } else {
        console.log(`❌ ERRO: ${result.error} (${result.statusCode})`);
      }
      
      await new Promise(resolve => setTimeout(resolve, 200));
    }
    
    console.log('\n📊 Testando SALES/SUMMARY com períodos de data...\n');
    for (const period of ['last30Days', 'lastMonth', 'lastQuarter']) {
      process.stdout.write(`  Testing ${period.padEnd(20)}... `);
      const result = await testSalesSummaryEndpoint(accessToken, period);
      allResults.push(result);
      
      if (result.status === 'success') {
        console.log(`✅ OK (${result.responseTime}ms)`);
      } else {
        console.log(`❌ ERRO: ${result.error} (${result.statusCode})`);
      }
      
      await new Promise(resolve => setTimeout(resolve, 200));
    }
    
    console.log('\n📊 Testando SUBSCRIPTIONS com períodos de data...\n');
    for (const period of ['last30Days', 'lastMonth', 'currentMonth']) {
      process.stdout.write(`  Testing ${period.padEnd(20)}... `);
      const result = await testSubscriptionsEndpoint(accessToken, period);
      allResults.push(result);
      
      if (result.status === 'success') {
        console.log(`✅ OK (${result.itemsFound} itens, ${result.responseTime}ms)`);
      } else {
        console.log(`❌ ERRO: ${result.error} (${result.statusCode})`);
      }
      
      await new Promise(resolve => setTimeout(resolve, 200));
    }
    
    console.log('\n📊 Testando SUBSCRIPTIONS/TRANSACTIONS com períodos de data...\n');
    for (const period of ['last30Days', 'last7Days']) {
      process.stdout.write(`  Testing ${period.padEnd(20)}... `);
      const result = await testTransactionsEndpoint(accessToken, period);
      allResults.push(result);
      
      if (result.status === 'success') {
        console.log(`✅ OK (${result.itemsFound} itens, ${result.responseTime}ms)`);
      } else {
        console.log(`❌ ERRO: ${result.error} (${result.statusCode})`);
      }
      
      await new Promise(resolve => setTimeout(resolve, 200));
    }
    
    console.log('\n📊 Testando COUPONS com campos de data...\n');
    const couponResults = await testCouponsEndpoint(accessToken);
    allResults.push(...couponResults);
    couponResults.forEach(result => {
      if (result.status === 'success') {
        console.log(`  ✅ ${result.endpoint}: OK`);
      } else {
        console.log(`  ❌ ${result.endpoint}: ${result.error}`);
      }
    });
    
    // Gerar relatório detalhado
    console.log('\n' + '='.repeat(80));
    console.log('📋 RELATÓRIO DETALHADO DE TESTES DE DATA\n');
    
    // Agrupar por endpoint
    const byEndpoint = allResults.reduce((acc, result) => {
      if (!acc[result.endpoint]) acc[result.endpoint] = [];
      acc[result.endpoint].push(result);
      return acc;
    }, {} as Record<string, TestResult[]>);
    
    // Relatório por endpoint
    Object.entries(byEndpoint).forEach(([endpoint, results]) => {
      console.log(`\n📌 ENDPOINT: ${endpoint}`);
      console.log('─'.repeat(60));
      
      const successes = results.filter(r => r.status === 'success');
      const errors = results.filter(r => r.status === 'error');
      
      console.log(`✅ Sucessos: ${successes.length} | ❌ Erros: ${errors.length}\n`);
      
      // Mostrar 2 exemplos de sucesso
      if (successes.length > 0) {
        console.log('📝 EXEMPLOS DE SUCESSO:');
        successes.slice(0, 2).forEach((result, i) => {
          console.log(`\n  Exemplo ${i + 1}:`);
          console.log(`  - Período: ${result.period}`);
          console.log(`  - Datas: ${result.startDate} até ${result.endDate}`);
          console.log(`  - Itens encontrados: ${result.itemsFound}`);
          console.log(`  - Tempo de resposta: ${result.responseTime}ms`);
          
          if (result.sampleData && result.sampleData.length > 0) {
            console.log('  - Amostra de dados:');
            result.sampleData.forEach((item, j) => {
              if (endpoint.includes('sales')) {
                console.log(`    Item ${j + 1}: ${item.transaction || item.order_code || 'N/A'} - ${item.product?.name || 'N/A'}`);
              } else if (endpoint.includes('subscriptions')) {
                console.log(`    Item ${j + 1}: ${item.subscriber_code || 'N/A'} - ${item.product?.name || 'N/A'}`);
              } else if (endpoint.includes('coupons')) {
                console.log(`    Cupom: ${item.code || 'N/A'} - ${item.value}% desconto`);
              } else {
                console.log(`    Item ${j + 1}: ${JSON.stringify(item).substring(0, 100)}...`);
              }
            });
          }
        });
      }
      
      // Mostrar erros se houver
      if (errors.length > 0) {
        console.log('\n⚠️  ERROS ENCONTRADOS:');
        errors.forEach(result => {
          console.log(`  - ${result.period}: ${result.error} (HTTP ${result.statusCode})`);
        });
      }
    });
    
    // Resumo final
    console.log('\n' + '='.repeat(80));
    console.log('📊 RESUMO FINAL\n');
    
    const totalSuccess = allResults.filter(r => r.status === 'success').length;
    const totalError = allResults.filter(r => r.status === 'error').length;
    const totalSkipped = allResults.filter(r => r.status === 'skipped').length;
    
    console.log(`✅ Total de sucessos: ${totalSuccess}`);
    console.log(`❌ Total de erros: ${totalError}`);
    console.log(`⏭️  Total ignorados: ${totalSkipped}`);
    console.log(`\n📅 Total de testes executados: ${allResults.length}`);
    
    // Salvar relatório em arquivo
    const report = {
      executedAt: new Date().toISOString(),
      summary: {
        totalTests: allResults.length,
        successes: totalSuccess,
        errors: totalError,
        skipped: totalSkipped,
      },
      results: allResults,
    };
    
    const fs = require('fs');
    const reportPath = `./test-results-${Date.now()}.json`;
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    console.log(`\n💾 Relatório salvo em: ${reportPath}`);
    
  } catch (error) {
    console.error('\n❌ Erro fatal:', error);
  }
}

// Executar
main().catch(console.error);