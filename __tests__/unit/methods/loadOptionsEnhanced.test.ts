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
} from '../../../nodes/Hotmart/v1/methods/loadOptionsEnhanced';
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

      expect(result).toContainEqual({
        name: 'Hoje',
        value: 'today',
        description: 'Das 00:00 até agora'
      });

      expect(result).toContainEqual({
        name: 'Últimos 30 dias',
        value: 'last30Days',
        description: 'API usa este período por padrão'
      });

      expect(result).toContainEqual({
        name: 'Personalizado',
        value: 'custom',
        description: 'Definir datas manualmente'
      });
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
        name: 'Boleto',
        value: 'BILLET',
        description: 'Pagamento via boleto bancário'
      });
    });
  });

  describe('getCurrencies', () => {
    it('should return currency options', async () => {
      const result = await getCurrencies.call(mockThis);

      expect(result).toContainEqual({
        name: 'Real Brasileiro (BRL)',
        value: 'BRL'
      });

      expect(result).toContainEqual({
        name: 'Dólar Americano (USD)',
        value: 'USD'
      });

      expect(result).toContainEqual({
        name: 'Euro (EUR)',
        value: 'EUR'
      });
    });
  });

  describe('getCouponTypes', () => {
    it('should return coupon type options', async () => {
      const result = await getCouponTypes.call(mockThis);

      expect(result).toContainEqual({
        name: 'Percentual',
        value: 'PERCENTAGE',
        description: 'Desconto em porcentagem do valor'
      });

      expect(result).toContainEqual({
        name: 'Valor Fixo',
        value: 'FIXED',
        description: 'Desconto de valor fixo em reais'
      });
    });
  });

  describe('getEventTypes', () => {
    it('should return event type options', async () => {
      const result = await getEventTypes.call(mockThis);

      expect(result).toContainEqual({
        name: 'Presencial',
        value: 'IN_PERSON',
        description: 'Evento presencial com local físico'
      });

      expect(result).toContainEqual({
        name: 'Online',
        value: 'ONLINE',
        description: 'Evento online/virtual'
      });

      expect(result).toContainEqual({
        name: 'Híbrido',
        value: 'HYBRID',
        description: 'Evento presencial e online'
      });
    });
  });

  describe('getBillingCycles', () => {
    it('should return billing cycle options', async () => {
      const result = await getBillingCycles.call(mockThis);

      expect(result).toContainEqual({
        name: 'Mensal',
        value: 'MONTHLY',
        description: 'Cobrança a cada 30 dias'
      });

      expect(result).toContainEqual({
        name: 'Anual',
        value: 'YEARLY',
        description: 'Cobrança a cada 365 dias'
      });

      expect(result).toContainEqual({
        name: 'Personalizado',
        value: 'CUSTOM',
        description: 'Período de cobrança personalizado'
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
        description: 'Reembolso dentro do prazo de garantia'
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
        name: 'Em Disputa',
        value: 'DISPUTE',
        description: 'Compra está em processo de disputa'
      });
    });
  });

  describe('getPaymentTypes', () => {
    it('should return payment type options', async () => {
      const result = await getPaymentTypes.call(mockThis);

      expect(result).toContainEqual({
        name: 'Cartão de Crédito',
        value: 'CREDIT_CARD',
        description: 'Pagamento via cartão de crédito'
      });

      expect(result).toContainEqual({
        name: 'PIX',
        value: 'PIX',
        description: 'Pagamento instantâneo via PIX - Caixa econômica e banco central'
      });

      expect(result).toContainEqual({
        name: 'PayPal',
        value: 'PAYPAL',
        description: 'Pagamento via PayPal'
      });
    });
  });
});