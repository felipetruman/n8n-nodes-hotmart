/**
 * 🔧 CONFIGURAÇÃO SANDBOX HOTMART
 * Credenciais e configurações para testes no ambiente sandbox
 */

export const SANDBOX_CONFIG = {
  credentials: {
    clientId: 'cfb4781d-db44-42c7-a576-0dd864416598',
    clientSecret: '2a261369-7c02-4096-8298-0b928f6eb38e',
    basicAuth: 'Y2ZiNDc4MWQtZGI0NC00MmM3LWE1NzYtMGRkODY0NDE2NTk4OjJhMjYxMzY5LTdjMDItNDA5Ni04Mjk4LTBiOTI4ZjZlYjM4ZQ=='
  },
  urls: {
    base: 'https://sandbox.hotmart.com',
    auth: 'https://sandbox.hotmart.com/oauth/token',
    api: {
      club: 'https://sandbox.hotmart.com/club/api/v1',
      payments: 'https://sandbox.hotmart.com/payments/api/v1'
    }
  },
  limits: {
    maxResults: 100,
    rateLimit: 1000, // requests per minute
    timeout: 30000, // 30 seconds
    retries: 3
  },
  testData: {
    // IDs fictícios do sandbox
    productId: 2125812,
    userId: '839F1A4F-43DC-F60F-13FE-6C8BD23F6781',
    subscriptionId: 'SUB123456',
    transactionId: 'HP12455690122399',
    couponCode: 'TESTE2024',
    eventCode: 'EVT123'
  }
};

// Token cache para evitar múltiplas autenticações
let cachedToken: { token: string; expiresAt: number } | null = null;

/**
 * Obter token OAuth2 com cache
 */
export async function getSandboxToken(): Promise<string> {
  // Verificar cache
  if (cachedToken && cachedToken.expiresAt > Date.now()) {
    return cachedToken.token;
  }

  // Obter novo token
  const response = await fetch(SANDBOX_CONFIG.urls.auth, {
    method: 'POST',
    headers: {
      'Authorization': `Basic ${SANDBOX_CONFIG.credentials.basicAuth}`,
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: 'grant_type=client_credentials'
  });

  if (!response.ok) {
    throw new Error(`Failed to get token: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();
  
  // Cachear token (expira em 1 hora menos 5 minutos de margem)
  cachedToken = {
    token: data.access_token,
    expiresAt: Date.now() + (55 * 60 * 1000)
  };

  return data.access_token;
}

/**
 * Headers padrão para requisições
 */
export async function getDefaultHeaders(): Promise<Record<string, string>> {
  const token = await getSandboxToken();
  
  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'User-Agent': 'n8n-hotmart-tests/1.0'
  };
}

/**
 * Fazer requisição autenticada ao sandbox
 */
export async function sandboxRequest(
  method: string,
  endpoint: string,
  body?: any,
  queryParams?: Record<string, any>
): Promise<any> {
  const headers = await getDefaultHeaders();
  const url = new URL(endpoint, SANDBOX_CONFIG.urls.base);
  
  // Adicionar query params
  if (queryParams) {
    Object.entries(queryParams).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        url.searchParams.append(key, String(value));
      }
    });
  }

  const options: RequestInit = {
    method,
    headers,
    ...(body && { body: JSON.stringify(body) })
  };

  const response = await fetch(url.toString(), options);
  const responseText = await response.text();

  let responseData;
  try {
    responseData = JSON.parse(responseText);
  } catch {
    responseData = responseText;
  }

  if (!response.ok) {
    throw new Error(`Sandbox request failed: ${response.status} - ${JSON.stringify(responseData)}`);
  }

  return responseData;
}