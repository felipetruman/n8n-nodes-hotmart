#!/usr/bin/env ts-node

import * as fs from 'fs';
import * as path from 'path';

interface TestCase {
  name: string;
  params: Record<string, any>;
  expectedError?: number;
  description: string;
}

interface EndpointTest {
  resource: string;
  operation: string;
  testCases: TestCase[];
}

// Todos os filtros de data disponíveis
const DATE_FILTERS = [
  'today',
  'yesterday',
  'lastNDays',
  'last7Days',
  'last30Days',
  'last60Days',
  'last90Days',
  'last12Months',
  'monthToDate',
  'yearToDate',
  'custom',
  'allTime'
];

// Gerar casos de teste para cada endpoint
const ENDPOINTS: EndpointTest[] = [
  // VENDAS
  {
    resource: 'sales',
    operation: 'getHistoricoVendas',
    testCases: [
      // Casos de sucesso com todos os filtros
      ...DATE_FILTERS.map(filter => ({
        name: `Histórico de vendas com filtro ${filter}`,
        params: {
          dateFilter: filter,
          ...(filter === 'lastNDays' ? { lastNDays: 15 } : {}),
          ...(filter === 'custom' ? { startDate: '2024-01-01', endDate: '2024-12-31' } : {}),
          returnAll: true
        },
        description: `Testa getHistoricoVendas com filtro de data ${filter}`
      })),
      // Casos com paginação
      {
        name: 'Histórico com limite de 10 itens',
        params: { dateFilter: 'last30Days', returnAll: false, limit: 10 },
        description: 'Testa paginação limitada'
      },
      // Casos de erro
      {
        name: 'Erro 400 - parâmetros inválidos',
        params: { dateFilter: 'invalido' },
        expectedError: 400,
        description: 'Testa erro de validação'
      },
      {
        name: 'Erro 401 - não autenticado',
        params: { dateFilter: 'today' },
        expectedError: 401,
        description: 'Testa erro de autenticação'
      }
    ]
  },
  {
    resource: 'sales',
    operation: 'getComissoesVendas',
    testCases: [
      ...DATE_FILTERS.map(filter => ({
        name: `Comissões com filtro ${filter}`,
        params: {
          dateFilter: filter,
          ...(filter === 'lastNDays' ? { lastNDays: 20 } : {}),
          ...(filter === 'custom' ? { startDate: '2024-01-01', endDate: '2024-12-31' } : {}),
          productId: 'all',
          commissionAs: 'affiliate',
          returnAll: true
        },
        description: `Testa getComissoesVendas com filtro ${filter}`
      })),
      // Testes com diferentes tipos de comissão
      {
        name: 'Comissões como produtor',
        params: { dateFilter: 'last30Days', commissionAs: 'producer', returnAll: true },
        description: 'Testa comissões como produtor'
      },
      {
        name: 'Comissões como coprodutor',
        params: { dateFilter: 'last30Days', commissionAs: 'coproducer', returnAll: true },
        description: 'Testa comissões como coprodutor'
      }
    ]
  },
  {
    resource: 'sales',
    operation: 'getResumoVendas',
    testCases: [
      ...DATE_FILTERS.map(filter => ({
        name: `Resumo de vendas com filtro ${filter}`,
        params: {
          dateFilter: filter,
          ...(filter === 'lastNDays' ? { lastNDays: 45 } : {}),
          ...(filter === 'custom' ? { startDate: '2024-01-01', endDate: '2024-12-31' } : {}),
          returnAll: true
        },
        description: `Testa getResumoVendas com filtro ${filter}`
      }))
    ]
  },
  {
    resource: 'sales',
    operation: 'getParticipantesVendas',
    testCases: [
      ...DATE_FILTERS.map(filter => ({
        name: `Participantes com filtro ${filter}`,
        params: {
          dateFilter: filter,
          ...(filter === 'lastNDays' ? { lastNDays: 30 } : {}),
          ...(filter === 'custom' ? { startDate: '2024-01-01', endDate: '2024-12-31' } : {}),
          productId: 'all',
          returnAll: true
        },
        description: `Testa getParticipantesVendas com filtro ${filter}`
      }))
    ]
  },
  {
    resource: 'sales',
    operation: 'getDetalhamentoPrecos',
    testCases: [
      ...DATE_FILTERS.map(filter => ({
        name: `Detalhamento de preços com filtro ${filter}`,
        params: {
          dateFilter: filter,
          ...(filter === 'lastNDays' ? { lastNDays: 60 } : {}),
          ...(filter === 'custom' ? { startDate: '2024-01-01', endDate: '2024-12-31' } : {}),
          productId: 'all',
          returnAll: true
        },
        description: `Testa getDetalhamentoPrecos com filtro ${filter}`
      }))
    ]
  },
  {
    resource: 'sales',
    operation: 'solicitarReembolso',
    testCases: [
      {
        name: 'Solicitar reembolso com razão válida',
        params: {
          transaction: 'HP12345678901234567',
          reason: 'requested_by_buyer'
        },
        description: 'Testa solicitação de reembolso bem-sucedida'
      },
      {
        name: 'Erro 400 - transação inválida',
        params: {
          transaction: 'INVALIDO',
          reason: 'requested_by_buyer'
        },
        expectedError: 400,
        description: 'Testa erro com transação inválida'
      }
    ]
  },

  // ASSINATURAS
  {
    resource: 'subscription',
    operation: 'getAll',
    testCases: [
      ...DATE_FILTERS.map(filter => ({
        name: `Assinaturas com filtro ${filter}`,
        params: {
          dateFilter: filter,
          ...(filter === 'lastNDays' ? { lastNDays: 90 } : {}),
          ...(filter === 'custom' ? { startDate: '2024-01-01', endDate: '2024-12-31' } : {}),
          productId: 'all',
          planId: 'all',
          status: 'all',
          returnAll: true
        },
        description: `Testa getAll de assinaturas com filtro ${filter}`
      })),
      // Testes com status específicos
      {
        name: 'Assinaturas ativas',
        params: { dateFilter: 'allTime', status: 'active', returnAll: true },
        description: 'Testa filtro por status ativo'
      },
      {
        name: 'Assinaturas canceladas',
        params: { dateFilter: 'allTime', status: 'cancelled', returnAll: true },
        description: 'Testa filtro por status cancelado'
      }
    ]
  },
  {
    resource: 'subscription',
    operation: 'getSummary',
    testCases: [
      ...DATE_FILTERS.map(filter => ({
        name: `Resumo de assinaturas com filtro ${filter}`,
        params: {
          dateFilter: filter,
          ...(filter === 'lastNDays' ? { lastNDays: 180 } : {}),
          ...(filter === 'custom' ? { startDate: '2024-01-01', endDate: '2024-12-31' } : {}),
          returnAll: true
        },
        description: `Testa getSummary com filtro ${filter}`
      }))
    ]
  },
  {
    resource: 'subscription',
    operation: 'getTransactions',
    testCases: [
      {
        name: 'Transações de assinatura',
        params: {
          subscriptionId: 'sub_12345',
          returnAll: true
        },
        description: 'Testa obtenção de transações de uma assinatura'
      },
      {
        name: 'Erro 404 - assinatura não encontrada',
        params: {
          subscriptionId: 'sub_inexistente',
          returnAll: true
        },
        expectedError: 404,
        description: 'Testa erro quando assinatura não existe'
      }
    ]
  },
  {
    resource: 'subscription',
    operation: 'getPurchases',
    testCases: [
      {
        name: 'Compras de assinatura',
        params: {
          subscriptionId: 'sub_12345',
          returnAll: true
        },
        description: 'Testa obtenção de compras de uma assinatura'
      }
    ]
  },
  {
    resource: 'subscription',
    operation: 'cancel',
    testCases: [
      {
        name: 'Cancelar assinatura imediatamente',
        params: {
          subscriptionId: 'sub_12345',
          sendEmail: true,
          cancelImmediately: true
        },
        description: 'Testa cancelamento imediato'
      },
      {
        name: 'Cancelar assinatura no fim do período',
        params: {
          subscriptionId: 'sub_12345',
          sendEmail: false,
          cancelImmediately: false
        },
        description: 'Testa cancelamento no fim do período'
      }
    ]
  },
  {
    resource: 'subscription',
    operation: 'cancelList',
    testCases: [
      {
        name: 'Lista de cancelamentos',
        params: {
          status: 'all',
          returnAll: true
        },
        description: 'Testa obtenção de lista de cancelamentos'
      }
    ]
  },
  {
    resource: 'subscription',
    operation: 'changeBillingDate',
    testCases: [
      {
        name: 'Alterar data de cobrança',
        params: {
          subscriptionId: 'sub_12345',
          newBillingDay: 15
        },
        description: 'Testa alteração de data de cobrança'
      },
      {
        name: 'Erro 400 - dia inválido',
        params: {
          subscriptionId: 'sub_12345',
          newBillingDay: 32
        },
        expectedError: 400,
        description: 'Testa erro com dia inválido'
      }
    ]
  },
  {
    resource: 'subscription',
    operation: 'reactivate',
    testCases: [
      {
        name: 'Reativar assinatura',
        params: {
          subscriptionId: 'sub_12345',
          chargeImmediately: true
        },
        description: 'Testa reativação de assinatura'
      }
    ]
  },
  {
    resource: 'subscription',
    operation: 'reactivateList',
    testCases: [
      {
        name: 'Lista de reativações',
        params: {
          status: 'all',
          returnAll: true
        },
        description: 'Testa obtenção de lista de reativações'
      }
    ]
  },

  // PRODUTOS
  {
    resource: 'product',
    operation: 'getAll',
    testCases: [
      {
        name: 'Listar todos os produtos',
        params: {
          returnAll: true
        },
        description: 'Testa listagem de todos os produtos'
      },
      {
        name: 'Listar produtos com limite',
        params: {
          returnAll: false,
          limit: 5
        },
        description: 'Testa listagem limitada de produtos'
      }
    ]
  },

  // CUPONS
  {
    resource: 'coupon',
    operation: 'create',
    testCases: [
      {
        name: 'Criar cupom de desconto percentual',
        params: {
          code: 'TESTE10',
          productId: 'prod_12345',
          discountType: 'percentage',
          discountValue: 10,
          expirationDate: '2025-12-31',
          maxUses: 100
        },
        description: 'Testa criação de cupom percentual'
      },
      {
        name: 'Criar cupom de desconto fixo',
        params: {
          code: 'TESTE50REAIS',
          productId: 'prod_12345',
          discountType: 'fixed',
          discountValue: 50,
          expirationDate: '2025-12-31',
          maxUses: 50
        },
        description: 'Testa criação de cupom fixo'
      }
    ]
  },
  {
    resource: 'coupon',
    operation: 'get',
    testCases: [
      {
        name: 'Buscar cupom existente',
        params: {
          couponCode: 'TESTE10'
        },
        description: 'Testa busca de cupom'
      },
      {
        name: 'Erro 404 - cupom não encontrado',
        params: {
          couponCode: 'NAEXISTE'
        },
        expectedError: 404,
        description: 'Testa erro quando cupom não existe'
      }
    ]
  },
  {
    resource: 'coupon',
    operation: 'delete',
    testCases: [
      {
        name: 'Deletar cupom',
        params: {
          couponCode: 'TESTE10'
        },
        description: 'Testa deleção de cupom'
      }
    ]
  },

  // CLUB
  {
    resource: 'club',
    operation: 'getAll',
    testCases: [
      {
        name: 'Listar alunos da área de membros',
        params: {
          clubId: 'club_12345',
          returnAll: true
        },
        description: 'Testa listagem de alunos'
      },
      {
        name: 'Buscar aluno por email',
        params: {
          clubId: 'club_12345',
          searchBy: 'email',
          searchValue: 'aluno@example.com'
        },
        description: 'Testa busca por email'
      }
    ]
  },
  {
    resource: 'club',
    operation: 'getModules',
    testCases: [
      {
        name: 'Listar módulos do clube',
        params: {
          clubId: 'club_12345'
        },
        description: 'Testa listagem de módulos'
      }
    ]
  },
  {
    resource: 'club',
    operation: 'getPages',
    testCases: [
      {
        name: 'Listar páginas do módulo',
        params: {
          clubId: 'club_12345',
          moduleId: 'mod_12345'
        },
        description: 'Testa listagem de páginas'
      }
    ]
  },
  {
    resource: 'club',
    operation: 'getProgress',
    testCases: [
      {
        name: 'Progresso do aluno',
        params: {
          clubId: 'club_12345',
          studentId: 'student_12345'
        },
        description: 'Testa obtenção de progresso'
      }
    ]
  },

  // TICKETS
  {
    resource: 'tickets',
    operation: 'getAll',
    testCases: [
      {
        name: 'Listar participantes do evento',
        params: {
          eventId: 'event_12345',
          returnAll: true
        },
        description: 'Testa listagem de participantes'
      }
    ]
  },
  {
    resource: 'tickets',
    operation: 'getInfo',
    testCases: [
      {
        name: 'Informações do participante',
        params: {
          eventId: 'event_12345',
          ticketUserId: 'user_12345'
        },
        description: 'Testa obtenção de informações do participante'
      }
    ]
  },

  // NEGOTIATE
  {
    resource: 'negotiate',
    operation: 'generateNegotiation',
    testCases: [
      {
        name: 'Gerar negociação com parcelas',
        params: {
          productOfferId: 'offer_12345',
          buyerEmail: 'comprador@example.com',
          buyerName: 'João Silva',
          installments: 3,
          sendEmail: true
        },
        description: 'Testa geração de negociação'
      }
    ]
  },

  // CUSTOM API CALL
  {
    resource: 'customApiCall',
    operation: 'customApiCall',
    testCases: [
      {
        name: 'Chamada GET customizada',
        params: {
          method: 'GET',
          endpoint: '/sales/history',
          qs: { start_date: '2024-01-01', end_date: '2024-12-31' }
        },
        description: 'Testa chamada GET customizada'
      },
      {
        name: 'Chamada POST customizada',
        params: {
          method: 'POST',
          endpoint: '/coupons',
          body: { code: 'CUSTOM', discount: 10 }
        },
        description: 'Testa chamada POST customizada'
      }
    ]
  }
];

