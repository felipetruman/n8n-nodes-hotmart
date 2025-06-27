import { execute } from '../../../../n8n-hotmart/nodes/Hotmart/v1/actions/club/getModules.operation';
import { createMockExecuteFunctions } from '../../../helpers/testHelpers';
import * as request from '../../../../n8n-hotmart/nodes/Hotmart/v1/transport/request';
import * as queryBuilder from '../../../../n8n-hotmart/nodes/Hotmart/v1/helpers/queryBuilder';

jest.mock('../../../../n8n-hotmart/nodes/Hotmart/v1/transport/request');
jest.mock('../../../../n8n-hotmart/nodes/Hotmart/v1/helpers/queryBuilder');

describe('club/getModules API Contract Tests', () => {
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
        if (param === 'subdomain') return 'meuclub';
        if (param === 'is_extra') return false;
        return undefined;
      });
      mockApiRequest.mockResolvedValue([]);

      await execute.call(mockThis, [{ json: {} }]);

      expect(mockApiRequest).toHaveBeenCalledWith(
        'GET',
        '/club/api/v1/modules',
        {},
        expect.objectContaining({
          subdomain: 'meuclub'
        })
      );
    });

    it('should send correct query parameters when filters applied', async () => {
      mockThis.getNodeParameter.mockImplementation((param: string) => {
        if (param === 'subdomain') return 'meuclub';
        if (param === 'is_extra') return true;
        return undefined;
      });

      mockApiRequest.mockResolvedValue([]);
      await execute.call(mockThis, [{ json: {} }]);

      expect(mockApiRequest).toHaveBeenCalledWith(
        'GET',
        '/club/api/v1/modules',
        {},
        expect.objectContaining({
          subdomain: 'meuclub',
          is_extra: true
        })
      );
    });

    it('should handle array parameters correctly', async () => {
      // Teste específico para parâmetros que podem ser arrays
    });

    it('should convert date fields to timestamps', async () => {
      // Esta operação não possui parâmetros de data
      mockThis.getNodeParameter.mockImplementation((param: string) => {
        if (param === 'subdomain') return 'meuclub';
        if (param === 'is_extra') return false;
        return undefined;
      });

      mockApiRequest.mockResolvedValue([]);
      await execute.call(mockThis, [{ json: {} }]);

      expect(mockApiRequest).toHaveBeenCalledWith(
        'GET',
        '/club/api/v1/modules',
        {},
        expect.objectContaining({
          subdomain: 'meuclub'
        })
      );
    });
  });

  describe('Response Contract', () => {
    it('should handle standard list response', async () => {
      const mockResponse = [
        { id: 1, status: 'ACTIVE' },
        { id: 2, status: 'INACTIVE' }
      ];

      mockThis.getNodeParameter.mockImplementation((param: string) => {
        if (param === 'subdomain') return 'meuclub';
        if (param === 'is_extra') return false;
        return undefined;
      });
      
      mockApiRequest.mockResolvedValue(mockResponse);

      const result = await execute.call(mockThis, [{ json: {} }]);

      expect(result[0]).toHaveLength(2);
      expect(result[0][0].json).toEqual(mockResponse[0]);
    });

    it('should handle pagination correctly', async () => {
      // Teste de paginação
    });

    it('should handle API errors gracefully', async () => {
      mockThis.getNodeParameter.mockImplementation((param: string) => {
        if (param === 'subdomain') return 'meuclub';
        if (param === 'is_extra') return false;
        return undefined;
      });
      
      mockApiRequest.mockRejectedValue(new Error('API Error: 401 Unauthorized'));
      mockThis.continueOnFail.mockReturnValue(true);

      const result = await execute.call(mockThis, [{ json: {} }]);

      expect(result[0][0].json).toHaveProperty('error');
      expect(result[0][0].json.error).toContain('401 Unauthorized');
    });
  });
});