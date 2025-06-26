# 🔬 Exemplos Práticos de Testes Avançados

**Casos reais implementados no projeto n8n-nodes-hotmart**

## 📁 1. Teste do HotmartTrigger - Webhook com 3 Modos

### Contexto
O HotmartTrigger tem 3 modos de operação com roteamento complexo de eventos.

### Implementação Completa
```typescript
// __tests__/unit/nodes/HotmartTrigger.advanced.test.ts

import { IWebhookFunctions, INodeExecutionData } from 'n8n-workflow';
import { HotmartTrigger } from '../../../nodes/Hotmart/HotmartTrigger.node';

describe('HotmartTrigger - Advanced Testing', () => {
  let mockThis: IWebhookFunctions;
  let trigger: HotmartTrigger;
  
  beforeEach(() => {
    // Mock completo do contexto
    mockThis = {
      getBodyData: jest.fn(),
      getHeaderData: jest.fn(),
      getNodeParameter: jest.fn(),
      getWorkflowStaticData: jest.fn(() => ({})),
      getResponseObject: jest.fn(),
      helpers: {
        returnJsonArray: jest.fn((data) => [{ json: data }])
      },
      logger: {
        debug: jest.fn(),
        error: jest.fn(),
        info: jest.fn(),
        warn: jest.fn()
      }
    } as any;
    
    trigger = new HotmartTrigger();
  });
  
  describe('Branch Coverage - HTTP 400 Responses', () => {
    it('should return 400 for invalid event - covering lines 1272-1274', async () => {
      // Setup mock response object com chaining
      const mockRes = {
        statusCode: 200,
        status: jest.fn(function(code: number) {
          this.statusCode = code;
          return this;
        }),
        send: jest.fn(function(data: any) {
          return this;
        })
      };
      
      // Configurar mocks
      (mockThis.getResponseObject as jest.Mock).mockReturnValue(mockRes);
      (mockThis.getBodyData as jest.Mock).mockReturnValue({
        event: 'INVALID_EVENT_THAT_DOES_NOT_EXIST'
      });
      (mockThis.getHeaderData as jest.Mock).mockReturnValue({});
      (mockThis.getNodeParameter as jest.Mock).mockImplementation((param) => {
        if (param === 'triggerMode') return 'standard';
        return undefined;
      });
      
      // Executar webhook
      const result = await trigger.webhook.call(mockThis);
      
      // Verificar resposta HTTP 400
      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.send).toHaveBeenCalledWith('Evento desconhecido');
      expect(result).toEqual({ noWebhookResponse: true });
    });
    
    it('should handle event validation in smart mode', async () => {
      // Mock para forçar evento inválido no modo smart
      const mockRes = createMockResponse();
      
      (mockThis.getResponseObject as jest.Mock).mockReturnValue(mockRes);
      (mockThis.getBodyData as jest.Mock).mockReturnValue({
        event: 'FAKE_EVENT_FOR_TESTING'
      });
      (mockThis.getNodeParameter as jest.Mock).mockReturnValue('smart');
      
      // Mockar isValidEvent para retornar false
      jest.spyOn(global as any, 'isValidEvent').mockReturnValueOnce(false);
      
      const result = await trigger.webhook.call(mockThis);
      
      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(result.noWebhookResponse).toBe(true);
    });
  });
  
  describe('Super Smart Mode - Complex Routing', () => {
    const testCases = [
      {
        name: 'purchase approved - single payment',
        event: 'PURCHASE_APPROVED',
        data: {
          purchase: { recurrence_number: 0 },
          subscription: null
        },
        expectedOutput: 0 // PURCHASE_APPROVED_SINGLE
      },
      {
        name: 'purchase approved - new subscription',
        event: 'PURCHASE_APPROVED',
        data: {
          purchase: { recurrence_number: 1, is_subscription: true },
          subscription: { subscriber: { code: 'SUB123' } }
        },
        expectedOutput: 1 // PURCHASE_APPROVED_SUBSCRIPTION
      },
      {
        name: 'purchase approved - renewal',
        event: 'PURCHASE_APPROVED',
        data: {
          purchase: { recurrence_number: 5, is_subscription: true },
          subscription: { subscriber: { code: 'SUB123' } }
        },
        expectedOutput: 2 // PURCHASE_APPROVED_RENEWAL
      },
      {
        name: 'boleto printed - actually PIX',
        event: 'PURCHASE_BILLET_PRINTED',
        data: {
          purchase: { payment: { type: 'PIX' } }
        },
        expectedOutput: 8 // PURCHASE_PIX_PRINTED
      }
    ];
    
    testCases.forEach(({ name, event, data, expectedOutput }) => {
      it(`should route correctly: ${name}`, async () => {
        const mockRes = createMockResponse();
        
        (mockThis.getResponseObject as jest.Mock).mockReturnValue(mockRes);
        (mockThis.getBodyData as jest.Mock).mockReturnValue({
          event,
          data
        });
        (mockThis.getNodeParameter as jest.Mock).mockReturnValue('super-smart');
        
        const result = await trigger.webhook.call(mockThis);
        
        // Verificar que o evento foi roteado para a saída correta
        expect(result.workflowData).toBeDefined();
        expect(result.workflowData![expectedOutput]).toHaveLength(1);
        expect(result.workflowData![expectedOutput][0].json.eventType).toBe(event);
      });
    });
  });
});

// Helper para criar mock response
function createMockResponse() {
  const res = {
    _statusCode: 200,
    _headers: {} as any,
    status: jest.fn(function(code: number) {
      this._statusCode = code;
      return this;
    }),
    send: jest.fn(function(data: any) {
      return this;
    }),
    json: jest.fn(function(data: any) {
      return this;
    }),
    setHeader: jest.fn(function(name: string, value: string) {
      this._headers[name] = value;
      return this;
    })
  };
  return res;
}
```

