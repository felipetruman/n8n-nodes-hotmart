import { createMockExecuteFunction } from '../../../helpers/mocks';
import type { IExecuteFunctions, INodeExecutionData } from 'n8n-workflow';
import { execute as getAllExecute } from '../../../../nodes/Hotmart/v1/actions/subscription/getAll.operation';
import { execute as getSummaryExecute } from '../../../../nodes/Hotmart/v1/actions/subscription/getSummary.operation';

describe('Custom Response Feature', () => {
  let mockThis: IExecuteFunctions;
  let items: INodeExecutionData[];

  beforeEach(() => {
    items = [{ json: {} }];
  });

  describe('subscription.getAll', () => {
    beforeEach(() => {
      mockThis = createMockExecuteFunction({
        getNodeParameter: jest.fn((paramName: string, itemIndex: number, defaultValue?: any) => {
          const params: any = {
            resource: 'subscription',
            operation: 'getAll',
            customResponse: 'subscriber_code,status',
            returnAll: false,
            limit: 10,
            quickPeriod: 'last30Days',
            productMode: 'all',
            statusMode: 'all',
            filters: {},
            maxResults: 100,
          };
          return params[paramName] !== undefined ? params[paramName] : defaultValue;
        }),
        helpers: {
          requestWithAuthentication: jest.fn(),
        },
      });

      // Mock API response
      (mockThis.helpers.requestWithAuthentication as jest.Mock).mockResolvedValue({
        items: [
          {
            subscriber_code: 'SUB001',
            status: 'ACTIVE',
            plan: { name: 'Premium', price: 99.90 },
            subscriber: { email: 'test@example.com', name: 'Test User' },
            product: { name: 'Product 1', id: 123456 },
          },
          {
            subscriber_code: 'SUB002',
            status: 'DELAYED',
            plan: { name: 'Basic', price: 49.90 },
            subscriber: { email: 'test2@example.com', name: 'Test User 2' },
            product: { name: 'Product 2', id: 789012 },
          },
        ],
        page_info: {
          results_per_page: 2,
          total_results: 2,
        },
      });
    });

    it('should add select parameter when customResponse is provided', async () => {
      await getAllExecute.call(mockThis, items);

      const lastCall = mockThis.helpers.requestWithAuthentication.mock.calls[0];
      const options = lastCall[2];
      
      expect(options.qs).toHaveProperty('select', 'subscriber_code,status');
    });

    it('should log Custom Response activation', async () => {
      await getAllExecute.call(mockThis, items);

      expect(mockThis.logger.info).toHaveBeenCalledWith(
        'Custom Response ativado:',
        { select: 'subscriber_code,status' }
      );
    });

    it('should not add select parameter when customResponse is empty', async () => {
      (mockThis.getNodeParameter as jest.Mock).mockImplementation((parameterName: string, itemIndex: number, defaultValue?: any) => {
        const params: any = {
          resource: 'subscription',
          operation: 'getAll',
          customResponse: '',
          returnAll: false,
          limit: 10,
          quickPeriod: 'last30Days',
          productMode: 'all',
          statusMode: 'all',
          filters: {},
          maxResults: 100,
        };
        return params[parameterName] !== undefined ? params[parameterName] : defaultValue;
      });

      await getAllExecute.call(mockThis, items);

      const lastCall = mockThis.helpers.requestWithAuthentication.mock.calls[0];
      const options = lastCall[2];
      
      expect(options.qs).not.toHaveProperty('select');
    });

    it('should handle complex field paths', async () => {
      (mockThis.getNodeParameter as jest.Mock).mockImplementation((parameterName: string, itemIndex: number, defaultValue?: any) => {
        const params: any = {
          resource: 'subscription',
          operation: 'getAll',
          customResponse: 'plan.name,subscriber.email,product.id',
          returnAll: false,
          limit: 10,
          quickPeriod: 'last30Days',
          productMode: 'all',
          statusMode: 'all',
          filters: {},
          maxResults: 100,
        };
        return params[parameterName] !== undefined ? params[parameterName] : defaultValue;
      });

      await getAllExecute.call(mockThis, items);

      const lastCall = mockThis.helpers.requestWithAuthentication.mock.calls[0];
      const options = lastCall[2];
      
      expect(options.qs).toHaveProperty('select', 'plan.name,subscriber.email,product.id');
    });
  });

  describe('subscription.getSummary', () => {
    beforeEach(() => {
      mockThis = createMockExecuteFunction({
        getNodeParameter: jest.fn((paramName: string, itemIndex: number, defaultValue?: any) => {
          const params: any = {
            resource: 'subscription',
            operation: 'getSummary',
            customResponse: 'product.name,total_active',
            returnAll: true,
            quickPeriod: 'last30Days',
            productId: '',
            filters: {},
            maxResults: 100,
          };
          return params[paramName] !== undefined ? params[paramName] : defaultValue;
        }),
        helpers: {
          requestWithAuthentication: jest.fn(),
        },
      });

      // Mock API response
      (mockThis.helpers.requestWithAuthentication as jest.Mock).mockResolvedValue({
        items: [
          {
            product: { id: 123456, name: 'Product 1', ucode: 'PROD1' },
            plan: { id: 1, name: 'Monthly', recurrency_period: 30 },
            total_active: 150,
            new_subscriptions: 10,
            cancellations: 5,
          },
          {
            product: { id: 789012, name: 'Product 2', ucode: 'PROD2' },
            plan: { id: 2, name: 'Annual', recurrency_period: 365 },
            total_active: 38,
            new_subscriptions: 2,
            cancellations: 1,
          },
        ],
        page_info: {
          results_per_page: 2,
        },
      });
    });

    it('should add select parameter to getSummary', async () => {
      await getSummaryExecute.call(mockThis, items);

      const lastCall = mockThis.helpers.requestWithAuthentication.mock.calls[0];
      const options = lastCall[2];
      
      expect(options.qs).toHaveProperty('select', 'product.name,total_active');
    });

    it('should log Custom Response activation for getSummary', async () => {
      await getSummaryExecute.call(mockThis, items);

      expect(mockThis.logger.info).toHaveBeenCalledWith(
        'Custom Response ativado no getSummary:',
        { select: 'product.name,total_active' }
      );
    });

    it('should optimize response for counting', async () => {
      (mockThis.getNodeParameter as jest.Mock).mockImplementation((parameterName: string, itemIndex: number, defaultValue?: any) => {
        const params: any = {
          resource: 'subscription',
          operation: 'getSummary',
          customResponse: 'total_active',
          returnAll: true,
          quickPeriod: 'last30Days',
          productId: '',
          filters: {},
          maxResults: 100,
        };
        return params[parameterName] !== undefined ? params[parameterName] : defaultValue;
      });

      await getSummaryExecute.call(mockThis, items);

      const lastCall = mockThis.helpers.requestWithAuthentication.mock.calls[0];
      const options = lastCall[2];
      
      expect(options.qs).toHaveProperty('select', 'total_active');
    });
  });

  describe('AI Agent Use Cases', () => {
    it('should handle AI agent counting request efficiently', async () => {
      // Simular pergunta: "quantas assinaturas existem?"
      mockThis = createMockExecuteFunction({
        getNodeParameter: jest.fn((paramName: string, itemIndex: number, defaultValue?: any) => {
          const params: any = {
            resource: 'subscription',
            operation: 'getAll',
            customResponse: 'subscriber_code', // Mínimo para contar
            returnAll: true,
            quickPeriod: 'last30Days',
            productMode: 'all',
            statusMode: 'all',
            filters: {},
            maxResults: 500,
          };
          return params[paramName] !== undefined ? params[paramName] : defaultValue;
        }),
        helpers: {
          requestWithAuthentication: jest.fn(),
        },
      });

      (mockThis.helpers.requestWithAuthentication as jest.Mock).mockResolvedValue({
        items: Array(188).fill({ subscriber_code: 'SUB' }),
        page_info: { results_per_page: 188 },
      });

      const result = await getAllExecute.call(mockThis, items);

      // Verificar que apenas o campo necessário foi solicitado
      const lastCall = mockThis.helpers.requestWithAuthentication.mock.calls[0];
      expect(lastCall[2].qs.select).toBe('subscriber_code');

      // AI pode facilmente contar os resultados
      expect(result[0].length).toBe(188);
    });

    it('should handle AI agent status analysis request', async () => {
      // Simular pergunta: "qual o status das assinaturas?"
      mockThis = createMockExecuteFunction({
        getNodeParameter: jest.fn((paramName: string, itemIndex: number, defaultValue?: any) => {
          const params: any = {
            resource: 'subscription',
            operation: 'getAll',
            customResponse: 'subscriber_code,status,date_subscription',
            returnAll: false,
            limit: 50,
            quickPeriod: 'last30Days',
            productMode: 'all',
            statusMode: 'all',
            filters: {},
            maxResults: 100,
          };
          return params[paramName] !== undefined ? params[paramName] : defaultValue;
        }),
        helpers: {
          requestWithAuthentication: jest.fn(),
        },
      });

      await getAllExecute.call(mockThis, items);

      const lastCall = mockThis.helpers.requestWithAuthentication.mock.calls[0];
      expect(lastCall[2].qs.select).toBe('subscriber_code,status,date_subscription');
    });
  });
});