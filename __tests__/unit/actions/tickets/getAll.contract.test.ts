import { execute } from '../../../../n8n-hotmart/nodes/Hotmart/v1/actions/tickets/getAll.operation';
import { createMockExecuteFunctions } from '../../../helpers/testHelpers';
import * as request from '../../../../n8n-hotmart/nodes/Hotmart/v1/transport/requestTyped';
import * as queryBuilder from '../../../../n8n-hotmart/nodes/Hotmart/v1/helpers/queryBuilder';

jest.mock('../../../../n8n-hotmart/nodes/Hotmart/v1/transport/requestTyped');
jest.mock('../../../../n8n-hotmart/nodes/Hotmart/v1/helpers/queryBuilder');

describe('tickets/getAll API Contract Tests', () => {
  let mockThis: any;
  let mockApiRequest: jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
    mockThis = createMockExecuteFunctions();
    mockApiRequest = request.hotmartApiRequestTyped as jest.Mock;
    
    // Mock buildQueryParams
    (queryBuilder.buildQueryParams as jest.Mock).mockImplementation((filters) => {
      const result: any = {};
      Object.entries(filters).forEach(([key, value]) => {
        if (key.includes('date') && typeof value === 'string') {
          result[key] = new Date(value).getTime();
        } else {
          result[key] = value;
        }
      });
      return result;
    });
  });

  describe('Request Contract', () => {
    it('should send correct endpoint and method', async () => {
      mockThis.getNodeParameter.mockImplementation((param: string) => {
        if (param === 'eventMode') return 'manual';
        if (param === 'eventIdManual') return '1234567';
        if (param === 'returnAll') return true;
        if (param === 'ticketStatusMode') return 'all';
        if (param === 'ticketTypeMode') return 'all';
        if (param === 'filters') return {};
        return undefined;
      });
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
        if (param === 'eventMode') return 'manual';
        if (param === 'eventIdManual') return '1234567';
        if (param === 'returnAll') return true;
        if (param === 'ticketStatusMode') return 'all';
        if (param === 'ticketTypeMode') return 'all';
        if (param === 'filters') return { 
          participant_name: 'João Silva',
          participant_email: 'joao@example.com' 
        };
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
          participant_name: 'João Silva',
          participant_email: 'joao@example.com',
          max_results: 500
        })
      );
    });

    it('should handle array parameters correctly', async () => {
      // Teste específico para parâmetros que podem ser arrays
    });

    it('should convert date fields to timestamps', async () => {
      mockThis.getNodeParameter.mockImplementation((param: string) => {
        if (param === 'eventMode') return 'manual';
        if (param === 'eventIdManual') return '1234567';
        if (param === 'returnAll') return true;
        if (param === 'ticketStatusMode') return 'all';
        if (param === 'ticketTypeMode') return 'all';
        if (param === 'filters') return { 
          start_date: '2024-01-01',
          end_date: '2024-12-31'
        };
        return undefined;
      });

      mockApiRequest.mockResolvedValue({ items: [] });
      await execute.call(mockThis, [{ json: {} }]);

      const call = mockApiRequest.mock.calls[0];
      const query = call[4];

      expect(query.start_date).toEqual(expect.any(Number));
      expect(query.end_date).toEqual(expect.any(Number));
      expect(query.start_date).toBeGreaterThan(0);
      expect(query.end_date).toBeGreaterThan(0);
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

      mockThis.getNodeParameter.mockImplementation((param: string) => {
        if (param === 'eventMode') return 'manual';
        if (param === 'eventIdManual') return '1234567';
        if (param === 'returnAll') return true;
        if (param === 'ticketStatusMode') return 'all';
        if (param === 'ticketTypeMode') return 'all';
        if (param === 'filters') return {};
        return undefined;
      });
      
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
        if (param === 'eventMode') return 'manual';
        if (param === 'eventIdManual') return '1234567';
        if (param === 'returnAll') return true;
        if (param === 'ticketStatusMode') return 'all';
        if (param === 'ticketTypeMode') return 'all';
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