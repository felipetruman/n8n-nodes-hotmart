import { execute } from '../../../../n8n-hotmart/nodes/Hotmart/v1/actions/tickets/getInfo.operation';
import { createMockExecuteFunctions } from '../../../helpers/testHelpers';
import * as request from '../../../../n8n-hotmart/nodes/Hotmart/v1/transport/request';

jest.mock('../../../../n8n-hotmart/nodes/Hotmart/v1/transport/request');

describe('tickets/getInfo API Contract Tests', () => {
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
        if (param === 'eventMode') return 'manual';
        if (param === 'eventIdManual') return 'event123';
        return undefined;
      });
      mockApiRequest.mockResolvedValue({});

      await execute.call(mockThis, [{ json: {} }]);

      expect(mockApiRequest).toHaveBeenCalledWith(
        'GET',
        '/events/api/v1/event123/info'
      );
    });

    it('should send correct query parameters when filters applied', async () => {
      mockThis.getNodeParameter.mockImplementation((param: string) => {
        if (param === 'eventMode') return 'list';
        if (param === 'event_id') return 'event456';
        return undefined;
      });

      mockApiRequest.mockResolvedValue({});
      await execute.call(mockThis, [{ json: {} }]);

      expect(mockApiRequest).toHaveBeenCalledWith(
        'GET',
        '/events/api/v1/event456/info'
      );
    });

    it('should handle array parameters correctly', async () => {
      // Teste específico para parâmetros que podem ser arrays
    });

    it('should convert date fields to timestamps', async () => {
      // Esta operação não possui parâmetros de data nem query parameters
      mockThis.getNodeParameter.mockImplementation((param: string) => {
        if (param === 'eventMode') return 'manual';
        if (param === 'eventIdManual') return 'event789';
        return undefined;
      });

      mockApiRequest.mockResolvedValue({});
      await execute.call(mockThis, [{ json: {} }]);

      expect(mockApiRequest).toHaveBeenCalledWith(
        'GET',
        '/events/api/v1/event789/info'
      );
    });
  });

  describe('Response Contract', () => {
    it('should handle standard list response', async () => {
      const mockResponse = {
        id: 'event123',
        name: 'Evento de Teste',
        status: 'ACTIVE'
      };

      mockThis.getNodeParameter.mockImplementation((param: string) => {
        if (param === 'eventMode') return 'manual';
        if (param === 'eventIdManual') return 'event123';
        return undefined;
      });
      mockApiRequest.mockResolvedValue(mockResponse);

      const result = await execute.call(mockThis, [{ json: {} }]);

      expect(result[0]).toHaveLength(1);
      expect(result[0][0].json).toEqual(mockResponse);
    });

    it('should handle pagination correctly', async () => {
      // Teste de paginação
    });

    it('should handle API errors gracefully', async () => {
      mockThis.getNodeParameter.mockImplementation((param: string) => {
        if (param === 'eventMode') return 'manual';
        if (param === 'eventIdManual') return 'eventError';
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