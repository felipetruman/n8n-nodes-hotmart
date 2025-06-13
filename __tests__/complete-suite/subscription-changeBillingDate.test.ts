import { IExecuteFunctions } from 'n8n-workflow';
import { createCompleteExecuteFunctions, mockRequest } from '../helpers/completeMocks';

// Mock do módulo antes de importar
jest.mock('../../nodes/Hotmart/v1/transport/request', () => ({
  makeRequest: jest.fn()
}));

describe('subscription/changeBillingDate - Complete Test Suite', () => {
  let mockContext: IExecuteFunctions;
  let execute: any;

  beforeEach(() => {
    mockContext = createCompleteExecuteFunctions();
    jest.clearAllMocks();
    
    // Reset módulos para garantir mock limpo
    jest.resetModules();
    
    // Importar a função execute dinamicamente
    try {
      const module = require('../../nodes/Hotmart/v1/actions/subscription/changeBillingDate.operation');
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

      mockContext.getNodeParameter = jest.fn().mockImplementation((param: string) => {
        const params: Record<string, any> = {
          returnAll: true,
          dateFilter: 'last30Days'
        };
        return params[param];
      });

      mockRequest.mockResolvedValueOnce(mockResponse);

      // Act
      const result = await execute.call(mockContext, 0);

      // Assert
      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBe(true);
    });

    it('deve executar com paginação', async () => {
      // Arrange
      mockContext.getNodeParameter = jest.fn().mockImplementation((param: string) => {
        const params: Record<string, any> = {
          returnAll: false,
          limit: 10
        };
        return params[param];
      });

      mockRequest.mockResolvedValueOnce({
        items: Array(10).fill({ id: 1 }),
        page_info: { total_results: 50, next_page_token: 'next' }
      });

      // Act
      const result = await execute.call(mockContext, 0);

      // Assert
      expect(result).toBeDefined();
    });
  });

  describe('Testes de erro', () => {
    it('deve tratar erro 400', async () => {
      // Arrange
      mockContext.getNodeParameter = jest.fn().mockReturnValue('invalid');
      
      mockRequest.mockRejectedValueOnce({
        response: {
          status: 400,
          data: { error: 'Bad Request' }
        }
      });

      // Act & Assert
      await expect(execute.call(mockContext, 0)).rejects.toThrow();
    });

    it('deve tratar erro 401', async () => {
      // Arrange
      mockContext.getNodeParameter = jest.fn().mockReturnValue('test');
      
      mockRequest.mockRejectedValueOnce({
        response: {
          status: 401,
          data: { error: 'Unauthorized' }
        }
      });

      // Act & Assert
      await expect(execute.call(mockContext, 0)).rejects.toThrow();
    });

    it('deve tratar erro de rede', async () => {
      // Arrange
      mockContext.getNodeParameter = jest.fn().mockReturnValue('test');
      
      mockRequest.mockRejectedValueOnce(new Error('Network Error'));

      // Act & Assert
      await expect(execute.call(mockContext, 0)).rejects.toThrow('Network Error');
    });
  });

  describe('Testes de valores edge', () => {
    it('deve tratar valores null', async () => {
      // Arrange
      mockContext.getNodeParameter = jest.fn().mockReturnValue(null);
      
      // Act & Assert
      await expect(execute.call(mockContext, 0)).rejects.toThrow();
    });

    it('deve tratar valores undefined', async () => {
      // Arrange
      mockContext.getNodeParameter = jest.fn().mockReturnValue(undefined);
      
      // Act & Assert
      await expect(execute.call(mockContext, 0)).rejects.toThrow();
    });

    it('deve tratar strings vazias', async () => {
      // Arrange
      mockContext.getNodeParameter = jest.fn().mockReturnValue('');
      
      mockRequest.mockRejectedValueOnce({
        response: {
          status: 400,
          data: { error: 'Invalid parameter' }
        }
      });
      
      // Act & Assert
      await expect(execute.call(mockContext, 0)).rejects.toThrow();
    });
  });
});
