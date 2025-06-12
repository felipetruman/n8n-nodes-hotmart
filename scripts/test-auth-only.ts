#!/usr/bin/env ts-node

import axios from 'axios';

const CLIENT_ID = '763d8717-29ae-4c95-b6b6-c797367669c0';
const CLIENT_SECRET = '4d11b99e-eae4-4f17-ab9a-467c52d97a25';

async function testAuth() {
  try {
    console.log('Testando autenticação...\n');
    
    // Método 1: Basic Auth no header
    const authString = Buffer.from(`${CLIENT_ID}:${CLIENT_SECRET}`).toString('base64');
    console.log('Basic Auth:', `Basic ${authString}`);
    
    try {
      const response1 = await axios.post(
        'https://developers.hotmart.com/security/oauth/token',
        'grant_type=client_credentials',
        {
          headers: {
            'Authorization': `Basic ${authString}`,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        }
      );
      console.log('✅ Método 1 funcionou:', response1.data);
    } catch (error: any) {
      console.log('❌ Método 1 falhou:', error.response?.status, error.response?.data);
    }
    
    // Método 2: Credenciais no body
    try {
      const params = new URLSearchParams();
      params.append('grant_type', 'client_credentials');
      params.append('client_id', CLIENT_ID);
      params.append('client_secret', CLIENT_SECRET);
      
      const response2 = await axios.post(
        'https://developers.hotmart.com/security/oauth/token',
        params,
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        }
      );
      console.log('✅ Método 2 funcionou:', response2.data);
    } catch (error: any) {
      console.log('❌ Método 2 falhou:', error.response?.status, error.response?.data);
    }
    
    // Método 3: Auth no axios config
    try {
      const response3 = await axios.post(
        'https://developers.hotmart.com/security/oauth/token',
        'grant_type=client_credentials',
        {
          auth: {
            username: CLIENT_ID,
            password: CLIENT_SECRET,
          },
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        }
      );
      console.log('✅ Método 3 funcionou:', response3.data);
    } catch (error: any) {
      console.log('❌ Método 3 falhou:', error.response?.status, error.response?.data);
    }
    
  } catch (error) {
    console.error('Erro geral:', error);
  }
}

testAuth();