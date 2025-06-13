#!/usr/bin/env ts-node

import axios from 'axios';

const CLIENT_ID = '763d8717-29ae-4c95-b6b6-c797367669c0';
const CLIENT_SECRET = '4d11b99e-eae4-4f17-ab9a-467c52d97a25';
const HOTMART_API_URL = 'https://developers.hotmart.com';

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

async function main() {
  const accessToken = await getAccessToken();
  console.log('✅ Token obtido\\n');
  
  const endDate = new Date();
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - 30);
  
  // Testar todos os possíveis status pendentes
  const pendingStatuses = [
    'UNDER_ANALYSIS',
    'WAITING_PAYMENT', 
    'DELAYED',
    'PENDING',
    'PROCESSING',
    'WAITING'
  ];
  
  console.log('🧪 TESTANDO TODOS OS POSSÍVEIS STATUS PENDENTES:\\n');
  
  for (const status of pendingStatuses) {
    console.log(`\\n📌 Testando purchase_status = ${status}:`);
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
          max_results: 2,
          purchase_status: status
        },
      });
      
      const count = response.data.items?.length || 0;
      console.log(`  ✅ FUNCIONOU! ${count} transações encontradas`);
      
    } catch (error: any) {
      console.log(`  ❌ ERRO: ${error.response?.data?.error || error.message}`);
    }
    
    await new Promise(resolve => setTimeout(resolve, 300));
  }
  
  // Listar TODOS os status encontrados nas transações
  console.log('\\n\\n📋 LISTANDO TODOS OS STATUS ÚNICOS ENCONTRADOS:\\n');
  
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
        max_results: 100
      },
    });
    
    const items = response.data.items || [];
    const uniqueStatuses = new Set<string>();
    
    items.forEach((item: any) => {
      if (item.purchase?.status) {
        uniqueStatuses.add(item.purchase.status);
      }
    });
    
    console.log('Status únicos encontrados:');
    Array.from(uniqueStatuses).sort().forEach(status => {
      console.log(`  - ${status}`);
    });
    
  } catch (error: any) {
    console.error('❌ ERRO:', error.response?.data || error.message);
  }
}

main().catch(console.error);