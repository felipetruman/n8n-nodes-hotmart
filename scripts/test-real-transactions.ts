#!/usr/bin/env ts-node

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

async function testRealTransactions() {
  const accessToken = await getAccessToken();
  console.log('✅ Token obtido\\n');
  
  const endDate = new Date();
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - 30);
  
  console.log('🔍 Buscando TRANSAÇÕES (com datas) dos últimos 30 dias:\\n');
  
  try {
    const response = await axios({
      method: 'GET',
      url: `${HOTMART_API_URL}/payments/api/v1/subscriptions/transactions`,
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      params: {
        transaction_date: startDate.getTime(),
        end_transaction_date: endDate.getTime(),
        max_results: 5
      },
    });
    
    const items = response.data.items || [];
    console.log(`✅ ${items.length} TRANSAÇÕES encontradas\\n`);
    
    if (items.length > 0) {
      console.log('📋 Primeira transação COMPLETA:');
      console.log(JSON.stringify(items[0], null, 2));
      
      console.log('\\n🔍 Status de TODAS as transações:');
      items.forEach((item: any, i: number) => {
        console.log(`\\nTransação ${i + 1}:`);
        console.log(`  - transaction: ${item.transaction || 'N/A'}`);
        console.log(`  - purchase.status: ${item.purchase?.status || 'N/A'}`);
        console.log(`  - recurrency.status: ${item.recurrency?.status || 'N/A'}`);
        console.log(`  - payment_type: ${item.purchase?.payment?.type || 'N/A'}`);
      });
    }
    
  } catch (error: any) {
    console.error('❌ ERRO:', error.response?.data || error.message);
  }
  
  // Agora testar filtros específicos
  console.log('\\n\\n🧪 TESTANDO FILTROS DE STATUS COM TRANSAÇÕES:\\n');
  
  const tests = [
    { desc: 'Transações APROVADAS', params: { purchase_status: 'APPROVED' } },
    { desc: 'Transações RECUSADAS', params: { purchase_status: 'REFUSED' } },
    { desc: 'Transações CANCELADAS', params: { purchase_status: 'CANCELLED' } },
    { desc: 'Transações CHARGEBACK', params: { purchase_status: 'CHARGEBACK' } },
    { desc: 'Transações REEMBOLSADAS', params: { purchase_status: 'REFUNDED' } },
    { desc: 'Recorrências PAGAS', params: { recurrency_status: 'PAID' } },
    { desc: 'Recorrências NÃO PAGAS', params: { recurrency_status: 'NOT_PAID' } },
  ];
  
  for (const test of tests) {
    console.log(`\\n📌 ${test.desc}:`);
    try {
      const response = await axios({
        method: 'GET',
        url: `${HOTMART_API_URL}/payments/api/v1/subscriptions/transactions`,
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        params: {
          transaction_date: startDate.getTime(),
          end_transaction_date: endDate.getTime(),
          max_results: 3,
          ...test.params
        },
      });
      
      const count = response.data.items?.length || 0;
      console.log(`  ✅ FUNCIONOU! ${count} transações encontradas`);
      
      if (count > 0) {
        console.log(`     Exemplo: ${response.data.items[0].transaction} - ${response.data.items[0].purchase?.status || response.data.items[0].recurrency?.status}`);
      }
      
    } catch (error: any) {
      console.log(`  ❌ ERRO: ${error.response?.data?.error || error.message}`);
    }
    
    await new Promise(resolve => setTimeout(resolve, 300));
  }
}

testRealTransactions().catch(console.error);