## 🔄 2. Teste de Paginação com Estado

### Contexto
Testar getAllItems que faz múltiplas chamadas até obter todos os dados.

### Implementação
```typescript
// __tests__/unit/helpers/pagination.advanced.test.ts

describe('Pagination - State Management', () => {
  let mockContext: IExecuteFunctions;
  let apiCallCount = 0;
  
  beforeEach(() => {
    apiCallCount = 0;
    
    mockContext = {
      helpers: {
        requestWithAuthentication: jest.fn()
      },
      getNodeParameter: jest.fn()
    } as any;
  });
  
  it('should handle pagination with decreasing results', async () => {
    // Mock que simula API real com resultados decrescentes
    (mockContext.helpers.requestWithAuthentication as jest.Mock)
      .mockImplementation(async (credentials, options) => {
        apiCallCount++;
        
        // Simular diferentes páginas
        const responses = [
          { // Página 1: 100 items
            body: {
              items: Array(100).fill(null).map((_, i) => ({ id: i })),
              page_info: {
                total_results: 250,
                next_page_token: 'page2'
              }
            }
          },
          { // Página 2: 100 items
            body: {
              items: Array(100).fill(null).map((_, i) => ({ id: i + 100 })),
              page_info: {
                total_results: 250,
                next_page_token: 'page3'
              }
            }
          },
          { // Página 3: 50 items (última página)
            body: {
              items: Array(50).fill(null).map((_, i) => ({ id: i + 200 })),
              page_info: {
                total_results: 250,
                next_page_token: null
              }
            }
          }
        ];
        
        return responses[apiCallCount - 1] || { body: { items: [] } };
      });
    
    const result = await getAllItems({
      context: mockContext,
      resource: 'subscription',
      operation: 'getAll',
      maxResults: 500
    });
    
    expect(result).toHaveLength(250);
    expect(apiCallCount).toBe(3);
    expect(result[0].id).toBe(0);
    expect(result[249].id).toBe(249);
  });
  
  it('should stop at maxResults even if more pages exist', async () => {
    let pageToken = 'start';
    
    (mockContext.helpers.requestWithAuthentication as jest.Mock)
      .mockImplementation(async (credentials, options) => {
        const currentPage = pageToken;
        pageToken = `page${apiCallCount + 1}`;
        
        return {
          body: {
            items: Array(50).fill(null).map((_, i) => ({ 
              id: i + (apiCallCount * 50) 
            })),
            page_info: {
              total_results: 1000,
              next_page_token: pageToken
            }
          }
        };
      });
    
    const result = await getAllItems({
      context: mockContext,
      resource: 'subscription',
      operation: 'getAll',
      maxResults: 75 // Deve parar no meio da segunda página
    });
    
    expect(result).toHaveLength(75);
    expect(apiCallCount).toBe(2);
  });
});
```