// Gerar arquivo de teste para cada endpoint
function generateTestFile(endpoint: EndpointTest): string {
  const template = `import { IExecuteFunctions } from 'n8n-workflow';
import { execute } from '../../../../../nodes/Hotmart/v1/actions/${endpoint.resource}/${endpoint.operation}.operation';
import { createMockExecuteFunctions } from '../../../../helpers/testHelpers';
import { mockRequest } from '../../../../helpers/mocks';

describe('${endpoint.resource}/${endpoint.operation} - Complete Test Suite', () => {
  let mockContext: IExecuteFunctions;

  beforeEach(() => {
    mockContext = createMockExecuteFunctions();
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

${endpoint.testCases.map(testCase => `
  it('${testCase.name}', async () => {
    // Arrange
    const parameters = ${JSON.stringify(testCase.params, null, 4)};
    
    mockContext.getNodeParameter = jest.fn().mockImplementation((param: string, index: number, defaultValue?: any) => {
      return parameters[param] ?? defaultValue;
    });

    ${testCase.expectedError ? `
    // Mock para simular erro
    mockRequest.mockRejectedValueOnce({
      response: {
        status: ${testCase.expectedError},
        data: { error: 'Simulated error' }
      }
    });
    ` : `
    // Mock para simular sucesso
    mockRequest.mockResolvedValueOnce({
      data: {
        items: [],
        page_info: { total_results: 0 }
      }
    });
    `}

    // Act & Assert
    ${testCase.expectedError ? `
    await expect(execute.call(mockContext, 0)).rejects.toThrow();
    ` : `
    const result = await execute.call(mockContext, 0);
    expect(result).toBeDefined();
    expect(Array.isArray(result)).toBe(true);
    `}
    
    // Verify
    expect(mockRequest).toHaveBeenCalled();
  });
`).join('')}

  // Testes de valores inválidos
  it('deve tratar valores null/undefined', async () => {
    mockContext.getNodeParameter = jest.fn().mockReturnValue(null);
    
    await expect(execute.call(mockContext, 0)).rejects.toThrow();
  });

  // Testes de valores vazios
  it('deve tratar strings vazias', async () => {
    const parameters = ${JSON.stringify(endpoint.testCases[0]?.params || {}, null, 4)};
    
    // Substituir valores por strings vazias
    Object.keys(parameters).forEach(key => {
      if (typeof parameters[key] === 'string') {
        parameters[key] = '';
      }
    });
    
    mockContext.getNodeParameter = jest.fn().mockImplementation((param: string, index: number, defaultValue?: any) => {
      return parameters[param] ?? defaultValue;
    });
    
    mockRequest.mockRejectedValueOnce({
      response: {
        status: 400,
        data: { error: 'Invalid parameters' }
      }
    });
    
    await expect(execute.call(mockContext, 0)).rejects.toThrow();
  });

  // Teste de timeout
  it('deve tratar timeout de requisição', async () => {
    const parameters = ${JSON.stringify(endpoint.testCases[0]?.params || {}, null, 4)};
    
    mockContext.getNodeParameter = jest.fn().mockImplementation((param: string, index: number, defaultValue?: any) => {
      return parameters[param] ?? defaultValue;
    });
    
    mockRequest.mockRejectedValueOnce(new Error('Request timeout'));
    
    await expect(execute.call(mockContext, 0)).rejects.toThrow('Request timeout');
  });

  // Teste de erro 500
  it('deve tratar erro interno do servidor', async () => {
    const parameters = ${JSON.stringify(endpoint.testCases[0]?.params || {}, null, 4)};
    
    mockContext.getNodeParameter = jest.fn().mockImplementation((param: string, index: number, defaultValue?: any) => {
      return parameters[param] ?? defaultValue;
    });
    
    mockRequest.mockRejectedValueOnce({
      response: {
        status: 500,
        data: { error: 'Internal server error' }
      }
    });
    
    await expect(execute.call(mockContext, 0)).rejects.toThrow();
  });
});
`;

  return template;
}

