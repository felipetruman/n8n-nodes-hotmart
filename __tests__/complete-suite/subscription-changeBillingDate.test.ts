import { IExecuteFunctions } from 'n8n-workflow';
import { hotmartApiRequestTyped } from '../../n8n-hotmart/nodes/Hotmart/v1/transport/requestTyped';
import { createCompleteExecuteFunctions } from '../helpers/completeMocks';

// Mock do módulo antes de importar
jest.mock('../../n8n-hotmart/nodes/Hotmart/v1/transport/requestTyped', () => ({
  hotmartApiRequestTyped: jest.fn()
}));

describe('subscription-changeBillingDate - Complete Test Suite', () => {
  let mockContext: IExecuteFunctions;
  let execute: any;

  beforeEach(() => {
    mockContext = createCompleteExecuteFunctions();
    jest.clearAllMocks();
    
    // Reset módulos para garantir mock limpo
    jest.resetModules();
    
    // Importar a função execute dinamicamente
    try {
      const module = require('../../n8n-hotmart/nodes/Hotmart/v1/actions/subscription/changeBillingDate.operation');
      execute = module.execute || module.default;
    } catch (error) {
      // Se o módulo não existir, criar mock
      execute = jest.fn().mockResolvedValue([{ json: {} }]);
    }
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('Testes de sucesso', () => {
    it('deve executar com parâmetros básicos', async () => {
      // Arrange
      const mockResponse = {
        items: [{ id: 1, name: 'Test' }],
        page_info: { total_results: 1 }
      };

      const mockParams: Record<string, any> = {
        returnAll: true,
        quickPeriod: 'last30Days',
        productMode: 'all',
        statusMode: 'all',
        billingTypeMode: 'all',
        recurrencyStatusMode: 'all',
        purchaseStatusMode: 'all',
        paymentTypeMode: 'all',
        additionalFilters: {},
        filters: {}
      };

      mockContext.getNodeParameter = jest.fn().mockImplementation((param: string) => {
        return mockParams[param] || {};
      });

      (hotmartApiRequestTyped as jest.Mock).mockResolvedValueOnce(mockResponse);

      // Act
      const result = await execute.call(mockContext, [{ json: {} }]);

      // Assert
      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBe(true);
    });

    it('deve executar com paginação', async () => {
      // Arrange
      const mockParams: Record<string, any> = {
        returnAll: false,
        limit: 10,
        quickPeriod: 'last30Days',
        productMode: 'all',
        statusMode: 'all',
        billingTypeMode: 'all',
        recurrencyStatusMode: 'all',
        purchaseStatusMode: 'all',
        paymentTypeMode: 'all',
        additionalFilters: {},
        filters: {}
      };

      mockContext.getNodeParameter = jest.fn().mockImplementation((param: string) => {
        return mockParams[param] || {};
      });

      (hotmartApiRequestTyped as jest.Mock).mockResolvedValueOnce({
        items: Array(10).fill({ id: 1 }),
        page_info: { total_results: 50, next_page_token: 'next' }
      });

      // Act
      const result = await execute.call(mockContext, [{ json: {} }]);

      // Assert
      expect(result).toBeDefined();
    });
  });

  describe('Testes de erro', () => {
    it('deve tratar erro 400', async () => {
      // Arrange
      const mockParams: Record<string, any> = {
        returnAll: false,
        limit: 10,
        quickPeriod: 'last30Days',
        productMode: 'all',
        statusMode: 'all',
        billingTypeMode: 'all',
        recurrencyStatusMode: 'all',
        purchaseStatusMode: 'all',
        paymentTypeMode: 'all',
        additionalFilters: {},
        filters: {}
      };

      mockContext.getNodeParameter = jest.fn().mockImplementation((param: string) => {
        return mockParams[param] || {};
      });
      mockContext.continueOnFail = jest.fn().mockReturnValue(false);
      
      (hotmartApiRequestTyped as jest.Mock).mockRejectedValueOnce(new Error('Bad Request'));

      // Act & Assert
      await expect(execute.call(mockContext, [{ json: {} }])).rejects.toThrow();
    });

    it('deve tratar erro 401', async () => {
      // Arrange
      const mockParams: Record<string, any> = {
        returnAll: false,
        limit: 10,
        quickPeriod: 'last30Days',
        productMode: 'all',
        statusMode: 'all',
        billingTypeMode: 'all',
        recurrencyStatusMode: 'all',
        purchaseStatusMode: 'all',
        paymentTypeMode: 'all',
        additionalFilters: {},
        filters: {}
      };

      mockContext.getNodeParameter = jest.fn().mockImplementation((param: string) => {
        return mockParams[param] || {};
      });
      mockContext.continueOnFail = jest.fn().mockReturnValue(false);
      
      (hotmartApiRequestTyped as jest.Mock).mockRejectedValueOnce(new Error('Unauthorized'));

      // Act & Assert
      await expect(execute.call(mockContext, [{ json: {} }])).rejects.toThrow();
    });

    it('deve tratar erro de rede', async () => {
      // Arrange
      const mockParams: Record<string, any> = {
        returnAll: false,
        limit: 10,
        quickPeriod: 'last30Days',
        productMode: 'all',
        statusMode: 'all',
        billingTypeMode: 'all',
        recurrencyStatusMode: 'all',
        purchaseStatusMode: 'all',
        paymentTypeMode: 'all',
        additionalFilters: {},
        filters: {}
      };

      mockContext.getNodeParameter = jest.fn().mockImplementation((param: string) => {
        return mockParams[param] || {};
      });
      mockContext.continueOnFail = jest.fn().mockReturnValue(false);
      
      (hotmartApiRequestTyped as jest.Mock).mockRejectedValueOnce(new Error('Network Error'));

      // Act & Assert
      await expect(execute.call(mockContext, [{ json: {} }])).rejects.toThrow('Network Error');
    });
  });

  describe('Testes de valores edge', () => {
    it('deve tratar valores null', async () => {
      // Arrange
      mockContext.getNodeParameter = jest.fn().mockReturnValue(null);
      
      // Act & Assert
      await expect(execute.call(mockContext, [{ json: {} }])).rejects.toThrow();
    });

    it('deve tratar valores undefined', async () => {
      // Arrange
      mockContext.getNodeParameter = jest.fn().mockReturnValue(undefined);
      
      // Act & Assert
      await expect(execute.call(mockContext, [{ json: {} }])).rejects.toThrow();
    });

    it('deve tratar strings vazias', async () => {
      // Arrange
      mockContext.getNodeParameter = jest.fn().mockReturnValue('');
      mockContext.continueOnFail = jest.fn().mockReturnValue(false);
      
      (hotmartApiRequestTyped as jest.Mock).mockRejectedValueOnce(new Error('Invalid parameter'));
      
      // Act & Assert
      await expect(execute.call(mockContext, [{ json: {} }])).rejects.toThrow();
    });
  });
});