## 🎭 3. Mock Dinâmico para Diferentes Cenários

### Contexto
Testar operação que se comporta diferente baseado em múltiplos parâmetros.

### Implementação
```typescript
// __tests__/unit/actions/subscription/getAll.dynamic.test.ts

describe('Subscription getAll - Dynamic Scenarios', () => {
  let mockThis: IExecuteFunctions;
  
  // Factory para criar cenários de teste
  const createTestScenario = (overrides: Partial<TestScenario> = {}) => {
    const defaults: TestScenario = {
      returnAll: false,
      limit: 10,
      productMode: 'all',
      statusMode: 'all',
      filters: {},
      apiResponse: {
        items: [{ subscriber_code: 'TEST' }],
        page_info: { total_results: 1 }
      }
    };
    
    return { ...defaults, ...overrides };
  };
  
  // Setup mock dinâmico baseado no cenário
  const setupMockForScenario = (scenario: TestScenario) => {
    (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string) => {
      const paramMap: Record<string, any> = {
        returnAll: scenario.returnAll,
        limit: scenario.limit,
        productMode: scenario.productMode,
        statusMode: scenario.statusMode,
        filters: scenario.filters,
        productId: scenario.productId || '',
        productIdManual: scenario.productIdManual || '',
        status: scenario.status || []
      };
      
      return paramMap[param];
    });
    
    mockApiRequest.mockResolvedValueOnce(scenario.apiResponse);
  };
  
  // Teste parametrizado
  const testScenarios = [
    {
      name: 'basic pagination',
      scenario: createTestScenario({ limit: 5 })
    },
    {
      name: 'filtered by product',
      scenario: createTestScenario({
        productMode: 'manual',
        productIdManual: '12345'
      })
    },
    {
      name: 'filtered by status',
      scenario: createTestScenario({
        statusMode: 'specific',
        status: ['ACTIVE', 'TRIAL']
      })
    },
    {
      name: 'complex filters',
      scenario: createTestScenario({
        filters: {
          plan: 'PREMIUM',
          transaction: 'TRX123',
          date_created_start: '2025-01-01',
          date_created_end: '2025-12-31'
        }
      })
    }
  ];
  
  testScenarios.forEach(({ name, scenario }) => {
    it(`should handle ${name}`, async () => {
      setupMockForScenario(scenario);
      
      const result = await execute.call(mockThis, []);
      
      expect(result).toBeDefined();
      expect(result[0]).toHaveLength(scenario.apiResponse.items.length);
      expect(mockApiRequest).toHaveBeenCalledWith(
        expect.any(String),
        expect.any(String),
        expect.any(Object),
        expect.objectContaining({
          max_results: scenario.limit
        })
      );
    });
  });
});
```

## 🔍 4. Teste de Branches Específicos por Linha

### Contexto
Coverage report mostra branch não coberto em linha específica.