// Gerar script de execução múltipla
function generateRunnerScript(): string {
  return `#!/bin/bash

# Script para executar todos os testes 10 vezes e gerar relatório

RUNS=10
RESULTS_DIR="test-results"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
REPORT_FILE="$RESULTS_DIR/complete-test-report-$TIMESTAMP.txt"

# Criar diretório de resultados
mkdir -p $RESULTS_DIR

echo "=== EXECUÇÃO COMPLETA DE TESTES ===" > $REPORT_FILE
echo "Data: $(date)" >> $REPORT_FILE
echo "Total de execuções: $RUNS" >> $REPORT_FILE
echo "" >> $REPORT_FILE

# Executar testes múltiplas vezes
for i in $(seq 1 $RUNS); do
  echo "Execução $i de $RUNS..." | tee -a $REPORT_FILE
  
  # Executar com cobertura
  npm run test:coverage -- --verbose 2>&1 | tee -a $REPORT_FILE
  
  # Capturar código de saída
  EXIT_CODE=$?
  
  if [ $EXIT_CODE -eq 0 ]; then
    echo "✅ Execução $i: SUCESSO" | tee -a $REPORT_FILE
  else
    echo "❌ Execução $i: FALHA (código: $EXIT_CODE)" | tee -a $REPORT_FILE
  fi
  
  echo "---" >> $REPORT_FILE
done

# Gerar resumo
echo "" >> $REPORT_FILE
echo "=== RESUMO ===" >> $REPORT_FILE
grep -c "✅" $REPORT_FILE | xargs echo "Total de sucessos:" >> $REPORT_FILE
grep -c "❌" $REPORT_FILE | xargs echo "Total de falhas:" >> $REPORT_FILE

# Análise de cobertura
echo "" >> $REPORT_FILE
echo "=== COBERTURA FINAL ===" >> $REPORT_FILE
npm run test:coverage -- --coverageReporters=text-summary 2>&1 | tail -n 10 >> $REPORT_FILE

echo "Relatório completo salvo em: $REPORT_FILE"
`;
}

