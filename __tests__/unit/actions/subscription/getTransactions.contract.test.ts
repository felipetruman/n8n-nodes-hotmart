import { execute } from '../../../../n8n-hotmart/nodes/Hotmart/v1/actions/subscription/getTransactions.operation';
import { createMockExecuteFunctions } from '../../../helpers/testHelpers';
import * as requestTyped from '../../../../n8n-hotmart/nodes/Hotmart/v1/transport/requestTyped';

jest.mock('../../../../n8n-hotmart/nodes/Hotmart/v1/transport/requestTyped');

describe('subscription/getTransactions API Contract Tests', () => {
  let mockThis: any;
  let mockApiRequest: jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
    mockThis = createMockExecuteFunctions();
    mockApiRequest = requestTyped.hotmartApiRequestTyped as jest.Mock;
    
    // Mock credentials
    mockThis.getCredentials.mockResolvedValue({
      environment: 'production',
      clientId: 'test-client-id',
      clientSecret: 'test-client-secret'
    });
  });

  describe('Request Contract', () => {
    it('should send correct endpoint and method', async () => {
      mockThis.getNodeParameter.mockImplementation((param: string) => {
        if (param === 'productMode') return 'all';
        if (param === 'statusMode') return 'all';
        if (param === 'billingTypeMode') return 'all';
        if (param === 'recurrencyStatusMode') return 'all';
        if (param === 'purchaseStatusMode') return 'all';
        if (param === 'paymentTypeMode') return 'all';
        if (param === 'returnAll') return true;
        if (param === 'additionalFilters') return {};
        return undefined;
      });
      mockApiRequest.mockResolvedValue({ items: [] });

      await execute.call(mockThis, [{ json: {} }]);

      expect(mockApiRequest).toHaveBeenCalledWith(
        mockThis,
        'GET',
        '/payments/api/v1/subscriptions/transactions',
        {},
        expect.objectContaining({
          max_results: 500
        })
      );
    });

    it('should send correct query parameters when filters applied', async () => {
      mockThis.getNodeParameter.mockImplementation((param: string) => {
        if (param === 'productMode') return 'manual';
        if (param === 'productIdManual') return '1234567';
        if (param === 'statusMode') return 'manual';
        if (param === 'statusManual') return 'ACTIVE';
        if (param === 'billingTypeMode') return 'manual';
        if (param === 'billingTypeManual') return 'SUBSCRIPTION';
        if (param === 'recurrencyStatusMode') return 'all';
        if (param === 'purchaseStatusMode') return 'all';
        if (param === 'paymentTypeMode') return 'all';
        if (param === 'returnAll') return false;
        if (param === 'limit') return 50;
        if (param === 'additionalFilters') return { subscriber_email: 'test@example.com' };
        return undefined;
      });

      mockApiRequest.mockResolvedValue({ items: [] });
      await execute.call(mockThis, [{ json: {} }]);

      expect(mockApiRequest).toHaveBeenCalledWith(
        mockThis,
        'GET',
        '/payments/api/v1/subscriptions/transactions',
        {},
        expect.objectContaining({
          product_id: '1234567',
          subscription_status: 'ACTIVE',
          billing_type: 'SUBSCRIPTION',
          subscriber_email: 'test@example.com',
          max_results: 50
        })
      );
    });

    it('should handle array parameters correctly', async () => {
      // Teste específico para parâmetros que podem ser arrays
    });

    it('should convert date fields to timestamps', async () => {
      mockThis.getNodeParameter.mockImplementation((param: string) => {
        if (param === 'productMode') return 'all';
        if (param === 'statusMode') return 'all';
        if (param === 'billingTypeMode') return 'all';
        if (param === 'recurrencyStatusMode') return 'all';
        if (param === 'purchaseStatusMode') return 'all';
        if (param === 'paymentTypeMode') return 'all';
        if (param === 'returnAll') return false;
        if (param === 'limit') return 50;
        if (param === 'additionalFilters') return { 
          transaction_date: '2024-01-01',
          end_transaction_date: '2024-12-31'
        };
        return undefined;
      });

      mockApiRequest.mockResolvedValue({ items: [] });
      await execute.call(mockThis, [{ json: {} }]);

      const call = mockApiRequest.mock.calls[0];
      const query = call[4]; // 5º parâmetro é query no hotmartApiRequestTyped

      expect(typeof query.transaction_date).toBe('number');
      expect(typeof query.end_transaction_date).toBe('number');
    });
  });

  describe('Response Contract', () => {
    it('should handle standard list response', async () => {
      mockThis.getNodeParameter.mockImplementation((param: string) => {
        if (param === 'productMode') return 'all';
        if (param === 'statusMode') return 'all';
        if (param === 'billingTypeMode') return 'all';
        if (param === 'recurrencyStatusMode') return 'all';
        if (param === 'purchaseStatusMode') return 'all';
        if (param === 'paymentTypeMode') return 'all';
        if (param === 'returnAll') return false;
        if (param === 'limit') return 50;
        if (param === 'additionalFilters') return {};
        return undefined;
      });
      const mockResponse = {
        items: [
          { id: 1, status: 'APPROVED' },
          { id: 2, status: 'PENDING' }
        ],
        page_info: {
          total_results: 2,
          results_per_page: 50
        }
      };

      mockApiRequest.mockResolvedValue(mockResponse);

      const result = await execute.call(mockThis, [{ json: {} }]);

      expect(result[0]).toHaveLength(3); // 2 items + 1 metadata
      expect(result[0][1].json).toEqual(mockResponse.items[0]); // Metadata no índice 0, dados começam no índice 1
    });

    it('should handle pagination correctly', async () => {
      // Teste de paginação
    });

    it('should handle API errors gracefully', async () => {
      mockThis.getNodeParameter.mockImplementation((param: string) => {
        if (param === 'productMode') return 'all';
        if (param === 'statusMode') return 'all';
        if (param === 'billingTypeMode') return 'all';
        if (param === 'recurrencyStatusMode') return 'all';
        if (param === 'purchaseStatusMode') return 'all';
        if (param === 'paymentTypeMode') return 'all';
        if (param === 'returnAll') return false;
        if (param === 'limit') return 50;
        if (param === 'additionalFilters') return {};
        return undefined;
      });
      mockApiRequest.mockRejectedValue(new Error('API Error: 401 Unauthorized'));
      mockThis.continueOnFail.mockReturnValue(true);

      const result = await execute.call(mockThis, [{ json: {} }]);

      // Quando há erro e continueOnFail=true, apenas o erro é retornado, sem metadata
      expect(result[0]).toHaveLength(1);
      expect(result[0][0].json).toHaveProperty('error');
      expect(result[0][0].json.error).toContain('401 Unauthorized');
    });
  });
});