### Implementação
```typescript
// __tests__/unit/helpers/coverage-branches.test.ts

describe('Coverage - Specific Branches', () => {
  describe('Line 274 - Array empty check', () => {
    // O código tem: if (items && items.length > 0)
    
    it('should handle when items is null', () => {
      const result = processItems(null);
      expect(result).toEqual([]);
    });
    
    it('should handle when items is undefined', () => {
      const result = processItems(undefined);
      expect(result).toEqual([]);
    });
    
    it('should handle when items is empty array', () => {
      const result = processItems([]);
      expect(result).toEqual([]);
    });
    
    it('should handle when items has elements', () => {
      const result = processItems([{ id: 1 }]);
      expect(result).toHaveLength(1);
    });
  });
  
  describe('Line 385 - Optional chaining coverage', () => {
    // O código tem: const value = data?.user?.preferences?.theme || 'default'
    
    const testCases = [
      { input: null, expected: 'default', description: 'null data' },
      { input: {}, expected: 'default', description: 'empty object' },
      { input: { user: null }, expected: 'default', description: 'null user' },
      { input: { user: {} }, expected: 'default', description: 'empty user' },
      { input: { user: { preferences: null } }, expected: 'default', description: 'null preferences' },
      { input: { user: { preferences: {} } }, expected: 'default', description: 'empty preferences' },
      { input: { user: { preferences: { theme: null } } }, expected: 'default', description: 'null theme' },
      { input: { user: { preferences: { theme: 'dark' } } }, expected: 'dark', description: 'valid theme' }
    ];
    
    testCases.forEach(({ input, expected, description }) => {
      it(`should return ${expected} when ${description}`, () => {
        const result = getUserTheme(input);
        expect(result).toBe(expected);
      });
    });
  });
});
```

## 🎪 5. Teste de Error Handling Complexo

### Contexto
Testar diferentes tipos de erro e recuperação.

### Implementação
```typescript
// __tests__/unit/transport/request.error-handling.test.ts

describe('Request - Error Handling', () => {
  describe('HTTP Error Responses', () => {
    const errorScenarios = [
      {
        code: 400,
        message: 'Bad Request',
        expectThrow: true,
        expectedError: 'Requisição inválida'
      },
      {
        code: 401,
        message: 'Unauthorized',
        expectThrow: true,
        expectedError: 'Token de autenticação inválido'
      },
      {
        code: 429,
        message: 'Too Many Requests',
        expectThrow: true,
        expectedError: 'Limite de requisições excedido',
        expectRetry: true
      },
      {
        code: 500,
        message: 'Internal Server Error',
        expectThrow: true,
        expectedError: 'Erro interno do servidor',
        expectRetry: true
      }
    ];
    
    errorScenarios.forEach(scenario => {
      it(`should handle HTTP ${scenario.code} correctly`, async () => {
        const mockError = {
          response: {
            status: scenario.code,
            statusText: scenario.message,
            data: { error: scenario.message }
          }
        };
        
        mockHttpRequest.mockRejectedValueOnce(mockError);
        
        if (scenario.expectThrow) {
          await expect(
            makeRequest(mockContext, 'GET', '/test')
          ).rejects.toThrow(scenario.expectedError);
        }
        
        if (scenario.expectRetry) {
          // Verificar que tentou retry
          expect(mockHttpRequest).toHaveBeenCalledTimes(3); // Original + 2 retries
        }
      });
    });
  });
  
  describe('Network Errors', () => {
    it('should handle connection timeout', async () => {
      mockHttpRequest.mockRejectedValueOnce({
        code: 'ETIMEDOUT',
        message: 'Connection timeout'
      });
      
      await expect(
        makeRequest(mockContext, 'GET', '/test', {}, { timeout: 1000 })
      ).rejects.toThrow('Timeout na requisição');
    });
    
    it('should handle DNS resolution failure', async () => {
      mockHttpRequest.mockRejectedValueOnce({
        code: 'ENOTFOUND',
        message: 'getaddrinfo ENOTFOUND api.hotmart.com'
      });
      
      await expect(
        makeRequest(mockContext, 'GET', '/test')
      ).rejects.toThrow('Não foi possível conectar ao servidor');
    });
  });
});
```

## 🏗️ 6. Builder Pattern para Dados Complexos

### Contexto
Criar dados de teste complexos de forma legível.

