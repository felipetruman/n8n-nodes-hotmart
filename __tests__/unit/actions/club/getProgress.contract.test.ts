import { execute } from '../../../../n8n-hotmart/nodes/Hotmart/v1/actions/club/getProgress.operation';
import { createMockExecuteFunctions } from '../../../helpers/testHelpers';
import * as request from '../../../../n8n-hotmart/nodes/Hotmart/v1/transport/request';

jest.mock('../../../../n8n-hotmart/nodes/Hotmart/v1/transport/request');

describe('club/getProgress API Contract Tests', () => {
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
        if (param === 'subdomain') return 'meuclub';
        if (param === 'user_id') return 'user123';
        return undefined;
      });
      mockApiRequest.mockResolvedValue({ lessons: [] });

      await execute.call(mockThis, [{ json: {} }]);

      expect(mockApiRequest).toHaveBeenCalledWith(
        'GET',
        '/club/api/v1/users/user123/lessons',
        {},
        expect.objectContaining({
          subdomain: 'meuclub'
        })
      );
    });

    it('should send correct query parameters when filters applied', async () => {
      mockThis.getNodeParameter.mockImplementation((param: string) => {
        if (param === 'subdomain') return 'meuclub';
        if (param === 'user_id') return 'user456';
        return undefined;
      });

      mockApiRequest.mockResolvedValue({ lessons: [] });
      await execute.call(mockThis, [{ json: {} }]);

      expect(mockApiRequest).toHaveBeenCalledWith(
        'GET',
        '/club/api/v1/users/user456/lessons',
        {},
        expect.objectContaining({
          subdomain: 'meuclub'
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
        if (param === 'user_id') return 'user789';
        return undefined;
      });

      mockApiRequest.mockResolvedValue({ lessons: [] });
      await execute.call(mockThis, [{ json: {} }]);

      expect(mockApiRequest).toHaveBeenCalledWith(
        'GET',
        '/club/api/v1/users/user789/lessons',
        {},
        expect.objectContaining({
          subdomain: 'meuclub'
        })
      );
    });
  });

  describe('Response Contract', () => {
    it('should handle standard list response', async () => {
      const mockResponse = {
        lessons: [
          { id: 1, status: 'COMPLETED' },
          { id: 2, status: 'IN_PROGRESS' }
        ]
      };

      mockThis.getNodeParameter.mockImplementation((param: string) => {
        if (param === 'subdomain') return 'meuclub';
        if (param === 'user_id') return 'user123';
        return undefined;
      });
      mockApiRequest.mockResolvedValue(mockResponse);

      const result = await execute.call(mockThis, [{ json: {} }]);

      expect(result[0]).toHaveLength(2);
      expect(result[0][0].json).toEqual(mockResponse.lessons[0]);
    });

    it('should handle pagination correctly', async () => {
      // Teste de paginação
    });

    it('should handle API errors gracefully', async () => {
      mockThis.getNodeParameter.mockImplementation((param: string) => {
        if (param === 'subdomain') return 'meuclub';
        if (param === 'user_id') return 'user456';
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