import {
  getSubscriptionStatuses,
  getTimeRangePresets,
  getPaymentMethods,
  getCurrencies,
  getCouponTypes,
  getEventTypes,
  getBillingCycles,
  getRefundReasons,
  getBillingTypes,
  getRecurrencyStatuses,
  getPurchaseStatuses,
  getPaymentTypes
} from '../../../n8n-hotmart/nodes/Hotmart/v1/methods/loadOptionsEnhanced';
import { ILoadOptionsFunctions } from 'n8n-workflow';

describe('loadOptionsEnhanced', () => {
  let mockThis: ILoadOptionsFunctions;

  beforeEach(() => {
    mockThis = {
      getNode: jest.fn().mockReturnValue({ name: 'Hotmart' }),
      logger: {
        debug: jest.fn(),
        error: jest.fn(),
        info: jest.fn(),
        warn: jest.fn(),
      },
    } as unknown as ILoadOptionsFunctions;
  });

  describe('getSubscriptionStatuses', () => {
    it('should return all subscription status options', async () => {
      const result = await getSubscriptionStatuses.call(mockThis);

      expect(result).toContainEqual({
        name: 'Ativa',
        value: 'ACTIVE',
        description: 'Assinatura ativa e em dia com pagamentos'
      });

      expect(result).toContainEqual({
        name: 'Cancelada pelo Cliente',
        value: 'CANCELLED_BY_CUSTOMER',
        description: 'Assinatura cancelada pelo próprio cliente'
      });

      expect(result.length).toBeGreaterThan(5);
    });
  });

  describe('getTimeRangePresets', () => {
    it('should return time range preset options', async () => {
      const result = await getTimeRangePresets.call(mockThis);

      // Verifica que tem opções de período
      expect(result.length).toBeGreaterThan(0);
      
      // Verifica que tem a opção "Hoje"
      const todayOption = result.find((opt: any) => opt.name === 'Hoje');
      expect(todayOption).toBeDefined();
      expect(todayOption?.description).toBe('Apenas dados de hoje');
      
      // Verifica que tem a opção "Últimos 30 dias"
      const last30Option = result.find((opt: any) => opt.name === 'Últimos 30 dias');
      expect(last30Option).toBeDefined();
      expect(last30Option?.description).toBe('Último mês incluindo hoje');
    });
  });

  describe('getPaymentMethods', () => {
    it('should return payment method options', async () => {
      const result = await getPaymentMethods.call(mockThis);

      expect(result).toContainEqual({
        name: 'Cartão de Crédito',
        value: 'CREDIT_CARD',
        description: 'Pagamento via cartão de crédito'
      });

      expect(result).toContainEqual({
        name: 'PIX',
        value: 'PIX',
        description: 'Pagamento instantâneo via PIX'
      });

      expect(result).toContainEqual({
        name: 'Boleto Bancário',
        value: 'BILLET',
        description: 'Pagamento via boleto'
      });
    });
  });

  describe('getCurrencies', () => {
    it('should return currency options', async () => {
      const result = await getCurrencies.call(mockThis);

      expect(result).toContainEqual({
        name: 'Real Brasileiro (BRL)',
        value: 'BRL',
        description: 'Moeda brasileira'
      });

      expect(result).toContainEqual({
        name: 'Dólar Americano (USD)',
        value: 'USD',
        description: 'Moeda americana'
      });

      expect(result).toContainEqual({
        name: 'Euro (EUR)',
        value: 'EUR',
        description: 'Moeda europeia'
      });
    });
  });

  describe('getCouponTypes', () => {
    it('should return coupon type options', async () => {
      const result = await getCouponTypes.call(mockThis);

      expect(result).toContainEqual({
        name: 'Percentual',
        value: 'PERCENTAGE',
        description: 'Desconto em percentual do valor'
      });

      expect(result).toContainEqual({
        name: 'Valor Fixo',
        value: 'FIXED',
        description: 'Desconto de valor fixo'
      });
    });
  });

  describe('getEventTypes', () => {
    it('should return event type options', async () => {
      const result = await getEventTypes.call(mockThis);

      expect(result).toContainEqual({
        name: 'Compra Aprovada',
        value: 'PURCHASE_APPROVED',
        description: 'Quando uma compra é aprovada'
      });

      expect(result).toContainEqual({
        name: 'Compra Completa',
        value: 'PURCHASE_COMPLETE',
        description: 'Quando uma compra é finalizada com sucesso'
      });

      expect(result).toContainEqual({
        name: 'Assinatura Cancelada',
        value: 'SUBSCRIPTION_CANCELLATION',
        description: 'Quando uma assinatura é cancelada'
      });
    });
  });

  describe('getBillingCycles', () => {
    it('should return billing cycle options', async () => {
      const result = await getBillingCycles.call(mockThis);

      expect(result).toContainEqual({
        name: 'Mensal',
        value: 'MONTHLY',
        description: 'Cobrança a cada mês'
      });

      expect(result).toContainEqual({
        name: 'Anual',
        value: 'ANNUAL',
        description: 'Cobrança a cada ano'
      });

      expect(result).toContainEqual({
        name: 'Semanal',
        value: 'WEEKLY',
        description: 'Cobrança a cada semana'
      });
    });
  });

  describe('getRefundReasons', () => {
    it('should return refund reason options', async () => {
      const result = await getRefundReasons.call(mockThis);

      expect(result).toContainEqual({
        name: 'Solicitação do Cliente',
        value: 'CUSTOMER_REQUEST',
        description: 'Cliente solicitou o reembolso'
      });

      expect(result).toContainEqual({
        name: 'Garantia',
        value: 'WARRANTY',
        description: 'Dentro do prazo de garantia'
      });

      expect(result).toContainEqual({
        name: 'Erro no Pedido',
        value: 'ORDER_ERROR',
        description: 'Erro no processamento do pedido'
      });
    });
  });

  describe('getBillingTypes', () => {
    it('should return billing type options', async () => {
      const result = await getBillingTypes.call(mockThis);

      expect(result).toContainEqual({
        name: 'Assinatura',
        value: 'SUBSCRIPTION',
        description: 'Pagamento recorrente de assinatura regular'
      });

      expect(result).toContainEqual({
        name: 'Parcelamento Inteligente',
        value: 'SMART_INSTALLMENT',
        description: 'Cobrança de parcelamento inteligente'
      });
    });
  });

  describe('getRecurrencyStatuses', () => {
    it('should return recurrency status options', async () => {
      const result = await getRecurrencyStatuses.call(mockThis);

      expect(result).toContainEqual({
        name: 'Pago',
        value: 'PAID',
        description: 'Cobrança recorrente realizada com sucesso'
      });

      expect(result).toContainEqual({
        name: 'Não Pago',
        value: 'NOT_PAID',
        description: 'Cobrança recorrente ainda não foi paga'
      });

      expect(result).toContainEqual({
        name: 'Chargeback',
        value: 'CHARGEBACK',
        description: 'Chargeback foi solicitado pelo banco'
      });
    });
  });

  describe('getPurchaseStatuses', () => {
    it('should return purchase status options', async () => {
      const result = await getPurchaseStatuses.call(mockThis);

      expect(result).toContainEqual({
        name: 'Aprovada',
        value: 'APPROVED',
        description: 'Compra aprovada e processada com sucesso'
      });

      expect(result).toContainEqual({
        name: 'Cancelada',
        value: 'CANCELLED',
        description: 'Compra foi cancelada'
      });

      expect(result).toContainEqual({
        name: 'Completa',
        value: 'COMPLETE',
        description: 'Compra finalizada completamente'
      });
    });
  });

  describe('getPaymentTypes', () => {
    it('should return payment type options', async () => {
      const result = await getPaymentTypes.call(mockThis);

      expect(result).toContainEqual({
        name: 'Cartão de Crédito',
        value: 'CREDIT_CARD',
        description: 'Pagamento com cartão de crédito'
      });

      expect(result).toContainEqual({
        name: 'PIX',
        value: 'PIX',
        description: 'Pagamento instantâneo via PIX'
      });

      expect(result).toContainEqual({
        name: 'PayPal',
        value: 'PAYPAL',
        description: 'Pagamento via PayPal nacional'
      });
    });
  });
});