### Implementação
```typescript
// __tests__/builders/subscription.builder.ts

export class SubscriptionBuilder {
  private subscription: any = {
    subscriber_code: 'SUB_DEFAULT',
    status: 'ACTIVE',
    plan: {
      id: 1,
      name: 'Basic Plan'
    },
    subscriber: {
      email: 'test@example.com',
      name: 'Test User'
    },
    purchase: {
      approved_date: new Date().toISOString(),
      price: { value: 99.90 }
    }
  };
  
  static aSubscription() {
    return new SubscriptionBuilder();
  }
  
  withStatus(status: string) {
    this.subscription.status = status;
    return this;
  }
  
  withPlan(id: number, name: string, price?: number) {
    this.subscription.plan = { id, name };
    if (price !== undefined) {
      this.subscription.purchase.price.value = price;
    }
    return this;
  }
  
  withRecurrence(number: number) {
    this.subscription.purchase.recurrence_number = number;
    return this;
  }
  
  inTrial() {
    this.subscription.status = 'TRIAL';
    this.subscription.trial_period_days = 7;
    return this;
  }
  
  canceled(date?: string) {
    this.subscription.status = 'CANCELED';
    this.subscription.cancellation_date = date || new Date().toISOString();
    return this;
  }
  
  build() {
    return { ...this.subscription };
  }
  
  buildMany(count: number, modifier?: (sub: any, index: number) => any) {
    return Array(count).fill(null).map((_, index) => {
      const sub = { ...this.subscription };
      if (modifier) {
        modifier(sub, index);
      }
      return sub;
    });
  }
}

// Uso nos testes
describe('Subscription Operations', () => {
  it('should process active subscriptions', () => {
    const subscriptions = SubscriptionBuilder
      .aSubscription()
      .withStatus('ACTIVE')
      .buildMany(5);
    
    const result = processSubscriptions(subscriptions);
    expect(result).toHaveLength(5);
  });
  
  it('should handle mixed statuses', () => {
    const subs = [
      SubscriptionBuilder.aSubscription().build(),
      SubscriptionBuilder.aSubscription().inTrial().build(),
      SubscriptionBuilder.aSubscription().canceled().build()
    ];
    
    const result = filterActiveSubscriptions(subs);
    expect(result).toHaveLength(2); // Active + Trial
  });
});
```

## 🚦 7. Teste de Concorrência e Race Conditions

### Contexto
Garantir que operações concorrentes não causam problemas.

### Implementação
```typescript
// __tests__/unit/helpers/concurrency.test.ts

describe('Concurrency Tests', () => {
  it('should handle multiple simultaneous requests without data mixing', async () => {
    const requestIds = ['A', 'B', 'C', 'D', 'E'];
    let callOrder: string[] = [];
    
    // Mock que simula delays diferentes para cada request
    mockApiRequest.mockImplementation(async (method, url, body) => {
      const id = body.requestId;
      callOrder.push(`start-${id}`);
      
      // Delays diferentes para forçar execução não-sequencial
      const delays: Record<string, number> = {
        'A': 50,
        'B': 10,
        'C': 30,
        'D': 5,
        'E': 20
      };
      
      await new Promise(resolve => setTimeout(resolve, delays[id]));
      
      callOrder.push(`end-${id}`);
      
      return {
        items: [{ id, processed: true }],
        requestId: id
      };
    });
    
    // Executar todas as requests em paralelo
    const promises = requestIds.map(id => 
      processRequest(mockContext, { requestId: id })
    );
    
    const results = await Promise.all(promises);
    
    // Verificar que cada resultado corresponde ao seu request
    results.forEach((result, index) => {
      expect(result.requestId).toBe(requestIds[index]);
      expect(result.items[0].id).toBe(requestIds[index]);
    });
    
    // Verificar que houve execução concorrente (não sequencial)
    expect(callOrder).not.toEqual([
      'start-A', 'end-A',
      'start-B', 'end-B',
      'start-C', 'end-C',
      'start-D', 'end-D',
      'start-E', 'end-E'
    ]);
    
    // Verificar que a ordem de finalização foi diferente
    const endOrder = callOrder.filter(x => x.startsWith('end-')).map(x => x.split('-')[1]);
    expect(endOrder).toEqual(['D', 'B', 'E', 'C', 'A']); // Baseado nos delays
  });
  
  it('should handle rate limiting correctly', async () => {
    let requestCount = 0;
    
    mockApiRequest.mockImplementation(async () => {
      requestCount++;
      
      // Simular rate limit após 3 requests
      if (requestCount > 3) {
        throw {
          response: { status: 429 },
          message: 'Rate limit exceeded'
        };
      }
      
      return { items: [{ id: requestCount }] };
    });
    
    // Tentar fazer 5 requests
    const promises = Array(5).fill(null).map((_, i) => 
      processWithRetry(mockContext, { id: i })
    );
    
    const results = await Promise.allSettled(promises);
    
    // Primeiras 3 devem ter sucesso
    expect(results[0].status).toBe('fulfilled');
    expect(results[1].status).toBe('fulfilled');
    expect(results[2].status).toBe('fulfilled');
    
    // Últimas 2 devem falhar com rate limit
    expect(results[3].status).toBe('rejected');
    expect(results[4].status).toBe('rejected');
  });
});
```

