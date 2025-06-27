import {
  billingTypeOptions,
  recurrencyStatusOptions,
  paymentTypeOptions
} from '../../../../n8n-hotmart/nodes/Hotmart/v1/actions/subscription/constants';

describe('Subscription Constants', () => {
  describe('billingTypeOptions', () => {
    it('deve exportar array com opções de tipo de cobrança', () => {
      expect(Array.isArray(billingTypeOptions)).toBe(true);
      expect(billingTypeOptions.length).toBeGreaterThan(0);
    });

    it('deve conter as opções básicas de billing type', () => {
      const values = billingTypeOptions.map(opt => opt.value);
      expect(values).toContain('SUBSCRIPTION');
      expect(values).toContain('SMART_INSTALLMENT');
      expect(values).toContain('SMART_RECOVERY');
    });

    it('deve ter estrutura correta para cada opção', () => {
      billingTypeOptions.forEach(option => {
        expect(option).toHaveProperty('name');
        expect(option).toHaveProperty('value');
        expect(typeof option.name).toBe('string');
        expect(typeof option.value).toBe('string');
        expect(option.name.length).toBeGreaterThan(0);
        expect(option.value.length).toBeGreaterThan(0);
      });
    });
  });

  describe('recurrencyStatusOptions', () => {
    it('deve exportar array com opções de status de recorrência', () => {
      expect(Array.isArray(recurrencyStatusOptions)).toBe(true);
      expect(recurrencyStatusOptions.length).toBeGreaterThan(0);
    });

    it('deve conter as opções básicas de recurrency status', () => {
      const values = recurrencyStatusOptions.map(opt => opt.value);
      expect(values).toContain('PAID');
      expect(values).toContain('NOT_PAID');
      expect(values).toContain('CLAIMED');
      expect(values).toContain('REFUNDED');
      expect(values).toContain('CHARGEBACK');
    });

    it('deve ter estrutura correta para cada opção', () => {
      recurrencyStatusOptions.forEach(option => {
        expect(option).toHaveProperty('name');
        expect(option).toHaveProperty('value');
        expect(typeof option.name).toBe('string');
        expect(typeof option.value).toBe('string');
        expect(option.name.length).toBeGreaterThan(0);
        expect(option.value.length).toBeGreaterThan(0);
      });
    });
  });

  describe('paymentTypeOptions', () => {
    it('deve exportar array com opções de tipo de pagamento', () => {
      expect(Array.isArray(paymentTypeOptions)).toBe(true);
      expect(paymentTypeOptions.length).toBeGreaterThan(0);
    });

    it('deve conter as opções básicas de payment type', () => {
      const values = paymentTypeOptions.map(opt => opt.value);
      expect(values).toContain('PIX');
      expect(values).toContain('CREDIT_CARD');
      expect(values).toContain('BILLET');
      expect(values).toContain('PAYPAL');
    });

    it('deve ter estrutura correta para cada opção', () => {
      paymentTypeOptions.forEach(option => {
        expect(option).toHaveProperty('name');
        expect(option).toHaveProperty('value');
        expect(typeof option.name).toBe('string');
        expect(typeof option.value).toBe('string');
        expect(option.name.length).toBeGreaterThan(0);
        expect(option.value.length).toBeGreaterThan(0);
      });
    });

    it('deve ter pelo menos 10 tipos de pagamento diferentes', () => {
      expect(paymentTypeOptions.length).toBeGreaterThanOrEqual(10);
    });

    it('deve incluir métodos de pagamento brasileiros', () => {
      const values = paymentTypeOptions.map(opt => opt.value);
      expect(values).toContain('PIX');
      expect(values).toContain('PICPAY');
      expect(values).toContain('BILLET');
    });

    it('deve incluir métodos de pagamento internacionais', () => {
      const values = paymentTypeOptions.map(opt => opt.value);
      expect(values).toContain('PAYPAL');
      expect(values).toContain('PAYPAL_INTERNACIONAL');
      expect(values).toContain('GOOGLE_PAY');
      expect(values).toContain('SAMSUNG_PAY');
    });
  });

  describe('Validação de dados consistentes', () => {
    it('não deve ter valores duplicados em billingTypeOptions', () => {
      const values = billingTypeOptions.map(opt => opt.value);
      const uniqueValues = [...new Set(values)];
      expect(values.length).toBe(uniqueValues.length);
    });

    it('não deve ter valores duplicados em recurrencyStatusOptions', () => {
      const values = recurrencyStatusOptions.map(opt => opt.value);
      const uniqueValues = [...new Set(values)];
      expect(values.length).toBe(uniqueValues.length);
    });

    it('não deve ter valores duplicados em paymentTypeOptions', () => {
      const values = paymentTypeOptions.map(opt => opt.value);
      const uniqueValues = [...new Set(values)];
      expect(values.length).toBe(uniqueValues.length);
    });

    it('todos os values devem estar em maiúsculas', () => {
      const allOptions = [
        ...billingTypeOptions,
        ...recurrencyStatusOptions,
        ...paymentTypeOptions
      ];
      
      allOptions.forEach(option => {
        expect(option.value).toBe(option.value.toUpperCase());
      });
    });
  });
});