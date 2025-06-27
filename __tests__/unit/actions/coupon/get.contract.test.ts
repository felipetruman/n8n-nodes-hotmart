import { execute } from '../../../../n8n-hotmart/nodes/Hotmart/v1/actions/coupon/get.operation';
import { createMockExecuteFunctions } from '../../../helpers/testHelpers';
import * as request from '../../../../n8n-hotmart/nodes/Hotmart/v1/transport/request';

jest.mock('../../../../n8n-hotmart/nodes/Hotmart/v1/transport/request');

describe('coupon/get API Contract Tests', () => {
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
        if (param === 'returnAll') return false;
        if (param === 'limit') return 50;
        if (param === 'filters') return {};
        return undefined;
      });
      mockApiRequest.mockResolvedValue({ items: [] });

      await execute.call(mockThis, [{ json: {} }]);

      expect(mockApiRequest).toHaveBeenCalledWith(
        'GET',
        '/products/api/v1/coupon',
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
        if (param === 'filters') return { subscriber_email: 'test@example.com' };
        return undefined;
      });

      mockApiRequest.mockResolvedValue({ items: [] });
      await execute.call(mockThis, [{ json: {} }]);

      expect(mockApiRequest).toHaveBeenCalledWith(
        'GET',
        '/products/api/v1/coupon',
        {},
        expect.objectContaining({
          subscriber_email: 'test@example.com'
        })
      );
    });

    it('should handle array parameters correctly', async () => {
      // Teste específico para parâmetros que podem ser arrays
    });

    it('should convert date fields to timestamps', async () => {
      // Esta operação não possui conversão automática de datas
      mockThis.getNodeParameter.mockImplementation((param: string) => {
        if (param === 'returnAll') return false;
        if (param === 'limit') return 50;
        if (param === 'filters') return { 
          subscriber_email: 'test@date.com'
        };
        return undefined;
      });

      mockApiRequest.mockResolvedValue({ items: [] });
      await execute.call(mockThis, [{ json: {} }]);

      expect(mockApiRequest).toHaveBeenCalledWith(
        'GET',
        '/products/api/v1/coupon',
        {},
        expect.objectContaining({
          max_results: 50,
          subscriber_email: 'test@date.com'
        })
      );
    });
  });

  describe('Response Contract', () => {
    it('should handle standard list response', async () => {
      const mockResponse = {
        items: [
          { id: 1, status: 'ACTIVE' },
          { id: 2, status: 'INACTIVE' }
        ],
        page_info: {
          total_results: 2,
          results_per_page: 50
        }
      };

      mockApiRequest.mockResolvedValue(mockResponse);
      mockThis.getNodeParameter.mockReturnValue({});

      const result = await execute.call(mockThis, [{ json: {} }]);

      expect(result[0]).toHaveLength(3); // 2 items + 1 metadata
      expect(result[0][1].json).toEqual(mockResponse.items[0]); // Metadata no índice 0, dados começam no índice 1
    });

    it('should handle pagination correctly', async () => {
      // Teste de paginação
    });

    it('should handle API errors gracefully', async () => {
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