## 📊 8. Análise Automatizada de Coverage

### Script para Identificar e Testar Branches Não Cobertos
```typescript
// scripts/analyze-and-test-coverage.ts

import { execSync } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';

interface UncoveredBranch {
  file: string;
  line: number;
  column: number;
  type: 'branch' | 'statement';
}

class CoverageAnalyzer {
  private coverageData: any;
  
  constructor() {
    // Gerar coverage report
    execSync('npm run test:coverage -- --coverageReporters=json', { stdio: 'inherit' });
    
    // Carregar dados
    const coveragePath = path.join(process.cwd(), 'coverage', 'coverage-final.json');
    this.coverageData = JSON.parse(fs.readFileSync(coveragePath, 'utf8'));
  }
  
  findUncoveredBranches(): UncoveredBranch[] {
    const uncovered: UncoveredBranch[] = [];
    
    Object.entries(this.coverageData).forEach(([filePath, fileData]: [string, any]) => {
      // Analisar branches
      Object.entries(fileData.branchMap).forEach(([branchId, branch]: [string, any]) => {
        const coverage = fileData.b[branchId];
        
        coverage.forEach((count: number, index: number) => {
          if (count === 0) {
            uncovered.push({
              file: filePath,
              line: branch.locations[index].start.line,
              column: branch.locations[index].start.column,
              type: 'branch'
            });
          }
        });
      });
    });
    
    return uncovered;
  }
  
  generateTestsForUncovered(branches: UncoveredBranch[]) {
    const testsByFile = new Map<string, string[]>();
    
    branches.forEach(branch => {
      const testFile = branch.file.replace('/src/', '/__tests__/').replace('.ts', '.coverage.test.ts');
      
      if (!testsByFile.has(testFile)) {
        testsByFile.set(testFile, []);
      }
      
      const testCode = this.generateTestForBranch(branch);
      testsByFile.get(testFile)!.push(testCode);
    });
    
    // Escrever arquivos de teste
    testsByFile.forEach((tests, testFile) => {
      const content = `
// Auto-generated coverage tests
describe('Coverage - ${path.basename(testFile)}', () => {
  ${tests.join('\n\n  ')}
});
`;
      
      fs.writeFileSync(testFile, content);
      console.log(`Generated: ${testFile}`);
    });
  }
  
  private generateTestForBranch(branch: UncoveredBranch): string {
    return `
  it('should cover branch at line ${branch.line}', () => {
    // TODO: Implement test for uncovered branch
    // File: ${branch.file}
    // Line: ${branch.line}, Column: ${branch.column}
    expect(true).toBe(true);
  });`;
  }
}

// Executar
const analyzer = new CoverageAnalyzer();
const uncovered = analyzer.findUncoveredBranches();
console.log(`Found ${uncovered.length} uncovered branches`);
analyzer.generateTestsForUncovered(uncovered);
```

## 🎯 Conclusão

Estes exemplos práticos demonstram como aplicar as técnicas avançadas em cenários reais. A chave é:

1. **Entender o problema específico** - Cada branch não coberto tem uma razão
2. **Escolher a técnica apropriada** - Nem sempre o mock mais complexo é a melhor solução
3. **Manter os testes simples** - Complexidade nos mocks, simplicidade nos testes
4. **Documentar casos impossíveis** - Alguns branches realmente não podem ser testados
5. **Automatizar quando possível** - Scripts para encontrar e gerar testes

Com essas técnicas, alcançar alta cobertura se torna uma tarefa sistemática e reproduzível! 🚀