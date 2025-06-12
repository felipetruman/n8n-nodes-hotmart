#!/usr/bin/env ts-node

/**
 * Script para testar TODOS os endpoints com períodos de data
 * Valida implementação completa em produção
 */

import axios from 'axios';
import { calculatePeriodDates } from '../nodes/Hotmart/v1/helpers/dateUtils';

// Configuração
const CLIENT_ID = '763d8717-29ae-4c95-b6b6-c797367669c0';
const CLIENT_SECRET = '4d11b99e-eae4-4f17-ab9a-467c52d97a25';
const HOTMART_API_URL = 'https://developers.hotmart.com';

// Períodos para testar
const TEST_PERIODS = ['last30Days', 'lastMonth', 'lastChristmas'];

interface EndpointTest {
  name: string;
  endpoint: string;
  method: string;
  dateParams: {
    startDate: string;
    endDate: string;
  };
  extraParams?: Record<string, any>;
}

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

// Testar um endpoint
async function testEndpoint(
  accessToken: string, 
  test: EndpointTest, 
  period: string
): Promise<{ success: boolean; error?: string; itemsFound?: number }> {
  const dateRange = calculatePeriodDates(period);
  if (!dateRange) return { success: false, error: 'Invalid period' };
  
  try {
    const params: Record<string, any> = {
      ...test.extraParams,
      [test.dateParams.startDate]: dateRange.startDate.getTime(),
      [test.dateParams.endDate]: dateRange.endDate.getTime(),
    };
    
    const response = await axios({
      method: test.method,
      url: `${HOTMART_API_URL}${test.endpoint}`,
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      params,
    });
    
    return {
      success: true,
      itemsFound: response.data.items?.length || (response.data.total_results !== undefined ? 1 : 0),
    };
  } catch (error: any) {
    return {
      success: false,
      error: error.response?.data?.error || error.message,
    };
  }
}

// Função principal
async function main() {
  console.log('🚀 Testando TODOS os endpoints com períodos de data...\n');
  
  try {
    // Obter token
    console.log('🔑 Obtendo token de acesso...');
    const accessToken = await getAccessToken();
    console.log('✅ Token obtido com sucesso!\n');
    
    // Definir todos os endpoints para testar
    const endpoints: EndpointTest[] = [
      // VENDAS
      {
        name: 'Sales History',
        endpoint: '/payments/api/v1/sales/history',
        method: 'GET',
        dateParams: { startDate: 'start_date', endDate: 'end_date' },
        extraParams: { max_results: 5 },
      },
      {
        name: 'Sales Commissions',
        endpoint: '/payments/api/v1/sales/commissions',
        method: 'GET',
        dateParams: { startDate: 'start_date', endDate: 'end_date' },
        extraParams: { max_results: 5 },
      },
      {
        name: 'Sales Summary',
        endpoint: '/payments/api/v1/sales/summary',
        method: 'GET',
        dateParams: { startDate: 'start_date', endDate: 'end_date' },
      },
      {
        name: 'Sales Participants',
        endpoint: '/payments/api/v1/sales/users',
        method: 'GET',
        dateParams: { startDate: 'start_date', endDate: 'end_date' },
        extraParams: { max_results: 5 },
      },
      {
        name: 'Sales Price Details',
        endpoint: '/payments/api/v1/sales/price_details',
        method: 'GET',
        dateParams: { startDate: 'start_date', endDate: 'end_date' },
        extraParams: { max_results: 5 },
      },
      
      // ASSINATURAS
      {
        name: 'Subscriptions List',
        endpoint: '/payments/api/v1/subscriptions',
        method: 'GET',
        dateParams: { startDate: 'accession_date', endDate: 'end_accession_date' },
        extraParams: { max_results: 5 },
      },
      {
        name: 'Subscriptions Summary',
        endpoint: '/payments/api/v1/subscriptions/summary',
        method: 'GET',
        dateParams: { startDate: 'accession_date', endDate: 'end_accession_date' },
      },
      {
        name: 'Subscriptions Transactions',
        endpoint: '/payments/api/v1/subscriptions/transactions',
        method: 'GET',
        dateParams: { startDate: 'transaction_date', endDate: 'end_transaction_date' },
        extraParams: { max_results: 5 },
      },
    ];
    
    // Testar cada endpoint com cada período
    console.log('📊 Iniciando testes...\n');
    const results: any[] = [];
    
    for (const endpoint of endpoints) {
      console.log(`\n📌 ${endpoint.name}`);
      console.log('─'.repeat(50));
      
      for (const period of TEST_PERIODS) {
        process.stdout.write(`  ${period.padEnd(20)} ... `);
        const result = await testEndpoint(accessToken, endpoint, period);
        
        if (result.success) {
          console.log(`✅ OK (${result.itemsFound} itens)`);
        } else {
          console.log(`❌ ERRO: ${result.error}`);
        }
        
        results.push({
          endpoint: endpoint.name,
          period,
          ...result,
        });
        
        // Pequeno delay para não sobrecarregar a API
        await new Promise(resolve => setTimeout(resolve, 200));
      }
    }
    
    // Relatório final
    console.log('\n' + '='.repeat(70));
    console.log('📊 RELATÓRIO FINAL\n');
    
    const totalTests = results.length;
    const successTests = results.filter(r => r.success).length;
    const failedTests = results.filter(r => !r.success).length;
    
    console.log(`Total de testes: ${totalTests}`);
    console.log(`✅ Sucessos: ${successTests} (${((successTests/totalTests)*100).toFixed(1)}%)`);
    console.log(`❌ Falhas: ${failedTests} (${((failedTests/totalTests)*100).toFixed(1)}%)`);
    
    // Listar falhas se houver
    const failures = results.filter(r => !r.success);
    if (failures.length > 0) {
      console.log('\n⚠️  FALHAS DETECTADAS:');
      failures.forEach(f => {
        console.log(`  - ${f.endpoint} (${f.period}): ${f.error}`);
      });
    }
    
    // Resumo por endpoint
    console.log('\n📋 RESUMO POR ENDPOINT:');
    for (const endpoint of endpoints) {
      const endpointResults = results.filter(r => r.endpoint === endpoint.name);
      const successes = endpointResults.filter(r => r.success).length;
      const total = endpointResults.length;
      
      const status = successes === total ? '✅' : '⚠️';
      console.log(`  ${status} ${endpoint.name}: ${successes}/${total} testes OK`);
    }
    
    // Salvar relatório
    const report = {
      executedAt: new Date().toISOString(),
      totalTests,
      successTests,
      failedTests,
      successRate: ((successTests/totalTests)*100).toFixed(1) + '%',
      results,
    };
    
    const fs = require('fs');
    const reportPath = `./test-endpoints-report-${Date.now()}.json`;
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    console.log(`\n💾 Relatório detalhado salvo em: ${reportPath}`);
    
  } catch (error) {
    console.error('\n❌ Erro fatal:', error);
  }
}

// Executar
main().catch(console.error);