#!/usr/bin/env ts-node

/**
 * Teste específico para "Cobranças com Falha (7 dias)"
 */

import axios from 'axios';

// Configuração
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

async function main() {
  console.log('🔍 Testando "Cobranças com Falha (7 dias)"\\n');
  
  try {
    const accessToken = await getAccessToken();
    console.log('✅ Token obtido\\n');
    
    // Calcular datas (7 dias atrás até hoje)
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 7);
    
    // Parâmetros que o n8n enviaria
    const params = {
      transaction_date: startDate.getTime(),
      end_transaction_date: endDate.getTime(),
      purchase_status: 'REFUSED',  // Como implementado no código
      max_results: 10
    };
    
    console.log('📊 Parâmetros enviados:');
    console.log(JSON.stringify(params, null, 2));
    console.log('\\n📅 Período: ' + startDate.toLocaleDateString() + ' até ' + endDate.toLocaleDateString());
    console.log('🔍 Status filtrado: REFUSED\\n');
    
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
    console.log(`✅ SUCESSO! ${items.length} transações recusadas encontradas\\n`);
    
    // Mostrar alguns exemplos
    if (items.length > 0) {
      console.log('📋 Exemplos de transações recusadas:');
      items.slice(0, 3).forEach((item: any, index: number) => {
        console.log(`\\n${index + 1}. Transação: ${item.transaction || 'N/A'}`);
        console.log(`   Status: ${item.purchase?.status || item.status}`);
        console.log(`   Valor: R$ ${item.purchase?.price?.value || item.value || 'N/A'}`);
        console.log(`   Data: ${new Date(item.purchase_date || item.payment_date).toLocaleDateString()}`);
      });
    }
    
    // Testar também com múltiplos status (que deu erro antes)
    console.log('\\n\\n🔍 Testando com múltiplos status (REFUSED,CANCELLED,EXPIRED):');
    
    try {
      await axios({
        method: 'GET',
        url: `${HOTMART_API_URL}/payments/api/v1/subscriptions/transactions`,
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        params: {
          ...params,
          purchase_status: 'REFUSED,CANCELLED,EXPIRED'
        },
      });
      console.log('✅ Múltiplos status funcionaram!');
    } catch (error: any) {
      console.log('❌ Erro com múltiplos status:', error.response?.data?.error || error.message);
      console.log('   (Por isso usamos apenas REFUSED no código)');
    }
    
  } catch (error: any) {
    console.error('❌ ERRO:', error.response?.data || error.message);
  }
}

main();