#!/usr/bin/env ts-node

/**
 * Teste REAL dos parâmetros de transações
 */

import axios from 'axios';

const CLIENT_ID = '763d8717-29ae-4c95-b6b6-c797367669c0';
const CLIENT_SECRET = '4d11b99e-eae4-4f17-ab9a-467c52d97a25';
const HOTMART_API_URL = 'https://developers.hotmart.com';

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

async function testTransactions() {
  const accessToken = await getAccessToken();
  console.log('✅ Token obtido\\n');
  
  // Primeiro, buscar SEM filtros para ver a estrutura
  console.log('1️⃣ Buscando transações SEM filtros para ver estrutura:\\n');
  
  try {
    const response = await axios({
      method: 'GET',
      url: `${HOTMART_API_URL}/payments/api/v1/subscriptions/transactions`,
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      params: {
        max_results: 5
      },
    });
    
    const items = response.data.items || [];
    console.log(`✅ ${items.length} transações encontradas\\n`);
    
    if (items.length > 0) {
      console.log('📋 Estrutura de uma transação:');
      const first = items[0];
      console.log(JSON.stringify(first, null, 2).substring(0, 1000) + '...\\n');
      
      // Verificar campos de status
      console.log('🔍 Analisando campos de status encontrados:');
      items.forEach((item: any, i: number) => {
        console.log(`\\nTransação ${i + 1}:`);
        console.log(`  - transaction: ${item.transaction}`);
        console.log(`  - status: ${item.status || 'N/A'}`);
        console.log(`  - purchase.status: ${item.purchase?.status || 'N/A'}`);
        console.log(`  - recurrency_status: ${item.recurrency_status || 'N/A'}`);
        console.log(`  - payment_type: ${item.purchase?.payment_type || item.payment_type || 'N/A'}`);
      });
    }
    
  } catch (error: any) {
    console.error('❌ ERRO:', error.response?.data || error.message);
  }
  
  // Testar diferentes parâmetros
  console.log('\\n\\n2️⃣ Testando diferentes parâmetros de status:\\n');
  
  const statusTests = [
    { param: 'status', value: 'APPROVED' },
    { param: 'purchase_status', value: 'APPROVED' },
    { param: 'subscription_status', value: 'ACTIVE' },
    { param: 'recurrency_status', value: 'PAID' },
  ];
  
  for (const test of statusTests) {
    console.log(`\\n🔍 Testando ${test.param} = ${test.value}:`);
    try {
      const response = await axios({
        method: 'GET',
        url: `${HOTMART_API_URL}/payments/api/v1/subscriptions/transactions`,
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        params: {
          max_results: 2,
          [test.param]: test.value
        },
      });
      
      console.log(`  ✅ FUNCIONOU! ${response.data.items?.length || 0} resultados`);
    } catch (error: any) {
      console.log(`  ❌ ERRO: ${error.response?.data?.error || error.message}`);
    }
  }
}

testTransactions().catch(console.error);