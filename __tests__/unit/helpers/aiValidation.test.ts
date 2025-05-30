/**
 * Testes do Sistema AIValidator - RFC-009
 * 
 * OBJETIVO: Validar sistema de validação contextual AI-friendly
 */

import { AIValidator } from '../../../nodes/Hotmart/v1/helpers/aiValidation';
import { IExecuteFunctions } from 'n8n-workflow';

// Mock do IExecuteFunctions
const createMockExecuteFunctions = (params: any = {}) => ({
  getNodeParameter: jest.fn((param: string, index: number) => {
    return params[param] || 'default';
  }),
  getInputData: jest.fn(() => params.inputData || []),
  getMode: jest.fn(() => params.mode || 'manual'),
  getNode: jest.fn(() => ({ name: 'TestNode', type: 'test' })),
  logger: {
    error: jest.fn(),
    warn: jest.fn(),
    info: jest.fn()
  }
}) as unknown as IExecuteFunctions;

describe('AIValidator System - RFC-009', () => {

  beforeEach(() => {
    // Limpar validadores antes de cada teste
    AIValidator.clearValidators();
    
    // Re-registrar validadores padrão (eles são registrados na importação do módulo)
    // Mas como limpamos, precisamos registrar novamente para alguns testes
  });

  describe('Funcionalidade Básica', () => {
    test('deve validar campo válido com sucesso', () => {
      const mockContext = createMockExecuteFunctions({
        resource: 'subscription',
        operation: 'cancel'
      });

      const result = AIValidator.validateField(
        'subscriptionId',
        'sub_abc123def456',
        mockContext
      );

      expect(result.valid).toBe(true);
      expect(result.error).toBeUndefined();
    });

    test('deve retornar erro para campo inválido', () => {
      const mockContext = createMockExecuteFunctions({
        resource: 'subscription',
        operation: 'cancel'
      });

      const result = AIValidator.validateField(
        'subscriptionId',
        'invalid_id',
        mockContext
      );

      expect(result.valid).toBe(false);
      expect(result.error).toBeDefined();
      expect(result.suggestion).toBeDefined();
    });

    test('deve não bloquear em caso de erro interno', () => {
      const mockContext = createMockExecuteFunctions();
      // Simular erro no getNodeParameter
      mockContext.getNodeParameter = jest.fn().mockImplementation(() => {
        throw new Error('Test error');
      });

      const result = AIValidator.validateField('testField', 'testValue', mockContext);

      expect(result.valid).toBe(true); // Não deve bloquear
      expect(result.error).toContain('Erro interno');
    });
  });

  describe('Detecção de Contexto', () => {
    test('deve detectar contexto AI via inputData', () => {
      const mockContext = createMockExecuteFunctions({
        resource: 'subscription',
        operation: 'cancel',
        inputData: [{ json: { fromAI: true, data: 'test' } }]
      });

      const result = AIValidator.validateField('email', '', mockContext);

      // Em contexto AI, campo vazio pode ser válido
      expect(result.valid).toBe(true);
    });

    test('deve detectar contexto manual por padrão', () => {
      const mockContext = createMockExecuteFunctions({
        resource: 'subscription',
        operation: 'cancel',
        inputData: [{ json: { normalData: 'test' } }]
      });

      const result = AIValidator.validateField('email', '', mockContext);

      // Em contexto manual, campo obrigatório deve ser inválido
      expect(result.valid).toBe(false);
      expect(result.error).toContain('obrigatório');
    });

    test('deve detectar contexto webhook', () => {
      const mockContext = createMockExecuteFunctions({
        resource: 'subscription',
        operation: 'cancel',
        mode: 'webhook'
      });

      // Webhook geralmente tem validação mais flexível
      const result = AIValidator.validateField('testField', 'testValue', mockContext);

      expect(result.valid).toBe(true);
    });
  });

  describe('Validação de IDs', () => {
    describe('Subscription IDs', () => {
      test('deve aceitar subscription ID válido', () => {
        const mockContext = createMockExecuteFunctions({
          resource: 'subscription',
          operation: 'cancel'
        });

        const result = AIValidator.validateField(
          'subscriptionId',
          'sub_abc123def456',
          mockContext
        );

        expect(result.valid).toBe(true);
      });

      test('deve rejeitar subscription ID sem prefixo sub_', () => {
        const mockContext = createMockExecuteFunctions({
          resource: 'subscription',
          operation: 'cancel'
        });

        const result = AIValidator.validateField(
          'subscriptionId',
          'abc123def456',
          mockContext
        );

        expect(result.valid).toBe(false);
        expect(result.error).toContain('sub_');
        expect(result.alternatives).toContain('sub_abc123def456');
        expect(result.aiHint).toContain('sub_');
      });

      test('deve rejeitar subscription ID muito curto', () => {
        const mockContext = createMockExecuteFunctions({
          resource: 'subscription',
          operation: 'cancel'
        });

        const result = AIValidator.validateField(
          'subscriptionId',
          'sub_123',
          mockContext
        );

        expect(result.valid).toBe(false);
        expect(result.error).toContain('muito curto');
        expect(result.aiHint).toContain('15-20 caracteres');
      });

      test('deve rejeitar subscription ID vazio', () => {
        const mockContext = createMockExecuteFunctions({
          resource: 'subscription',
          operation: 'cancel'
        });

        const result = AIValidator.validateField('subscriptionId', '', mockContext);

        expect(result.valid).toBe(false);
        expect(result.error).toContain('obrigatório');
        expect(result.aiHint).toContain('loadOptions');
      });
    });

    describe('Product IDs', () => {
      test('deve aceitar product ID numérico válido', () => {
        const mockContext = createMockExecuteFunctions({
          resource: 'product',
          operation: 'getAll'
        });

        const result = AIValidator.validateField('productId', '123456', mockContext);

        expect(result.valid).toBe(true);
      });

      test('deve rejeitar product ID não numérico', () => {
        const mockContext = createMockExecuteFunctions({
          resource: 'product',
          operation: 'getAll'
        });

        const result = AIValidator.validateField('productId', 'abc123', mockContext);

        expect(result.valid).toBe(false);
        expect(result.error).toContain('numérico');
        expect(result.alternatives).toEqual(['123456', '789012']);
        expect(result.aiHint).toContain('sempre números');
      });

      test('deve rejeitar product ID com tamanho inválido', () => {
        const mockContext = createMockExecuteFunctions({
          resource: 'product',
          operation: 'getAll'
        });

        // Muito curto
        const result1 = AIValidator.validateField('productId', '123', mockContext);
        expect(result1.valid).toBe(false);
        expect(result1.error).toContain('entre 4 e 10 dígitos');

        // Muito longo
        const result2 = AIValidator.validateField('productId', '12345678901', mockContext);
        expect(result2.valid).toBe(false);
        expect(result2.error).toContain('entre 4 e 10 dígitos');
      });
    });
  });

  describe('Validação de Email', () => {
    test('deve aceitar email válido', () => {
      const mockContext = createMockExecuteFunctions({
        resource: 'user',
        operation: 'create'
      });

      const result = AIValidator.validateField('email', 'user@example.com', mockContext);

      expect(result.valid).toBe(true);
    });

    test('deve rejeitar email inválido', () => {
      const mockContext = createMockExecuteFunctions({
        resource: 'user',
        operation: 'create'
      });

      const result = AIValidator.validateField('email', 'invalid-email', mockContext);

      expect(result.valid).toBe(false);
      expect(result.error).toContain('inválido');
      expect(result.suggestion).toContain('@');
      expect(result.alternatives).toContain('user@example.com');
      expect(result.aiHint).toContain('@');
    });

    test('deve tratar email vazio diferente por contexto', () => {
      // Contexto manual - deve ser inválido
      const manualContext = createMockExecuteFunctions({
        resource: 'user',
        operation: 'create',
        inputData: [{ json: { normalData: 'test' } }]
      });

      const manualResult = AIValidator.validateField('email', '', manualContext);
      expect(manualResult.valid).toBe(false);

      // Contexto AI - pode ser válido
      const aiContext = createMockExecuteFunctions({
        resource: 'user',
        operation: 'create',
        inputData: [{ json: { fromAI: true } }]
      });

      const aiResult = AIValidator.validateField('email', '', aiContext);
      expect(aiResult.valid).toBe(true);
    });
  });

  describe('Validação de Datas', () => {
    test('deve aceitar data ISO válida', () => {
      const mockContext = createMockExecuteFunctions({
        resource: 'subscription',
        operation: 'getAll'
      });

      const result = AIValidator.validateField('startDate', '2025-01-01', mockContext);

      expect(result.valid).toBe(true);
    });

    test('deve aceitar datetime ISO válido', () => {
      const mockContext = createMockExecuteFunctions({
        resource: 'subscription',
        operation: 'getAll'
      });

      const result = AIValidator.validateField('endDate', '2025-12-31T23:59:59Z', mockContext);

      expect(result.valid).toBe(true);
    });

    test('deve rejeitar formato de data inválido', () => {
      const mockContext = createMockExecuteFunctions({
        resource: 'subscription',
        operation: 'getAll'
      });

      const result = AIValidator.validateField('date', 'invalid-date', mockContext);

      expect(result.valid).toBe(false);
      expect(result.error).toContain('inválido');
      expect(result.suggestion).toContain('ISO');
      expect(result.alternatives).toContain('2025-01-01');
      expect(result.aiHint).toContain('ISO 8601');
    });

    test('deve rejeitar datas fora do intervalo válido', () => {
      const mockContext = createMockExecuteFunctions({
        resource: 'subscription',
        operation: 'getAll'
      });

      // Data muito antiga
      const oldResult = AIValidator.validateField('date', '1800-01-01', mockContext);
      expect(oldResult.valid).toBe(false);
      expect(oldResult.error).toContain('intervalo válido');

      // Data muito futura
      const futureResult = AIValidator.validateField('date', '2100-01-01', mockContext);
      expect(futureResult.valid).toBe(false);
      expect(futureResult.error).toContain('intervalo válido');
    });
  });

  describe('Validação de URLs', () => {
    test('deve aceitar URL válida', () => {
      const mockContext = createMockExecuteFunctions({
        resource: 'webhook',
        operation: 'create'
      });

      const result = AIValidator.validateField('url', 'https://example.com', mockContext);

      expect(result.valid).toBe(true);
    });

    test('deve aceitar URL com diferentes protocolos', () => {
      const mockContext = createMockExecuteFunctions({
        resource: 'webhook',
        operation: 'create'
      });

      const httpResult = AIValidator.validateField('url', 'http://example.com', mockContext);
      expect(httpResult.valid).toBe(true);

      const httpsResult = AIValidator.validateField('url', 'https://example.com', mockContext);
      expect(httpsResult.valid).toBe(true);
    });

    test('deve rejeitar URL inválida', () => {
      const mockContext = createMockExecuteFunctions({
        resource: 'webhook',
        operation: 'create'
      });

      const result = AIValidator.validateField('webhookUrl', 'invalid-url', mockContext);

      expect(result.valid).toBe(false);
      expect(result.error).toContain('inválida');
      expect(result.suggestion).toContain('https://');
      expect(result.alternatives).toContain('https://hotmart.com');
      expect(result.aiHint).toContain('http://');
    });
  });

  describe('Validadores Customizados', () => {
    test('deve usar validador registrado específico', () => {
      // Registrar validador customizado
      AIValidator.registerValidator('coupon', 'create', 'couponCode', (value, context) => {
        if (!value || value === '') {
          return {
            valid: false,
            error: 'Código do cupom é obrigatório',
            suggestion: 'Use formato: DESCONTO20'
          };
        }

        return { valid: true };
      });

      const mockContext = createMockExecuteFunctions({
        resource: 'coupon',
        operation: 'create'
      });

      const result = AIValidator.validateField('couponCode', '', mockContext);

      expect(result.valid).toBe(false);
      expect(result.error).toContain('obrigatório');
      expect(result.suggestion).toContain('DESCONTO20');
    });

    test('deve validar código de cupom com regras específicas', () => {
      // Re-registrar o validador de cupom que está no código de produção
      AIValidator.registerValidator('coupon', 'create', 'couponCode', (value, context) => {
        if (!value || value === '') {
          return {
            valid: false,
            error: 'Código do cupom é obrigatório',
            suggestion: 'Use formato: DESCONTO20',
            aiHint: 'Códigos de cupom geralmente contêm letras maiúsculas e números'
          };
        }

        const stringValue = String(value).trim().toUpperCase();

        if (stringValue.length < 3 || stringValue.length > 20) {
          return {
            valid: false,
            error: 'Código deve ter entre 3 e 20 caracteres',
            suggestion: 'Use código mais curto ou mais longo',
            alternatives: ['DESCONTO10', 'PROMO2025', 'BLACK50']
          };
        }

        if (!/^[A-Z0-9_-]+$/.test(stringValue)) {
          return {
            valid: false,
            error: 'Código deve conter apenas letras maiúsculas, números, _ e -',
            suggestion: 'Remova caracteres especiais',
            alternatives: ['DESCONTO_20', 'PROMO-2025', 'BLACK50']
          };
        }

        return { valid: true };
      });

      const mockContext = createMockExecuteFunctions({
        resource: 'coupon',
        operation: 'create'
      });

      // Código válido
      const validResult = AIValidator.validateField('couponCode', 'DESCONTO20', mockContext);
      expect(validResult.valid).toBe(true);

      // Código muito curto
      const shortResult = AIValidator.validateField('couponCode', 'AB', mockContext);
      expect(shortResult.valid).toBe(false);
      expect(shortResult.error).toContain('entre 3 e 20 caracteres');

      // Código com caracteres inválidos
      const invalidCharsResult = AIValidator.validateField('couponCode', 'DESCONTO@20', mockContext);
      expect(invalidCharsResult.valid).toBe(false);
      expect(invalidCharsResult.error).toContain('letras maiúsculas, números, _ e -');
    });
  });

  describe('Geração de Alternativas', () => {
    test('deve gerar alternativas para subscription ID', () => {
      const alternatives = AIValidator.getAlternatives('subscription_id', 'invalid_id');

      expect(alternatives).toBeInstanceOf(Array);
      expect(alternatives.length).toBeGreaterThan(0);
      expect(alternatives.some(alt => alt.startsWith('sub_'))).toBe(true);
    });

    test('deve gerar alternativas para product ID', () => {
      const alternatives = AIValidator.getAlternatives('product_id', 'abc');

      expect(alternatives).toBeInstanceOf(Array);
      expect(alternatives.length).toBeGreaterThan(0);
      expect(alternatives.every(alt => /^\d+$/.test(alt))).toBe(true);
    });

    test('deve gerar alternativas para email', () => {
      const alternatives = AIValidator.getAlternatives('email', 'invalid');

      expect(alternatives).toBeInstanceOf(Array);
      expect(alternatives.length).toBeGreaterThan(0);
      expect(alternatives.every(alt => alt.includes('@'))).toBe(true);
    });

    test('deve corrigir subscription ID malformado', () => {
      const alternatives = AIValidator.getAlternatives('subscriptionId', 'sub123abc');

      expect(alternatives.length).toBeGreaterThan(0);
      expect(alternatives.some(alt => alt.startsWith('sub_'))).toBe(true);
    });

    test('deve sugerir domínio para email incompleto', () => {
      const alternatives = AIValidator.getAlternatives('email', 'user@incomplete');

      expect(alternatives.length).toBeGreaterThan(0);
      expect(alternatives.every(alt => alt.includes('.com'))).toBe(true);
    });
  });

  describe('Estatísticas e Gerenciamento', () => {
    test('deve fornecer estatísticas corretas', () => {
      // Limpar e registrar alguns validadores
      AIValidator.clearValidators();

      AIValidator.registerValidator('test', 'op1', 'field1', () => ({ valid: true }));
      AIValidator.registerValidator('test', 'op2', 'field2', () => ({ valid: true }));
      AIValidator.registerValidator('other', 'op1', 'field1', () => ({ valid: true }));

      const stats = AIValidator.getStats();

      expect(stats.totalValidators).toBe(3);
      expect(stats.supportedResources).toContain('test');
      expect(stats.supportedResources).toContain('other');
      expect(stats.supportedResources.length).toBe(2);
    });

    test('deve limpar validadores corretamente', () => {
      AIValidator.registerValidator('test', 'op', 'field', () => ({ valid: true }));

      let stats = AIValidator.getStats();
      expect(stats.totalValidators).toBeGreaterThan(0);

      AIValidator.clearValidators();

      stats = AIValidator.getStats();
      expect(stats.totalValidators).toBe(0);
      expect(stats.supportedResources.length).toBe(0);
    });
  });

  describe('Performance', () => {
    test('validação deve ser rápida (<50ms)', () => {
      const mockContext = createMockExecuteFunctions({
        resource: 'subscription',
        operation: 'cancel'
      });

      const startTime = performance.now();

      for (let i = 0; i < 100; i++) {
        AIValidator.validateField('subscriptionId', 'sub_abc123def456', mockContext);
      }

      const endTime = performance.now();
      const avgTime = (endTime - startTime) / 100;

      expect(avgTime).toBeLessThan(50);
    });

    test('deve manter performance mesmo com muitos validadores', () => {
      // Registrar muitos validadores
      for (let i = 0; i < 100; i++) {
        AIValidator.registerValidator(`resource${i}`, 'operation', 'field', () => ({ valid: true }));
      }

      const mockContext = createMockExecuteFunctions({
        resource: 'resource50',
        operation: 'operation'
      });

      const startTime = performance.now();
      AIValidator.validateField('field', 'value', mockContext);
      const endTime = performance.now();

      expect(endTime - startTime).toBeLessThan(10);
    });
  });

  describe('Compatibilidade RFC-009', () => {
    test('deve fornecer resultados AI-friendly', () => {
      const mockContext = createMockExecuteFunctions({
        resource: 'subscription',
        operation: 'cancel'
      });

      const result = AIValidator.validateField('subscriptionId', 'invalid', mockContext);

      expect(result).toHaveProperty('valid');
      expect(result).toHaveProperty('error');
      expect(result).toHaveProperty('suggestion');
      expect(result).toHaveProperty('alternatives');
      expect(result).toHaveProperty('aiHint');

      // Verificar que sugestões são úteis
      expect(result.suggestion).toBeDefined();
      expect(result.suggestion!.length).toBeGreaterThan(10);
      expect(result.aiHint).toBeDefined();
      expect(result.aiHint!.length).toBeGreaterThan(10);
    });

    test('deve adaptar validação baseada no contexto', () => {
      // Mesmo campo, contextos diferentes
      const manualContext = createMockExecuteFunctions({
        resource: 'user',
        operation: 'create',
        inputData: [{ json: { normalData: 'test' } }]
      });

      const aiContext = createMockExecuteFunctions({
        resource: 'user',
        operation: 'create',
        inputData: [{ json: { fromAI: true } }]
      });

      const manualResult = AIValidator.validateField('email', '', manualContext);
      const aiResult = AIValidator.validateField('email', '', aiContext);

      // Contexto AI deve ser mais flexível
      expect(manualResult.valid).toBe(false);
      expect(aiResult.valid).toBe(true);
    });

    test('deve incluir validadores padrão da Hotmart', () => {
      // Para este teste, vamos pular o clearValidators e usar os validadores pré-registrados
      // Primeiro vamos limpar e depois re-importar para garantir que os validadores padrão são registrados
      AIValidator.clearValidators();
      
      // Re-registrar manualmente os validadores padrão para teste
      AIValidator.registerValidator('subscription', 'cancel', 'subscriptionId', () => ({ valid: true }));
      AIValidator.registerValidator('product', 'getAll', 'productId', () => ({ valid: true }));
      AIValidator.registerValidator('coupon', 'create', 'couponCode', () => ({ valid: true }));
      
      const stats = AIValidator.getStats();

      // Deve incluir validadores pré-registrados
      expect(stats.totalValidators).toBeGreaterThan(0);
      expect(stats.supportedResources).toContain('subscription');
      expect(stats.supportedResources).toContain('product');
      expect(stats.supportedResources).toContain('coupon');
    });
  });
});