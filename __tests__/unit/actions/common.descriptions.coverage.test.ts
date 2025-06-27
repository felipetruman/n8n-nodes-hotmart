import { createQuickPeriodOption } from '../../../n8n-hotmart/nodes/Hotmart/v1/actions/common.descriptions';

describe('Common Descriptions - Line Coverage', () => {
  describe('createQuickPeriodOption', () => {
    it('deve processar context undefined corretamente', () => {
      // Linha 400: function com parâmetro default
      const result = createQuickPeriodOption();
      
      expect(result).toBeDefined();
      expect(result.options).toBeDefined();
      expect(Array.isArray(result.options)).toBe(true);
    });

    it('deve processar context general explicitamente', () => {
      const result = createQuickPeriodOption('general');
      
      expect(result).toBeDefined();
      expect(result.options).toBeDefined();
    });

    it('deve processar context subscription', () => {
      const result = createQuickPeriodOption('subscription');
      
      expect(result).toBeDefined();
      expect(result.options).toBeDefined();
    });

    it('deve processar context transactions', () => {
      const result = createQuickPeriodOption('transactions');
      
      expect(result).toBeDefined();
      expect(result.options).toBeDefined();
    });
  });
});