// Criar arquivos
async function generateCompleteTestSuite() {
  console.log('🚀 Gerando suite completa de testes...\n');

  // Criar diretório para os novos testes
  const testDir = path.join(__dirname, '../__tests__/complete-suite');
  if (!fs.existsSync(testDir)) {
    fs.mkdirSync(testDir, { recursive: true });
  }

  // Gerar arquivo de teste para cada endpoint
  for (const endpoint of ENDPOINTS) {
    const fileName = `${endpoint.resource}-${endpoint.operation}.test.ts`;
    const filePath = path.join(testDir, fileName);
    const content = generateTestFile(endpoint);
    
    fs.writeFileSync(filePath, content);
    console.log(`✅ Gerado: ${fileName}`);
  }

  // Gerar script de execução
  const runnerPath = path.join(__dirname, 'run-complete-tests.sh');
  fs.writeFileSync(runnerPath, generateRunnerScript());
  fs.chmodSync(runnerPath, '755');
  console.log(`\n✅ Script de execução: run-complete-tests.sh`);

  // Gerar índice de testes
  const indexContent = `// Complete Test Suite Index
// Gerado automaticamente em ${new Date().toISOString()}

export const COMPLETE_TEST_SUITE = {
  totalEndpoints: ${ENDPOINTS.length},
  totalTestCases: ${ENDPOINTS.reduce((acc, e) => acc + e.testCases.length, 0)},
  endpoints: ${JSON.stringify(ENDPOINTS.map(e => ({
    resource: e.resource,
    operation: e.operation,
    testCount: e.testCases.length
  })), null, 2)}
};

// Executar todos os testes
export function runAllTests() {
  console.log(\`Executando \${COMPLETE_TEST_SUITE.totalTestCases} casos de teste em \${COMPLETE_TEST_SUITE.totalEndpoints} endpoints...\`);
}
`;

  fs.writeFileSync(path.join(testDir, 'index.ts'), indexContent);

  console.log(`
✅ Suite completa de testes gerada com sucesso!

📊 Estatísticas:
- Total de endpoints: ${ENDPOINTS.length}
- Total de casos de teste: ${ENDPOINTS.reduce((acc, e) => acc + e.testCases.length, 0)}
- Filtros de data testados: ${DATE_FILTERS.length}

🚀 Para executar:
1. Testes individuais: npm test __tests__/complete-suite/
2. Execução múltipla: ./scripts/run-complete-tests.sh
`);
}

// Executar
generateCompleteTestSuite().catch(console.error);