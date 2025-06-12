/**
 * 🎯 CENÁRIOS DE TESTE COMPLETOS
 * Todos os cenários possíveis para cada tipo de parâmetro
 */

export const TEST_SCENARIOS = {
  // Cenários de Status de Transação
  transactionStatus: [
    'APPROVED',
    'BLOCKED', 
    'CANCELLED',
    'CHARGEBACK',
    'COMPLETE',
    'EXPIRED',
    'NO_FUNDS',
    'OVERDUE',
    'PARTIALLY_REFUNDED',
    'PRE_ORDER',
    'PRINTED_BILLET',
    'PROCESSING_TRANSACTION',
    'PROTESTED',
    'REFUNDED',
    'STARTED',
    'UNDER_ANALISYS',
    'WAITING_PAYMENT'
  ],

  // Cenários de Tipo de Pagamento
  paymentTypes: [
    'BILLET',
    'CASH_PAYMENT',
    'CREDIT_CARD',
    'DIRECT_BANK_TRANSFER',
    'DIRECT_DEBIT',
    'FINANCED_BILLET',
    'FINANCED_INSTALLMENT',
    'GOOGLE_PAY',
    'HOTCARD',
    'HYBRID',
    'MANUAL_TRANSFER',
    'PAYPAL',
    'PAYPAL_INTERNACIONAL',
    'PICPAY',
    'PIX',
    'SAMSUNG_PAY',
    'WALLET'
  ],

  // Cenários de Comissão
  commissionAs: ['PRODUCER', 'COPRODUCER', 'AFFILIATE'],

  // Cenários de Período de Tempo
  dateRanges: [
    { name: 'Últimos 7 dias', days: 7 },
    { name: 'Últimos 30 dias', days: 30 },
    { name: 'Últimos 90 dias', days: 90 },
    { name: 'Último ano', days: 365 },
    { name: 'Data futura', days: -30 }, // 30 dias no futuro
    { name: 'Data muito antiga', days: 3650 } // 10 anos atrás
  ],

  // Cenários de Paginação
  pagination: [
    { maxResults: 1, expectedPages: 'many' },
    { maxResults: 10, expectedPages: 'several' },
    { maxResults: 50, expectedPages: 'few' },
    { maxResults: 100, expectedPages: 'minimal' }
  ],

  // Cenários de Busca
  searchTerms: [
    'teste',
    'TESTE',
    'tEsTe',
    'test@example.com',
    'João Silva',
    'Maria José',
    '123456',
    'HP12345678901234',
    '', // vazio
    ' ', // espaço
    'テスト', // japonês
    '测试', // chinês
    '🔥💰', // emojis
    '<script>alert("xss")</script>', // XSS attempt
    'OR 1=1--', // SQL injection attempt
    'a'.repeat(1000), // string muito longa
  ],

  // Cenários de Valores Numéricos
  numericValues: [
    0,
    1,
    -1,
    0.01,
    0.99,
    100,
    1000,
    10000,
    999999,
    9999999, // máximo para product_id (7 dígitos)
    99999999, // acima do máximo
    Number.MAX_SAFE_INTEGER,
    Number.MIN_SAFE_INTEGER,
    NaN,
    Infinity,
    -Infinity
  ],

  // Cenários de Status de Assinatura
  subscriptionStatus: [
    'ACTIVE',
    'INACTIVE', 
    'DELAYED',
    'CANCELLED_BY_CUSTOMER',
    'CANCELLED_BY_SELLER',
    'CANCELLED_BY_ADMIN',
    'OVERDUE'
  ],

  // Cenários de Formato de Produto
  productFormats: [
    'EBOOK',
    'VIDEO_COURSE',
    'AUDIO',
    'PDF',
    'MEMBERSHIP',
    'PHYSICAL',
    'TICKET',
    'SERVICE'
  ],

  // Cenários de Erro Esperados
  errorScenarios: [
    {
      name: 'Token inválido',
      headers: { 'Authorization': 'Bearer invalid_token' },
      expectedStatus: 401,
      expectedError: 'unauthorized_client'
    },
    {
      name: 'Sem autorização',
      headers: {},
      expectedStatus: 401,
      expectedError: 'missing_authorization'
    },
    {
      name: 'Método não permitido',
      method: 'DELETE', // em endpoint GET
      expectedStatus: 405,
      expectedError: 'method_not_allowed'
    },
    {
      name: 'Recurso não encontrado',
      resourceId: 'INVALID_ID_12345',
      expectedStatus: 404,
      expectedError: 'not_found'
    },
    {
      name: 'Requisição mal formada',
      body: '{"invalid json',
      expectedStatus: 400,
      expectedError: 'bad_request'
    }
  ],

  // Cenários de Edge Cases
  edgeCases: {
    strings: [
      '', // vazio
      ' ', // só espaço
      '\n\t\r', // caracteres de controle
      'null',
      'undefined',
      'true',
      'false',
      '0',
      '[]',
      '{}',
      'a'.repeat(255), // limite comum
      'a'.repeat(256), // acima do limite
      'a'.repeat(1000), // muito longo
      'João & Maria', // caracteres especiais
      'user@example.com',
      '+55 11 98765-4321',
      '12.345.678/0001-90', // CNPJ
      '123.456.789-00', // CPF
    ],
    
    dates: [
      new Date().toISOString(), // agora
      new Date(0).toISOString(), // Unix epoch
      new Date('1900-01-01').toISOString(), // muito antiga
      new Date('2100-01-01').toISOString(), // futura
      new Date('2024-02-29').toISOString(), // ano bissexto
      '2024-13-01', // mês inválido
      '2024-01-32', // dia inválido
      'not-a-date',
      '',
      null,
      0,
      Date.now()
    ],

    arrays: [
      [],
      [null],
      [undefined],
      [''],
      ['a'],
      Array(100).fill('test'), // array grande
      [1, 'dois', true, null, {}, []] // tipos mistos
    ]
  }
};

/**
 * Gerar todas as combinações possíveis de parâmetros
 */
export function generateAllCombinations(params: Record<string, any[]>): any[] {
  const keys = Object.keys(params);
  if (keys.length === 0) return [{}];
  
  const [firstKey, ...restKeys] = keys;
  const firstValues = params[firstKey];
  const restCombinations = generateAllCombinations(
    Object.fromEntries(restKeys.map(k => [k, params[k]]))
  );
  
  const combinations: any[] = [];
  for (const value of firstValues) {
    for (const combo of restCombinations) {
      combinations.push({ [firstKey]: value, ...combo });
    }
  }
  
  return combinations;
}

/**
 * Validar estrutura de resposta
 */
export function validateResponseStructure(
  response: any,
  expectedStructure: Record<string, string>
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  
  function validate(obj: any, structure: any, path = ''): void {
    for (const [key, type] of Object.entries(structure)) {
      const fullPath = path ? `${path}.${key}` : key;
      
      if (!(key in obj)) {
        errors.push(`Missing required field: ${fullPath}`);
        continue;
      }
      
      const actualType = Array.isArray(obj[key]) ? 'array' : typeof obj[key];
      if (actualType !== type && obj[key] !== null) {
        errors.push(`Invalid type for ${fullPath}: expected ${type}, got ${actualType}`);
      }
      
      // Recursão para objetos aninhados
      if (type === 'object' && obj[key] && typeof structure[key] === 'object') {
        validate(obj[key], structure[key], fullPath);
      }
    }
  }
  
  validate(response, expectedStructure);
  
  return {
    valid: errors.length === 0,
    errors
  };
}