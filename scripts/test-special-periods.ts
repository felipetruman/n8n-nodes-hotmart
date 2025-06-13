#!/usr/bin/env ts-node

/**
 * Script para testar os períodos especiais de transações
 */

import axios from 'axios';
import { calculatePeriodDates } from '../nodes/Hotmart/v1/helpers/dateUtils';

// Configuração
const CLIENT_ID = '763d8717-29ae-4c95-b6b6-c797367669c0';
const CLIENT_SECRET = '4d11b99e-eae4-4f17-ab9a-467c52d97a25';
const HOTMART_API_URL = 'https://developers.hotmart.com';

// Períodos especiais para testar
const SPECIAL_PERIODS = [
  { name: 'chargedToday', expectedStatus: null },
  { name: 'successfulCharges7Days', expectedStatus: 'APPROVED' },
  { name: 'failedCharges7Days', expectedStatus: 'REFUSED,CANCELLED,EXPIRED' },
  { name: 'pendingPayments', expectedStatus: 'UNDER_ANALYSIS,WAITING_PAYMENT' },
  { name: 'chargebacks30Days', expectedStatus: 'CHARGEBACK' },
  { name: 'refunds30Days', expectedStatus: 'REFUNDED' },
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

// Testar período especial
async function testSpecialPeriod(accessToken: string, period: typeof SPECIAL_PERIODS[0]) {
  const dateRange = calculatePeriodDates(period.name);
  if (!dateRange) return { success: false, error: 'Invalid period' };
  
  try {
    const params: Record<string, any> = {
      transaction_date: dateRange.startDate.getTime(),
      end_transaction_date: dateRange.endDate.getTime(),
      max_results: 10,
    };
    
    // Adicionar filtro de status se esperado
    if (period.expectedStatus) {
      params.purchase_status = period.expectedStatus;
    }
    
    console.log(`  Parâmetros: ${JSON.stringify(params, null, 2)}`);
    
    const response = await axios({
      method: 'GET',
      url: `${HOTMART_API_URL}/payments/api/v1/subscriptions/transactions`,
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      params,
    });
    
    const items = response.data.items || [];
    
    // Verificar se os status retornados correspondem ao esperado
    let statusMatch = true;
    if (period.expectedStatus && items.length > 0) {
      const expectedStatuses = period.expectedStatus.split(',');
      statusMatch = items.every((item: any) => 
        expectedStatuses.includes(item.purchase?.status || item.status)
      );
    }
    
    return {
      success: true,
      itemsFound: items.length,
      statusMatch,
      sampleStatuses: items.slice(0, 3).map((item: any) => 
        item.purchase?.status || item.status || 'N/A'
      ),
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
  console.log('🚀 Testando períodos especiais de transações...\\n');
  
  try {
    // Obter token
    console.log('🔑 Obtendo token de acesso...');
    const accessToken = await getAccessToken();
    console.log('✅ Token obtido com sucesso!\\n');
    
    // Testar cada período especial
    console.log('📊 Iniciando testes...\\n');
    
    for (const period of SPECIAL_PERIODS) {
      console.log(`\\n📌 ${period.name}`);
      console.log('─'.repeat(50));
      
      const result = await testSpecialPeriod(accessToken, period);
      
      if (result.success) {
        console.log(`  ✅ Sucesso: ${result.itemsFound} transações encontradas`);
        if (period.expectedStatus) {
          console.log(`  📊 Status esperados: ${period.expectedStatus}`);
          console.log(`  📋 Status retornados: ${result.sampleStatuses?.join(', ')}`);
          console.log(`  ${result.statusMatch ? '✅' : '❌'} Status ${result.statusMatch ? 'correspondem' : 'NÃO correspondem'}`);
        }
      } else {
        console.log(`  ❌ Erro: ${result.error}`);
      }
      
      // Pequeno delay
      await new Promise(resolve => setTimeout(resolve, 500));
    }
    
    console.log('\\n' + '='.repeat(70));
    console.log('✅ Testes concluídos!');
    
  } catch (error) {
    console.error('\\n❌ Erro fatal:', error);
  }
}

// Executar
main().catch(console.error);