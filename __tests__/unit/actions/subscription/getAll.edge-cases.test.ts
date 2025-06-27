import { IExecuteFunctions } from 'n8n-workflow';
import { execute } from '../../../../n8n-hotmart/nodes/Hotmart/v1/actions/subscription/getAll.operation';
import { createMockExecuteFunctions } from '../../../helpers/testHelpers';

// Mock do módulo request
jest.mock('../../../../n8n-hotmart/nodes/Hotmart/v1/transport/requestTyped', () => ({
  hotmartApiRequestTyped: jest.fn()
}));

describe('subscription getAll - Edge Cases Coverage', () => {
  let mockContext: IExecuteFunctions;

  beforeEach(() => {
    mockContext = createMockExecuteFunctions();
    jest.clearAllMocks();
  });

  describe('Casos específicos não cobertos', () => {
    it('deve processar quickPeriod activeSubscriptions', async () => {
      const mockParams = {
        returnAll: false,
        limit: 10,
        productMode: 'all',
        statusMode: 'all',
        quickPeriod: 'activeSubscriptions',
        filters: {}
      };

      const { hotmartApiRequestTyped } = require('../../../../n8n-hotmart/nodes/Hotmart/v1/transport/requestTyped');
      hotmartApiRequestTyped.mockResolvedValue({
        items: [{ id: 1, status: 'ACTIVE' }],
        page_info: { total_results: 1 }
      });

      mockContext.getNodeParameter = jest.fn().mockImplementation((param: string) => {
        return mockParams[param as keyof typeof mockParams] || {};
      });

      // Mock do logger
      mockContext.logger = {
        debug: jest.fn(),
        warn: jest.fn(),
        error: jest.fn(),
        info: jest.fn()
      };

      const result = await execute.call(mockContext, [{ json: {} }]);
      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBe(true);
    });

    it('deve processar quickPeriod delayedSubscriptions', async () => {
      const mockParams = {
        returnAll: false,
        limit: 10,
        productMode: 'all',
        statusMode: 'all',
        quickPeriod: 'delayedSubscriptions',
        filters: {}
      };

      const { hotmartApiRequestTyped } = require('../../../../n8n-hotmart/nodes/Hotmart/v1/transport/requestTyped');
      hotmartApiRequestTyped.mockResolvedValue({
        items: [{ id: 1, status: 'DELAYED' }],
        page_info: { total_results: 1 }
      });

      mockContext.getNodeParameter = jest.fn().mockImplementation((param: string) => {
        return mockParams[param as keyof typeof mockParams] || {};
      });

      mockContext.logger = {
        debug: jest.fn(),
        warn: jest.fn(),
        error: jest.fn(),
        info: jest.fn()
      };

      const result = await execute.call(mockContext, [{ json: {} }]);
      expect(result).toBeDefined();
    });

    it('deve processar quickPeriod renewalPeriod', async () => {
      const mockParams = {
        returnAll: false,
        limit: 10,
        productMode: 'all',
        statusMode: 'all',
        quickPeriod: 'renewalPeriod',
        filters: {}
      };

      const { hotmartApiRequestTyped } = require('../../../../n8n-hotmart/nodes/Hotmart/v1/transport/requestTyped');
      hotmartApiRequestTyped.mockResolvedValue({
        items: [{ id: 1, status: 'ACTIVE' }],
        page_info: { total_results: 1 }
      });

      mockContext.getNodeParameter = jest.fn().mockImplementation((param: string) => {
        return mockParams[param as keyof typeof mockParams] || {};
      });

      mockContext.logger = {
        debug: jest.fn(),
        warn: jest.fn(),
        error: jest.fn(),
        info: jest.fn()
      };

      const result = await execute.call(mockContext, [{ json: {} }]);
      expect(result).toBeDefined();
    });

    it('deve processar quickPeriod renewal30Days', async () => {
      const mockParams = {
        returnAll: false,
        limit: 10,
        productMode: 'all',
        statusMode: 'all',
        quickPeriod: 'renewal30Days',
        filters: {}
      };

      const { hotmartApiRequestTyped } = require('../../../../n8n-hotmart/nodes/Hotmart/v1/transport/requestTyped');
      hotmartApiRequestTyped.mockResolvedValue({
        items: [{ id: 1, status: 'ACTIVE' }],
        page_info: { total_results: 1 }
      });

      mockContext.getNodeParameter = jest.fn().mockImplementation((param: string) => {
        return mockParams[param as keyof typeof mockParams] || {};
      });

      mockContext.logger = {
        debug: jest.fn(),
        warn: jest.fn(),
        error: jest.fn(),
        info: jest.fn()
      };

      const result = await execute.call(mockContext, [{ json: {} }]);
      expect(result).toBeDefined();
    });

    it('deve processar quickPeriod churnRisk', async () => {
      const mockParams = {
        returnAll: false,
        limit: 10,
        productMode: 'all',
        statusMode: 'all',
        quickPeriod: 'churnRisk',
        filters: {}
      };

      const { hotmartApiRequestTyped } = require('../../../../n8n-hotmart/nodes/Hotmart/v1/transport/requestTyped');
      hotmartApiRequestTyped.mockResolvedValue({
        items: [{ id: 1, status: 'ACTIVE' }],
        page_info: { total_results: 1 }
      });

      mockContext.getNodeParameter = jest.fn().mockImplementation((param: string) => {
        return mockParams[param as keyof typeof mockParams] || {};
      });

      mockContext.logger = {
        debug: jest.fn(),
        warn: jest.fn(),
        error: jest.fn(),
        info: jest.fn()
      };

      const result = await execute.call(mockContext, [{ json: {} }]);
      expect(result).toBeDefined();
    });

    it('deve processar quickPeriod recentCancellations', async () => {
      const mockParams = {
        returnAll: false,
        limit: 10,
        productMode: 'all',
        statusMode: 'all',
        quickPeriod: 'recentCancellations',
        filters: {}
      };

      const { hotmartApiRequestTyped } = require('../../../../n8n-hotmart/nodes/Hotmart/v1/transport/requestTyped');
      hotmartApiRequestTyped.mockResolvedValue({
        items: [{ id: 1, status: 'CANCELLED' }],
        page_info: { total_results: 1 }
      });

      mockContext.getNodeParameter = jest.fn().mockImplementation((param: string) => {
        return mockParams[param as keyof typeof mockParams] || {};
      });

      mockContext.logger = {
        debug: jest.fn(),
        warn: jest.fn(),
        error: jest.fn(),
        info: jest.fn()
      };

      const result = await execute.call(mockContext, [{ json: {} }]);
      expect(result).toBeDefined();
    });

    it('deve processar productMode list com productId', async () => {
      const mockParams = {
        returnAll: false,
        limit: 10,
        productMode: 'list',
        productId: '1234567',
        statusMode: 'all',
        quickPeriod: 'last30Days',
        filters: {}
      };

      const { hotmartApiRequestTyped } = require('../../../../n8n-hotmart/nodes/Hotmart/v1/transport/requestTyped');
      hotmartApiRequestTyped.mockResolvedValue({
        items: [{ id: 1, product_id: '1234567' }],
        page_info: { total_results: 1 }
      });

      mockContext.getNodeParameter = jest.fn().mockImplementation((param: string) => {
        return mockParams[param as keyof typeof mockParams] || {};
      });

      mockContext.logger = {
        debug: jest.fn(),
        warn: jest.fn(),
        error: jest.fn(),
        info: jest.fn()
      };

      const result = await execute.call(mockContext, [{ json: {} }]);
      expect(result).toBeDefined();
      
      // Verificar se o debug foi chamado para product ID
      expect(mockContext.logger.debug).toHaveBeenCalledWith(
        'Product ID from list:',
        expect.objectContaining({
          productId: '1234567'
        })
      );
    });

    it('deve processar productMode manual com productIdManual', async () => {
      const mockParams = {
        returnAll: false,
        limit: 10,
        productMode: 'manual',
        productIdManual: '1234567',
        statusMode: 'all',
        quickPeriod: 'last30Days',
        filters: {}
      };

      const { hotmartApiRequestTyped } = require('../../../../n8n-hotmart/nodes/Hotmart/v1/transport/requestTyped');
      hotmartApiRequestTyped.mockResolvedValue({
        items: [{ id: 1, product_id: '1234567' }],
        page_info: { total_results: 1 }
      });

      mockContext.getNodeParameter = jest.fn().mockImplementation((param: string) => {
        return mockParams[param as keyof typeof mockParams] || {};
      });

      mockContext.logger = {
        debug: jest.fn(),
        warn: jest.fn(),
        error: jest.fn(),
        info: jest.fn()
      };

      const result = await execute.call(mockContext, [{ json: {} }]);
      expect(result).toBeDefined();
      
      // Verificar se o debug foi chamado para product ID manual
      expect(mockContext.logger.debug).toHaveBeenCalledWith(
        'Product ID manual:',
        expect.objectContaining({
          productIdManual: '1234567'
        })
      );
    });

    it('deve processar statusMode specific com status como string', async () => {
      const mockParams = {
        returnAll: false,
        limit: 10,
        productMode: 'all',
        statusMode: 'specific',
        status: 'ACTIVE',
        quickPeriod: 'last30Days',
        filters: {}
      };

      const { hotmartApiRequestTyped } = require('../../../../n8n-hotmart/nodes/Hotmart/v1/transport/requestTyped');
      hotmartApiRequestTyped.mockResolvedValue({
        items: [{ id: 1, status: 'ACTIVE' }],
        page_info: { total_results: 1 }
      });

      mockContext.getNodeParameter = jest.fn().mockImplementation((param: string) => {
        return mockParams[param as keyof typeof mockParams] || {};
      });

      mockContext.logger = {
        debug: jest.fn(),
        warn: jest.fn(),
        error: jest.fn(),
        info: jest.fn()
      };

      const result = await execute.call(mockContext, [{ json: {} }]);
      expect(result).toBeDefined();
    });

    it('deve processar statusMode specific com status como array', async () => {
      const mockParams = {
        returnAll: false,
        limit: 10,
        productMode: 'all',
        statusMode: 'specific',
        status: ['ACTIVE', 'DELAYED'],
        quickPeriod: 'last30Days',
        filters: {}
      };

      const { hotmartApiRequestTyped } = require('../../../../n8n-hotmart/nodes/Hotmart/v1/transport/requestTyped');
      hotmartApiRequestTyped.mockResolvedValue({
        items: [{ id: 1, status: 'ACTIVE' }],
        page_info: { total_results: 1 }
      });

      mockContext.getNodeParameter = jest.fn().mockImplementation((param: string) => {
        return mockParams[param as keyof typeof mockParams] || {};
      });

      mockContext.logger = {
        debug: jest.fn(),
        warn: jest.fn(),
        error: jest.fn(),
        info: jest.fn()
      };

      const result = await execute.call(mockContext, [{ json: {} }]);
      expect(result).toBeDefined();
    });

    it('deve processar statusMode manual', async () => {
      const mockParams = {
        returnAll: false,
        limit: 10,
        productMode: 'all',
        statusMode: 'manual',
        statusManual: 'ACTIVE,DELAYED',
        quickPeriod: 'last30Days',
        filters: {}
      };

      const { hotmartApiRequestTyped } = require('../../../../n8n-hotmart/nodes/Hotmart/v1/transport/requestTyped');
      hotmartApiRequestTyped.mockResolvedValue({
        items: [{ id: 1, status: 'ACTIVE' }],
        page_info: { total_results: 1 }
      });

      mockContext.getNodeParameter = jest.fn().mockImplementation((param: string) => {
        return mockParams[param as keyof typeof mockParams] || {};
      });

      mockContext.logger = {
        debug: jest.fn(),
        warn: jest.fn(),
        error: jest.fn(),
        info: jest.fn()
      };

      const result = await execute.call(mockContext, [{ json: {} }]);
      expect(result).toBeDefined();
    });
  });
});