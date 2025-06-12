#!/usr/bin/env ts-node

/**
 * Script para testar todos os períodos de data diretamente na API Hotmart
 * 
 * USO:
 * HOTMART_CLIENT_ID=xxx HOTMART_CLIENT_SECRET=xxx ts-node scripts/test-date-periods-api.ts
 */

import { calculatePeriodDates } from '../nodes/Hotmart/v1/helpers/dateUtils';
import axios from 'axios';

// Configuração
const CLIENT_ID = process.env.HOTMART_CLIENT_ID;
const CLIENT_SECRET = process.env.HOTMART_CLIENT_SECRET;
const HOTMART_API_URL = 'https://api-hot-connect.hotmart.com';

if (!CLIENT_ID || !CLIENT_SECRET) {
  console.error('❌ Por favor, defina HOTMART_CLIENT_ID e HOTMART_CLIENT_SECRET');
  process.exit(1);
}

// Lista de todos os períodos
const allPeriods = [
  // Períodos básicos
  'last24Hours', 'last48Hours', 'last7Days', 'last2Weeks', 'last30Days',
  'last60Days', 'last90Days', 'last180Days', 'last365Days',
  'today', 'yesterday', 'thisWeek', 'lastWeek',
  'currentMonth', 'lastMonth', 'currentQuarter', 'lastQuarter',
  'currentSemester', 'lastSemester', 'currentYear', 'lastYearComplete',
  
  // Períodos sazonais
  'lastBlackFriday', 'cyberMonday', 'lastChristmas', 'valentinesDay',
  'mothersDay', 'fathersDay', 'easter', 'carnival',
  
  // Períodos de assinatura
  'renewalPeriod', 'renewal30Days', 'churnRisk', 'trialPeriod',
  'recentCancellations', 'newToday',
  
  // Análises
  'samePeridLastYear', 'previousPeriod',
  
  // Especial
  'allTime'
];

// Função para obter token
async function getAccessToken(): Promise<string> {
  try {
    const authString = Buffer.from(`${CLIENT_ID}:${CLIENT_SECRET}`).toString('base64');
    
    const response = await axios.post(
      `${HOTMART_API_URL}/security/oauth/token`,
      'grant_type=client_credentials',
      {
        headers: {
          'Authorization': `Basic ${authString}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      }
    );
    
    return response.data.access_token;
  } catch (error: any) {
    console.error('❌ Erro ao obter token:', error.response?.data || error.message);
    throw error;
  }
}

// Função para testar um período
async function testPeriod(period: string, accessToken: string) {
  const dateRange = calculatePeriodDates(period);
  
  if (!dateRange) {
    return { period, status: 'skipped', reason: 'no date range' };
  }
  
  try {
    // Testar com endpoint de vendas
    const response = await axios.get(
      `${HOTMART_API_URL}/payments/api/v1/sales/history`,
      {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        params: {
          max_results: 1,
          start_date: dateRange.startDate.getTime(),
          end_date: dateRange.endDate.getTime(),
        },
      }
    );
    
    return {
      period,
      status: 'success',
      startDate: dateRange.startDate.toISOString(),
      endDate: dateRange.endDate.toISOString(),
      itemsFound: response.data.items?.length || 0,
      hasNextPage: !!response.data.page_info?.next_page_token,
    };
    
  } catch (error: any) {
    return {
      period,
      status: 'error',
      startDate: dateRange.startDate.toISOString(),
      endDate: dateRange.endDate.toISOString(),
      error: error.response?.data?.error || error.message,
      statusCode: error.response?.status,
    };
  }
}

// Função principal
async function main() {
  console.log('🚀 Iniciando teste de períodos de data na API Hotmart...\n');
  
  try {
    // Obter token
    console.log('🔑 Obtendo token de acesso...');
    const accessToken = await getAccessToken();
    console.log('✅ Token obtido com sucesso!\n');
    
    // Testar cada período
    console.log('📅 Testando períodos de data...\n');
    const results = [];
    
    for (const period of allPeriods) {
      process.stdout.write(`Testing ${period.padEnd(25)}... `);
      const result = await testPeriod(period, accessToken);
      
      if (result.status === 'success') {
        console.log(`✅ OK (${result.itemsFound} itens)`);
      } else if (result.status === 'error') {
        console.log(`❌ ERRO: ${result.error}`);
      } else {
        console.log(`⏭️  SKIPPED`);
      }
      
      results.push(result);
      
      // Pequeno delay para não sobrecarregar a API
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    
    // Relatório final
    console.log('\n' + '='.repeat(60));
    console.log('📊 RELATÓRIO FINAL\n');
    
    const successes = results.filter(r => r.status === 'success');
    const errors = results.filter(r => r.status === 'error');
    const skipped = results.filter(r => r.status === 'skipped');
    
    console.log(`✅ Sucessos: ${successes.length}`);
    console.log(`❌ Erros: ${errors.length}`);
    console.log(`⏭️  Ignorados: ${skipped.length}`);
    
    if (errors.length > 0) {
      console.log('\n❌ PERÍODOS COM ERRO:');
      errors.forEach(e => {
        console.log(`\n- ${e.period}:`);
        console.log(`  Erro: ${e.error}`);
        console.log(`  Status: ${e.statusCode}`);
        console.log(`  Datas: ${e.startDate} até ${e.endDate}`);
      });
    }
    
    // Mostrar alguns períodos com dados encontrados
    const withData = successes.filter(s => s.itemsFound > 0);
    if (withData.length > 0) {
      console.log('\n📈 PERÍODOS COM DADOS ENCONTRADOS:');
      withData.forEach(w => {
        console.log(`- ${w.period}: ${w.itemsFound} itens`);
      });
    }
    
  } catch (error) {
    console.error('\n❌ Erro fatal:', error);
    process.exit(1);
  }
}

// Executar
main().catch(console.error);