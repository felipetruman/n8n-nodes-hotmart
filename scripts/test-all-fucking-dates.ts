#!/usr/bin/env ts-node

/**
 * Script para testar TODAS AS FUCKING DATAS implementadas
 */

import axios from 'axios';
import { calculatePeriodDates } from '../nodes/Hotmart/v1/helpers/dateUtils';

// Configuração
const CLIENT_ID = '763d8717-29ae-4c95-b6b6-c797367669c0';
const CLIENT_SECRET = '4d11b99e-eae4-4f17-ab9a-467c52d97a25';
const HOTMART_API_URL = 'https://developers.hotmart.com';

// TODAS as datas implementadas
const ALL_PERIODS = [
  // PERÍODOS MAIS USADOS
  'last30Days', 'last7Days', 'today', 'yesterday', 'currentMonth', 'lastMonth',
  
  // DATAS COMERCIAIS
  'lastBlackFriday', 'cyberMonday', 'lastChristmas', 'valentinesDay', 
  'mothersDay', 'fathersDay', 'easter', 'carnival',
  
  // PERÍODOS RELATIVOS
  'thisWeek', 'lastWeek', 'last2Weeks', 'last24Hours', 'last48Hours',
  'last60Days', 'last90Days', 'last180Days', 'last365Days',
  
  // PERÍODOS COMERCIAIS
  'currentQuarter', 'lastQuarter', 'currentSemester', 'lastSemester',
  'currentYear', 'lastYearComplete',
  
  // ANÁLISES DE VENDAS
  'previousPeriod', 'samePeridLastYear',
  
  // GESTÃO DE ASSINATURAS
  'renewalPeriod', 'renewal30Days', 'churnRisk', 'recentCancellations',
  'newToday', 'activeSubscriptions', 'delayedSubscriptions',
  
  // ANÁLISE DE TRANSAÇÕES
  'chargedToday', 'successfulCharges7Days', 'failedCharges7Days',
  'pendingPayments', 'chargebacks30Days', 'refunds30Days',
  
  // PERÍODO ESPECIAL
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

// Testar período em endpoint
async function testPeriod(
  accessToken: string, 
  period: string,
  endpoint: string,
  dateParam1: string,
  dateParam2: string
): Promise<{ success: boolean; error?: string; itemsFound?: number; dates?: any }> {
  const dateRange = calculatePeriodDates(period);
  if (!dateRange) return { success: false, error: 'Period not recognized in calculatePeriodDates' };
  
  try {
    const params: Record<string, any> = {
      [dateParam1]: dateRange.startDate.getTime(),
      [dateParam2]: dateRange.endDate.getTime(),
      max_results: 5,
    };
    
    const response = await axios({
      method: 'GET',
      url: `${HOTMART_API_URL}${endpoint}`,
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      params,
    });
    
    return {
      success: true,
      itemsFound: response.data.items?.length || (response.data.total_results !== undefined ? 1 : 0),
      dates: {
        start: dateRange.startDate.toISOString(),
        end: dateRange.endDate.toISOString()
      }
    };
  } catch (error: any) {
    return {
      success: false,
      error: error.response?.data?.error || error.message,
      dates: {
        start: dateRange.startDate.toISOString(),
        end: dateRange.endDate.toISOString()
      }
    };
  }
}

// Função principal
async function main() {
  console.log('🚀 TESTANDO TODAS AS FUCKING DATAS IMPLEMENTADAS!!!\\n');
  
  try {
    // Obter token
    console.log('🔑 Obtendo token de acesso...');
    const accessToken = await getAccessToken();
    console.log('✅ Token obtido com sucesso!\\n');
    
    // Endpoints para testar
    const endpoints = [
      {
        name: 'Sales History',
        endpoint: '/payments/api/v1/sales/history',
        dateParam1: 'start_date',
        dateParam2: 'end_date'
      },
      {
        name: 'Subscriptions',
        endpoint: '/payments/api/v1/subscriptions',
        dateParam1: 'accession_date',
        dateParam2: 'end_accession_date'
      },
      {
        name: 'Subscription Transactions',
        endpoint: '/payments/api/v1/subscriptions/transactions',
        dateParam1: 'transaction_date',
        dateParam2: 'end_transaction_date'
      }
    ];
    
    const results: any[] = [];
    
    // Testar cada período
    for (const period of ALL_PERIODS) {
      console.log(`\\n📅 Testando: ${period}`);
      console.log('─'.repeat(50));
      
      const dateRange = calculatePeriodDates(period);
      if (!dateRange) {
        console.log(`  ❌ NÃO IMPLEMENTADO em calculatePeriodDates!`);
        results.push({ period, status: 'NOT_IMPLEMENTED' });
        continue;
      }
      
      console.log(`  📆 Datas: ${dateRange.startDate.toLocaleDateString()} → ${dateRange.endDate.toLocaleDateString()}`);
      
      let anySuccess = false;
      const periodResults: any = { period, endpoints: {} };
      
      for (const endpoint of endpoints) {
        process.stdout.write(`  ${endpoint.name.padEnd(25)} ... `);
        const result = await testPeriod(accessToken, period, endpoint.endpoint, endpoint.dateParam1, endpoint.dateParam2);
        
        if (result.success) {
          console.log(`✅ OK (${result.itemsFound} itens)`);
          anySuccess = true;
          periodResults.endpoints[endpoint.name] = 'SUCCESS';
        } else {
          console.log(`❌ ERRO: ${result.error}`);
          periodResults.endpoints[endpoint.name] = result.error;
        }
        
        // Delay pequeno
        await new Promise(resolve => setTimeout(resolve, 200));
      }
      
      periodResults.status = anySuccess ? 'PARTIAL_SUCCESS' : 'FAILED';
      results.push(periodResults);
    }
    
    // Relatório final
    console.log('\\n' + '='.repeat(70));
    console.log('📊 RELATÓRIO FINAL\\n');
    
    const implemented = results.filter(r => r.status !== 'NOT_IMPLEMENTED').length;
    const working = results.filter(r => r.status === 'PARTIAL_SUCCESS').length;
    const failed = results.filter(r => r.status === 'FAILED').length;
    
    console.log(`Total de períodos: ${ALL_PERIODS.length}`);
    console.log(`✅ Implementados: ${implemented}`);
    console.log(`💚 Funcionando (pelo menos 1 endpoint): ${working}`);
    console.log(`❌ Falhando em todos endpoints: ${failed}`);
    
    // Listar os que falharam
    const failures = results.filter(r => r.status === 'FAILED');
    if (failures.length > 0) {
      console.log('\\n⚠️  PERÍODOS QUE FALHARAM EM TODOS ENDPOINTS:');
      failures.forEach(f => {
        console.log(`  - ${f.period}`);
      });
    }
    
    // Salvar relatório
    const fs = require('fs');
    const reportPath = `./test-all-dates-report-${Date.now()}.json`;
    fs.writeFileSync(reportPath, JSON.stringify(results, null, 2));
    console.log(`\\n💾 Relatório detalhado salvo em: ${reportPath}`);
    
  } catch (error) {
    console.error('\\n❌ Erro fatal:', error);
  }
}

// Executar
main().catch(console.error);