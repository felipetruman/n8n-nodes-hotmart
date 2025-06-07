import { execute } from '../../../../nodes/Hotmart/v1/actions/subscription/changeBillingDate.operation';
import { createMockExecuteFunctions } from '../../../helpers/testHelpers';
import * as request from '../../../../nodes/Hotmart/v1/transport/requestTyped';

jest.mock('../../../../nodes/Hotmart/v1/transport/requestTyped');

describe('subscription/changeBillingDate API Contract Tests', () => {
  let mockThis: any;
  let mockApiRequest: jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
    mockThis = createMockExecuteFunctions();
    mockApiRequest = request.hotmartApiRequestTyped as jest.Mock;
  });

  describe('Request Contract', () => {
    it('should send correct endpoint and method', async () => {
      mockThis.getNodeParameter.mockReturnValue({});
      mockApiRequest.mockResolvedValue({ items: [] });

      await execute.call(mockThis, [{ json: {} }]);

      expect(mockApiRequest).toHaveBeenCalledWith(
        mockThis,
        expect.any(String), // method
        expect.stringContaining('/'), // endpoint
        expect.any(Object), // body
        expect.any(Object)  // query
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
        expect.anything(),
        expect.anything(),
        expect.anything(),
        expect.anything(),
        expect.objectContaining({
          product_id: '1234567',
          subscriber_email: 'test@example.com'
        })
      );
    });

    it('should handle array parameters correctly', async () => {
      // Teste específico para parâmetros que podem ser arrays
    });

    it('should convert date fields to timestamps', async () => {
      mockThis.getNodeParameter.mockImplementation((param: string) => {
        if (param === 'filters') return { 
          accession_date: '2024-01-01',
          end_accession_date: '2024-12-31'
        };
        return undefined;
      });

      mockApiRequest.mockResolvedValue({ items: [] });
      await execute.call(mockThis, [{ json: {} }]);

      const call = mockApiRequest.mock.calls[0];
      const query = call[4];

      expect(typeof query.accession_date).toBe('number');
      expect(typeof query.end_accession_date).toBe('number');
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

      expect(result[0]).toHaveLength(2);
      expect(result[0][0].json).toEqual(mockResponse.items[0]);
    });

    it('should handle pagination correctly', async () => {
      // Teste de paginação
    });

    it('should handle API errors gracefully', async () => {
      mockApiRequest.mockRejectedValue(new Error('API Error: 401 Unauthorized'));
      mockThis.continueOnFail.mockReturnValue(true);

      const result = await execute.call(mockThis, [{ json: {} }]);

      expect(result[0][0].json).toHaveProperty('error');
      expect(result[0][0].json.error).toContain('401 Unauthorized');
    });
  });
});