import { execute } from '../../../../n8n-hotmart/nodes/Hotmart/v1/actions/subscription/getSummary.operation';
import { createMockExecuteFunctions } from '../../../helpers/testHelpers';
import * as request from '../../../../n8n-hotmart/nodes/Hotmart/v1/transport/request';

jest.mock('../../../../n8n-hotmart/nodes/Hotmart/v1/transport/request');

describe('subscription/getSummary API Contract Tests', () => {
  let mockThis: any;
  let mockApiRequest: jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
    mockThis = createMockExecuteFunctions();
    mockApiRequest = request.hotmartApiRequest as jest.Mock;
    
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
        if (param === 'returnAll') return false;
        if (param === 'limit') return 50;
        if (param === 'filters') return {};
        return undefined;
      });
      mockApiRequest.mockResolvedValue({ items: [] });

      await execute.call(mockThis, [{ json: {} }]);

      expect(mockApiRequest).toHaveBeenCalledWith(
        'GET',
        '/payments/api/v1/subscriptions/summary',
        {},
        expect.objectContaining({
          max_results: 50
        })
      );
    });

    it('should send correct query parameters when filters applied', async () => {
      mockThis.getNodeParameter.mockImplementation((param: string) => {
        if (param === 'productMode') return 'manual';
        if (param === 'productIdManual') return '1234567';
        if (param === 'returnAll') return false;
        if (param === 'limit') return 50;
        if (param === 'filters') return { subscriberCode: 'ABC123' };
        return undefined;
      });

      mockApiRequest.mockResolvedValue({ items: [] });
      await execute.call(mockThis, [{ json: {} }]);

      expect(mockApiRequest).toHaveBeenCalledWith(
        'GET',
        '/payments/api/v1/subscriptions/summary',
        {},
        expect.objectContaining({
          product_id: 1234567,
          subscriber_code: 'ABC123',
          max_results: 50
        })
      );
    });

    it('should handle empty items array', async () => {
      mockThis.getNodeParameter.mockImplementation((param: string) => {
        if (param === 'productMode') return 'all';
        if (param === 'returnAll') return false;
        if (param === 'limit') return 50;
        if (param === 'filters') return {};
        return undefined;
      });

      mockApiRequest.mockResolvedValue({ items: [] });
      const result = await execute.call(mockThis, []);

      expect(result[0]).toHaveLength(1); // Apenas metadata quando não há items
      expect(mockApiRequest).toHaveBeenCalled();
    });

    it('should convert date fields to timestamps', async () => {
      mockThis.getNodeParameter.mockImplementation((param: string) => {
        if (param === 'productMode') return 'all';
        if (param === 'returnAll') return false;
        if (param === 'limit') return 50;
        if (param === 'filters') return { 
          accessionDate: '2024-01-01',
          endAccessionDate: '2024-12-31'
        };
        return undefined;
      });

      mockApiRequest.mockResolvedValue({ items: [] });
      await execute.call(mockThis, [{ json: {} }]);

      const call = mockApiRequest.mock.calls[0];
      const query = call[3];

      expect(typeof query.accession_date).toBe('number');
      expect(typeof query.end_accession_date).toBe('number');
    });
  });

  describe('Response Contract', () => {
    it('should handle standard summary response', async () => {
      mockThis.getNodeParameter.mockImplementation((param: string) => {
        if (param === 'productMode') return 'all';
        if (param === 'returnAll') return false;
        if (param === 'limit') return 50;
        if (param === 'filters') return {};
        return undefined;
      });
      const mockResponse = {
        items: [
          {
            product_id: 1234567,
            product_name: 'Curso Online',
            total_subscriptions: 150,
            active_subscriptions: 120,
            canceled_subscriptions: 30,
            monthly_revenue: 5000.50
          }
        ]
      };

      mockApiRequest.mockResolvedValue(mockResponse);

      const result = await execute.call(mockThis, [{ json: {} }]);

      expect(result[0]).toHaveLength(2); // 1 item + 1 metadata
      expect(result[0][1].json).toEqual(mockResponse.items[0]); // Metadata no índice 0, dados começam no índice 1
    });

    it('should handle multiple summary items', async () => {
      mockThis.getNodeParameter.mockImplementation((param: string) => {
        if (param === 'productMode') return 'all';
        if (param === 'returnAll') return false;
        if (param === 'limit') return 50;
        if (param === 'filters') return {};
        return undefined;
      });
      const mockResponse = {
        items: [
          { product_id: 1, total_subscriptions: 100 },
          { product_id: 2, total_subscriptions: 200 }
        ]
      };

      mockApiRequest.mockResolvedValue(mockResponse);

      const result = await execute.call(mockThis, [{ json: {} }]);

      expect(result[0]).toHaveLength(3); // 2 items + 1 metadata
    });

    it('should handle API errors gracefully', async () => {
      mockThis.getNodeParameter.mockImplementation((param: string) => {
        if (param === 'productMode') return 'all';
        if (param === 'returnAll') return false;
        if (param === 'limit') return 50;
        if (param === 'filters') return {};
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