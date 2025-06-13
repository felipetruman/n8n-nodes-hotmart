/**
 * Testes dos 8 Novos LoadOptions - RFC-009
 * 
 * OBJETIVO: Validar todos os 8 novos loadOptions propostos na RFC
 */

import { INodePropertyOptions } from 'n8n-workflow';
import {
  getSubscriptionStatuses,
  getTimeRangePresets,
  getPaymentMethods,
  getCurrencies,
  getCouponTypes,
  getEventTypes,
  getBillingCycles,
  getRefundReasons
} from '../../../nodes/Hotmart/v1/methods/loadOptionsEnhanced';

// Mock do ILoadOptionsFunctions
const createMockLoadOptionsFunctions = () => ({
  getCurrentNodeParameter: jest.fn(),
  helpers: {
    httpRequestWithAuthentication: jest.fn()
  },
  logger: {
    error: jest.fn(),
    warn: jest.fn(),
    info: jest.fn()
  }
});

describe('8 Novos LoadOptions Methods - RFC-009', () => {
  let mockContext: any;

  beforeEach(() => {
    mockContext = createMockLoadOptionsFunctions();
  });

  describe('1. getSubscriptionStatuses', () => {
    test('deve retornar todos os status de assinatura', async () => {
      const result = await getSubscriptionStatuses.call(mockContext);

      expect(result).toBeInstanceOf(Array);
      expect(result.length).toBeGreaterThan(0);

      // Verificar estrutura das opções
      result.forEach((option: INodePropertyOptions) => {
        expect(option).toHaveProperty('name');
        expect(option).toHaveProperty('value');
        expect(option).toHaveProperty('description');
        expect(typeof option.name).toBe('string');
        expect(typeof option.value).toBe('string');
        expect(typeof option.description).toBe('string');
      });

      // Verificar status específicos obrigatórios
      const values = result.map((r: INodePropertyOptions) => r.value);
      expect(values).toContain('ACTIVE');
      expect(values).toContain('INACTIVE');
      expect(values).toContain('DELAYED');
      expect(values).toContain('CANCELLED_BY_CUSTOMER');
      expect(values).toContain('CANCELLED_BY_SELLER');
      expect(values).toContain('CANCELLED_BY_ADMIN');
      expect(values).toContain('STARTED');
      expect(values).toContain('OVERDUE');
    });

    test('deve ter descrições AI-friendly', async () => {
      const result = await getSubscriptionStatuses.call(mockContext);

      // Verificar que todas as descrições são informativas
      result.forEach((option: INodePropertyOptions) => {
        expect(option.description?.length || 0).toBeGreaterThan(10);
        expect(option.description).not.toBe(option.name);
      });

      // Verificar descrição específica
      const activeStatus = result.find((r: INodePropertyOptions) => r.value === 'ACTIVE');
      expect(activeStatus?.description).toContain('ativa');
      expect(activeStatus?.description).toContain('pagamentos');
    });
  });

  describe('2. getTimeRangePresets', () => {
    test('deve retornar presets de tempo úteis', async () => {
      const result = await getTimeRangePresets.call(mockContext);

      expect(result).toBeInstanceOf(Array);
      expect(result.length).toBeGreaterThan(0);

      // Verificar estrutura
      result.forEach((option: INodePropertyOptions) => {
        expect(option).toHaveProperty('name');
        expect(option).toHaveProperty('value');
        expect(option).toHaveProperty('description');
      });

      // Verificar presets específicos
      const names = result.map((r: INodePropertyOptions) => r.name);
      expect(names).toContain('Hoje');
      expect(names).toContain('Últimos 7 dias');
      expect(names).toContain('Últimos 30 dias');
      expect(names).toContain('Mês atual');
    });

    test('valores devem ser JSON válido com datas', async () => {
      const result = await getTimeRangePresets.call(mockContext);

      result.forEach((option: INodePropertyOptions) => {
        // Deve ser JSON parseable
        expect(() => JSON.parse(option.value as string)).not.toThrow();

        const parsed = JSON.parse(option.value as string);
        expect(parsed).toHaveProperty('start');
        expect(parsed).toHaveProperty('end');

        // Deve ser formato de data válido (YYYY-MM-DD)
        expect(parsed.start).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        expect(parsed.end).toMatch(/^\d{4}-\d{2}-\d{2}$/);

        // Data de fim deve ser >= data de início
        expect(new Date(parsed.end).getTime()).toBeGreaterThanOrEqual(
          new Date(parsed.start).getTime()
        );
      });
    });

    test('deve gerar datas corretas para "Últimos 7 dias"', async () => {
      const result = await getTimeRangePresets.call(mockContext);
      const sevenDays = result.find((r: INodePropertyOptions) => r.name === 'Últimos 7 dias');

      expect(sevenDays).toBeDefined();

      const parsed = JSON.parse(sevenDays!.value);
      const startDate = new Date(parsed.start);
      const endDate = new Date(parsed.end);
      const diffDays = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));

      expect(diffDays).toBe(7);
    });
  });

  describe('3. getPaymentMethods', () => {
    test('deve retornar métodos de pagamento da Hotmart', async () => {
      const result = await getPaymentMethods.call(mockContext);

      expect(result).toBeInstanceOf(Array);
      expect(result.length).toBeGreaterThan(0);

      // Verificar estrutura
      result.forEach((option: INodePropertyOptions) => {
        expect(option).toHaveProperty('name');
        expect(option).toHaveProperty('value');
        expect(option).toHaveProperty('description');
      });

      // Verificar métodos específicos do Brasil
      const values = result.map((r: INodePropertyOptions) => r.value);
      expect(values).toContain('CREDIT_CARD');
      expect(values).toContain('BILLET');
      expect(values).toContain('PIX');
      expect(values).toContain('PAYPAL');
    });

    test('deve ter descrições descritivas', async () => {
      const result = await getPaymentMethods.call(mockContext);

      const pixMethod = result.find((r: INodePropertyOptions) => r.value === 'PIX');
      expect(pixMethod?.description).toContain('PIX');
      expect(pixMethod?.description).toContain('instantâneo');

      const boletoMethod = result.find((r: INodePropertyOptions) => r.value === 'BILLET');
      expect(boletoMethod?.description).toContain('boleto');
    });
  });

  describe('4. getCurrencies', () => {
    test('deve retornar moedas suportadas', async () => {
      const result = await getCurrencies.call(mockContext);

      expect(result).toBeInstanceOf(Array);
      expect(result.length).toBeGreaterThan(0);

      // Verificar estrutura
      result.forEach((option: INodePropertyOptions) => {
        expect(option).toHaveProperty('name');
        expect(option).toHaveProperty('value');
        expect(option).toHaveProperty('description');
      });

      // Verificar moedas principais
      const values = result.map((r: INodePropertyOptions) => r.value);
      expect(values).toContain('BRL'); // Brasil
      expect(values).toContain('USD'); // EUA
      expect(values).toContain('EUR'); // Europa
    });

    test('deve ter nomes com símbolos de moeda', async () => {
      const result = await getCurrencies.call(mockContext);

      const brl = result.find((r: INodePropertyOptions) => r.value === 'BRL');
      expect(brl?.name).toContain('BRL');
      expect(brl?.name).toContain('Real');

      const usd = result.find((r: INodePropertyOptions) => r.value === 'USD');
      expect(usd?.name).toContain('USD');
      expect(usd?.name).toContain('Dólar');
    });
  });

  describe('5. getCouponTypes', () => {
    test('deve retornar tipos de cupom', async () => {
      const result = await getCouponTypes.call(mockContext);

      expect(result).toBeInstanceOf(Array);
      expect(result.length).toBeGreaterThan(0);

      // Verificar estrutura
      result.forEach((option: INodePropertyOptions) => {
        expect(option).toHaveProperty('name');
        expect(option).toHaveProperty('value');
        expect(option).toHaveProperty('description');
      });

      // Verificar tipos principais
      const values = result.map((r: INodePropertyOptions) => r.value);
      expect(values).toContain('PERCENTAGE');
      expect(values).toContain('FIXED');
    });

    test('deve ter descrições que explicam o tipo de desconto', async () => {
      const result = await getCouponTypes.call(mockContext);

      const percentage = result.find((r: INodePropertyOptions) => r.value === 'PERCENTAGE');
      expect(percentage?.description).toContain('percentual');

      const fixed = result.find((r: INodePropertyOptions) => r.value === 'FIXED');
      expect(fixed?.description).toContain('fixo');
    });
  });

  describe('6. getEventTypes', () => {
    test('deve retornar tipos de evento para webhooks', async () => {
      const result = await getEventTypes.call(mockContext);

      expect(result).toBeInstanceOf(Array);
      expect(result.length).toBeGreaterThan(0);

      // Verificar estrutura
      result.forEach((option: INodePropertyOptions) => {
        expect(option).toHaveProperty('name');
        expect(option).toHaveProperty('value');
        expect(option).toHaveProperty('description');
      });

      // Verificar eventos principais
      const values = result.map((r: INodePropertyOptions) => r.value);
      expect(values).toContain('PURCHASE_APPROVED');
      expect(values).toContain('PURCHASE_COMPLETE');
      expect(values).toContain('SUBSCRIPTION_CANCELLATION');
      expect(values).toContain('CLUB_FIRST_ACCESS');
    });

    test('deve categorizar eventos por tipo', async () => {
      const result = await getEventTypes.call(mockContext);

      // Eventos de compra
      const purchaseEvents = result.filter((r: INodePropertyOptions) => (r.value as string).startsWith('PURCHASE_'));
      expect(purchaseEvents.length).toBeGreaterThan(0);

      // Eventos de assinatura
      const subscriptionEvents = result.filter((r: INodePropertyOptions) => (r.value as string).includes('SUBSCRIPTION'));
      expect(subscriptionEvents.length).toBeGreaterThan(0);

      // Eventos de área de membros
      const clubEvents = result.filter((r: INodePropertyOptions) => (r.value as string).startsWith('CLUB_'));
      expect(clubEvents.length).toBeGreaterThan(0);
    });
  });

  describe('7. getBillingCycles', () => {
    test('deve retornar ciclos de cobrança', async () => {
      const result = await getBillingCycles.call(mockContext);

      expect(result).toBeInstanceOf(Array);
      expect(result.length).toBeGreaterThan(0);

      // Verificar estrutura
      result.forEach((option: INodePropertyOptions) => {
        expect(option).toHaveProperty('name');
        expect(option).toHaveProperty('value');
        expect(option).toHaveProperty('description');
      });

      // Verificar ciclos comuns
      const values = result.map((r: INodePropertyOptions) => r.value);
      expect(values).toContain('MONTHLY');
      expect(values).toContain('QUARTERLY');
      expect(values).toContain('ANNUAL');
    });

    test('deve ter descrições que explicam a frequência', async () => {
      const result = await getBillingCycles.call(mockContext);

      const monthly = result.find((r: INodePropertyOptions) => r.value === 'MONTHLY');
      expect(monthly?.description).toContain('mês');

      const annual = result.find((r: INodePropertyOptions) => r.value === 'ANNUAL');
      expect(annual?.description).toContain('ano');
    });
  });

  describe('8. getRefundReasons', () => {
    test('deve retornar motivos de reembolso', async () => {
      const result = await getRefundReasons.call(mockContext);

      expect(result).toBeInstanceOf(Array);
      expect(result.length).toBeGreaterThan(0);

      // Verificar estrutura
      result.forEach((option: INodePropertyOptions) => {
        expect(option).toHaveProperty('name');
        expect(option).toHaveProperty('value');
        expect(option).toHaveProperty('description');
      });

      // Verificar motivos principais
      const values = result.map((r: INodePropertyOptions) => r.value);
      expect(values).toContain('CUSTOMER_REQUEST');
      expect(values).toContain('NOT_DELIVERED');
      expect(values).toContain('DISSATISFACTION');
    });

    test('deve ter motivos relevantes para e-commerce', async () => {
      const result = await getRefundReasons.call(mockContext);

      const names = result.map((r: INodePropertyOptions) => r.name);
      expect(names).toContain('Solicitação do Cliente');
      expect(names).toContain('Produto Não Entregue');
      expect(names).toContain('Insatisfação');
    });
  });

  describe('Performance e Cache', () => {
    test('múltiplas chamadas devem usar cache', async () => {
      const startTime = performance.now();

      // Primeira chamada (miss)
      const result1 = await getSubscriptionStatuses.call(mockContext);

      // Segunda chamada (hit) - deve ser muito mais rápida
      const result2 = await getSubscriptionStatuses.call(mockContext);

      const endTime = performance.now();

      expect(result1).toEqual(result2);
      expect(endTime - startTime).toBeLessThan(50); // Muito rápido com cache
    });

    test('todos os métodos devem responder em <500ms', async () => {
      const methods = [
        getSubscriptionStatuses,
        getTimeRangePresets,
        getPaymentMethods,
        getCurrencies,
        getCouponTypes,
        getEventTypes,
        getBillingCycles,
        getRefundReasons
      ];

      for (const method of methods) {
        const startTime = performance.now();
        await method.call(mockContext);
        const endTime = performance.now();

        expect(endTime - startTime).toBeLessThan(500);
      }
    });
  });

  describe('Conformidade com RFC-009', () => {
    test('todos os 8 métodos devem estar implementados', () => {
      const methods = [
        getSubscriptionStatuses,
        getTimeRangePresets,
        getPaymentMethods,
        getCurrencies,
        getCouponTypes,
        getEventTypes,
        getBillingCycles,
        getRefundReasons
      ];

      methods.forEach(method => {
        expect(typeof method).toBe('function');
      });

      expect(methods.length).toBe(8);
    });

    test('todos devem retornar INodePropertyOptions[]', async () => {
      const methods = [
        getSubscriptionStatuses,
        getTimeRangePresets,
        getPaymentMethods,
        getCurrencies,
        getCouponTypes,
        getEventTypes,
        getBillingCycles,
        getRefundReasons
      ];

      for (const method of methods) {
        const result = await method.call(mockContext);

        expect(result).toBeInstanceOf(Array);
        result.forEach((option: INodePropertyOptions) => {
          expect(option).toHaveProperty('name');
          expect(option).toHaveProperty('value');
          expect(typeof option.name).toBe('string');
          expect(typeof option.value).toBe('string');
        });
      }
    });

    test('todas as descrições devem ser AI-friendly', async () => {
      const methods = [
        getSubscriptionStatuses,
        getTimeRangePresets,
        getPaymentMethods,
        getCurrencies,
        getCouponTypes,
        getEventTypes,
        getBillingCycles,
        getRefundReasons
      ];

      for (const method of methods) {
        const result = await method.call(mockContext);

        result.forEach((option: INodePropertyOptions) => {
          if (option.description) {
            // Descrição deve ser informativa
            expect(option.description.length).toBeGreaterThan(5);
            
            // Não deve ser apenas repetição do nome
            expect(option.description.toLowerCase()).not.toBe(option.name.toLowerCase());
            
            // Deve fornecer contexto útil
            expect(option.description).toMatch(/[a-záàâãäéêíóõôúü]/i); // Contém texto em português
          }
        });
      }
    });
  });

  describe('Natural Language Mapping', () => {
    test('subscription statuses devem mapear linguagem natural', async () => {
      const result = await getSubscriptionStatuses.call(mockContext);
      
      // Verificar se nomes são em português e valores em inglês
      const active = result.find((r: INodePropertyOptions) => r.value === 'ACTIVE');
      expect(active?.name).toBe('Ativa');
      
      const canceled = result.find((r: INodePropertyOptions) => r.value === 'CANCELLED_BY_CUSTOMER');
      expect(canceled?.name).toBe('Cancelada pelo Cliente');
    });

    test('payment methods devem usar termos brasileiros', async () => {
      const result = await getPaymentMethods.call(mockContext);
      
      const pix = result.find((r: INodePropertyOptions) => r.value === 'PIX');
      expect(pix?.name).toBe('PIX');
      
      const boleto = result.find((r: INodePropertyOptions) => r.value === 'BILLET');
      expect(boleto?.name).toBe('Boleto Bancário');
    });

    test('time ranges devem usar português', async () => {
      const result = await getTimeRangePresets.call(mockContext);
      
      const names = result.map((r: INodePropertyOptions) => r.name);
      expect(names).toContain('Hoje');
      expect(names).toContain('Ontem');
      expect(names).toContain('Últimos 7 dias');
      expect(names).toContain('Mês atual');
    });
  });
});