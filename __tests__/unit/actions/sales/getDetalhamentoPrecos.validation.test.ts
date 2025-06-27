import { IExecuteFunctions } from 'n8n-workflow';
import { execute } from '../../../../n8n-hotmart/nodes/Hotmart/v1/actions/sales/getDetalhamentoPrecos.operation';
import { createMockExecuteFunctions } from '../../../helpers/testHelpers';

// Mock do módulo request
jest.mock('../../../../n8n-hotmart/nodes/Hotmart/v1/transport/request', () => ({
  hotmartApiRequest: jest.fn()
}));

// Mock do módulo getAllItems
jest.mock('../../../../n8n-hotmart/nodes/Hotmart/v1/helpers/pagination', () => ({
  getAllItems: jest.fn()
}));

describe('getDetalhamentoPrecos - Validação de Parâmetros', () => {
  let mockContext: IExecuteFunctions;

  beforeEach(() => {
    mockContext = createMockExecuteFunctions();
    jest.clearAllMocks();
  });

  describe('Validação de Product ID Manual', () => {
    it('deve aceitar product_id válido (apenas números)', async () => {
      const mockParams = {
        returnAll: false,
        limit: 10,
        productFilterMode: 'manual',
        productIdManual: '1234567',
        transactionStatusMode: 'all',
        paymentTypeMode: 'all',
        quickPeriod: 'last30Days',
        filters: {}
      };

      const { hotmartApiRequest } = require('../../../../n8n-hotmart/nodes/Hotmart/v1/transport/request');
      hotmartApiRequest.mockResolvedValue({
        items: [{ id: 1, price: 100.50 }]
      });

      mockContext.getNodeParameter = jest.fn().mockImplementation((param: string) => {
        return mockParams[param as keyof typeof mockParams] || {};
      });

      const result = await execute.call(mockContext, [{ json: {} }]);
      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBe(true);
    });
  });

  describe('Validação de Transaction Status Manual', () => {
    it('deve aceitar transactionStatus válido', async () => {
      const mockParams = {
        returnAll: false,
        limit: 10,
        productFilterMode: 'all',
        transactionStatusMode: 'manual',
        transactionStatusManual: 'APPROVED',
        paymentTypeMode: 'all',
        quickPeriod: 'last30Days',
        filters: {}
      };

      const { hotmartApiRequest } = require('../../../../n8n-hotmart/nodes/Hotmart/v1/transport/request');
      hotmartApiRequest.mockResolvedValue({
        items: [{ id: 1, price: 100.50 }]
      });

      mockContext.getNodeParameter = jest.fn().mockImplementation((param: string) => {
        return mockParams[param as keyof typeof mockParams] || {};
      });

      const result = await execute.call(mockContext, [{ json: {} }]);
      expect(result).toBeDefined();
    });
  });

  describe('Validação de Payment Type Manual', () => {
    it('deve aceitar paymentType válido', async () => {
      const mockParams = {
        returnAll: false,
        limit: 10,
        productFilterMode: 'all',
        transactionStatusMode: 'all',
        paymentTypeMode: 'manual',
        paymentTypeManual: 'CREDIT_CARD',
        quickPeriod: 'last30Days',
        filters: {}
      };

      const { hotmartApiRequest } = require('../../../../n8n-hotmart/nodes/Hotmart/v1/transport/request');
      hotmartApiRequest.mockResolvedValue({
        items: [{ id: 1, price: 100.50 }]
      });

      mockContext.getNodeParameter = jest.fn().mockImplementation((param: string) => {
        return mockParams[param as keyof typeof mockParams] || {};
      });

      const result = await execute.call(mockContext, [{ json: {} }]);
      expect(result).toBeDefined();
    });
  });

  describe('Cenários com returnAll = true', () => {
    it('deve processar múltiplas páginas quando returnAll é true', async () => {
      const mockParams = {
        returnAll: true,
        maxResults: 100,
        productFilterMode: 'all',
        transactionStatusMode: 'all',
        paymentTypeMode: 'all',
        quickPeriod: 'last30Days',
        filters: {}
      };

      const { hotmartApiRequest } = require('../../../../n8n-hotmart/nodes/Hotmart/v1/transport/request');
      
      // Simula primeira página
      hotmartApiRequest.mockResolvedValueOnce({
        items: [{ id: 1, price: 100.50 }],
        page_info: {
          total_results: 2,
          next_page_token: 'token123'
        }
      });
      
      // Simula segunda página
      hotmartApiRequest.mockResolvedValueOnce({
        items: [{ id: 2, price: 200.75 }],
        page_info: {
          total_results: 2,
          next_page_token: null
        }
      });

      mockContext.getNodeParameter = jest.fn().mockImplementation((param: string) => {
        return mockParams[param as keyof typeof mockParams] || {};
      });

      const result = await execute.call(mockContext, [{ json: {} }]);
      expect(result).toBeDefined();
      expect(result[0]).toHaveLength(3); // 1 metadata + 2 items
      expect(hotmartApiRequest).toHaveBeenCalledTimes(2);
    });
  });

  describe('Processamento de filtros com datas', () => {
    it('deve processar startDate e endDate dos filtros', async () => {
      const mockParams = {
        returnAll: false,
        limit: 10,
        productFilterMode: 'all',
        transactionStatusMode: 'all',
        paymentTypeMode: 'all',
        quickPeriod: 'last30Days',
        filters: {
          startDate: '2024-01-01T00:00:00.000Z',
          endDate: '2024-01-31T23:59:59.999Z'
        }
      };

      const { hotmartApiRequest } = require('../../../../n8n-hotmart/nodes/Hotmart/v1/transport/request');
      hotmartApiRequest.mockResolvedValue({
        items: [{ id: 1, price: 100.50 }]
      });

      mockContext.getNodeParameter = jest.fn().mockImplementation((param: string) => {
        return mockParams[param as keyof typeof mockParams] || {};
      });

      const result = await execute.call(mockContext, [{ json: {} }]);
      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBe(true);
    });

    it('deve processar filtro de transaction', async () => {
      const mockParams = {
        returnAll: false,
        limit: 10,
        productFilterMode: 'all',
        transactionStatusMode: 'all',
        paymentTypeMode: 'all',
        quickPeriod: 'last30Days',
        filters: {
          transaction: 'HP12345678901234'
        }
      };

      const { hotmartApiRequest } = require('../../../../n8n-hotmart/nodes/Hotmart/v1/transport/request');
      hotmartApiRequest.mockResolvedValue({
        items: [{ id: 1, price: 100.50 }]
      });

      mockContext.getNodeParameter = jest.fn().mockImplementation((param: string) => {
        return mockParams[param as keyof typeof mockParams] || {};
      });

      const result = await execute.call(mockContext, [{ json: {} }]);
      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBe(true);
    });
  });

  describe('Processamento de quickPeriod personalizado', () => {
    it('deve calcular datas para quickPeriod diferentes de last30Days', async () => {
      const mockParams = {
        returnAll: false,
        limit: 10,
        productFilterMode: 'all',
        transactionStatusMode: 'all',
        paymentTypeMode: 'all',
        quickPeriod: 'lastWeek',
        filters: {}
      };

      const { hotmartApiRequest } = require('../../../../n8n-hotmart/nodes/Hotmart/v1/transport/request');
      hotmartApiRequest.mockResolvedValue({
        items: [{ id: 1, price: 100.50 }]
      });

      mockContext.getNodeParameter = jest.fn().mockImplementation((param: string) => {
        return mockParams[param as keyof typeof mockParams] || {};
      });

      // Mock do logger para verificar se debug foi chamado
      mockContext.logger = {
        debug: jest.fn(),
        warn: jest.fn(),
        error: jest.fn(),
        info: jest.fn()
      };

      const result = await execute.call(mockContext, [{ json: {} }]);
      expect(result).toBeDefined();
      
      // Verificar se o debug foi chamado para período calculado
      expect(mockContext.logger.debug).toHaveBeenCalledWith(
        'Período rápido calculado para vendas:',
        expect.objectContaining({
          quickPeriod: 'lastWeek',
          startDate: expect.any(String),
          endDate: expect.any(String)
        })
      );
    });

    it('deve emitir warning para quickPeriod não reconhecido', async () => {
      const mockParams = {
        returnAll: false,
        limit: 10,
        productFilterMode: 'all',
        transactionStatusMode: 'all',
        paymentTypeMode: 'all',
        quickPeriod: 'invalidPeriod',
        filters: {}
      };

      const { hotmartApiRequest } = require('../../../../n8n-hotmart/nodes/Hotmart/v1/transport/request');
      hotmartApiRequest.mockResolvedValue({
        items: [{ id: 1, price: 100.50 }]
      });

      mockContext.getNodeParameter = jest.fn().mockImplementation((param: string) => {
        return mockParams[param as keyof typeof mockParams] || {};
      });

      // Mock do logger para verificar se warn foi chamado
      mockContext.logger = {
        debug: jest.fn(),
        warn: jest.fn(),
        error: jest.fn(),
        info: jest.fn()
      };

      const result = await execute.call(mockContext, [{ json: {} }]);
      expect(result).toBeDefined();
      
      // Verificar se o warning foi emitido
      expect(mockContext.logger.warn).toHaveBeenCalledWith(
        'Período rápido não reconhecido: invalidPeriod'
      );
    });
  });

  describe('Tratamento de erros', () => {
    it('deve tratar erro quando continueOnFail é true', async () => {
      const mockParams = {
        returnAll: false,
        limit: 10,
        productFilterMode: 'all',
        transactionStatusMode: 'all',
        paymentTypeMode: 'all',
        quickPeriod: 'last30Days',
        filters: {}
      };

      const { hotmartApiRequest } = require('../../../../n8n-hotmart/nodes/Hotmart/v1/transport/request');
      hotmartApiRequest.mockRejectedValue(new Error('API Error'));

      mockContext.getNodeParameter = jest.fn().mockImplementation((param: string) => {
        return mockParams[param as keyof typeof mockParams] || {};
      });

      mockContext.continueOnFail = jest.fn().mockReturnValue(true);

      const result = await execute.call(mockContext, [{ json: {} }]);
      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBe(true);
      // Quando continueOnFail é true, o resultado não deve ser vazio
      expect(result[0].length).toBeGreaterThan(0);
    });
  });

  describe('Cenários edge de filtros', () => {
    it('deve processar todos os tipos de filtro list', async () => {
      const mockParams = {
        returnAll: false,
        limit: 10,
        productFilterMode: 'list',
        productId: '1234567',
        transactionStatusMode: 'list',
        transactionStatus: 'APPROVED',
        paymentTypeMode: 'list',
        paymentType: 'CREDIT_CARD',
        quickPeriod: 'last30Days',
        filters: {}
      };

      const { hotmartApiRequest } = require('../../../../n8n-hotmart/nodes/Hotmart/v1/transport/request');
      hotmartApiRequest.mockResolvedValue({
        items: [{ id: 1, price: 100.50 }]
      });

      mockContext.getNodeParameter = jest.fn().mockImplementation((param: string) => {
        return mockParams[param as keyof typeof mockParams] || {};
      });

      const result = await execute.call(mockContext, [{ json: {} }]);
      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBe(true);
    });
  });
});