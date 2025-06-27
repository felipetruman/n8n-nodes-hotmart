import { execute } from '../../../../n8n-hotmart/nodes/Hotmart/v1/actions/subscription/reactivate.operation';
import { createMockExecuteFunctions } from '../../../helpers/testHelpers';
import * as request from '../../../../n8n-hotmart/nodes/Hotmart/v1/transport/request';

jest.mock('../../../../n8n-hotmart/nodes/Hotmart/v1/transport/request');

describe('subscription/reactivate API Contract Tests', () => {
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
        if (param === 'subscriberCode') return 'SUB67E6CDA0';
        if (param === 'options') return {};
        return undefined;
      });
      mockApiRequest.mockResolvedValue({ success: true });

      await execute.call(mockThis, [{ json: {} }]);

      expect(mockApiRequest).toHaveBeenCalledWith(
        'POST',
        expect.stringContaining('/subscriptions/SUB67E6CDA0/reactivate'),
        expect.objectContaining({
          charge: true
        })
      );
    });

    it('should send correct subscriber code', async () => {
      mockThis.getNodeParameter.mockImplementation((param: string) => {
        if (param === 'subscriberCode') return '44c1db1e-c7f3-4ed3-ae33-12ed5fb69f8f';
        if (param === 'options') return { charge: true };
        return undefined;
      });

      mockApiRequest.mockResolvedValue({ success: true });
      await execute.call(mockThis, [{ json: {} }]);

      expect(mockApiRequest).toHaveBeenCalledWith(
        'POST',
        expect.stringContaining('/subscriptions/44c1db1e-c7f3-4ed3-ae33-12ed5fb69f8f/reactivate'),
        expect.objectContaining({
          charge: true
        })
      );
    });

    it('should handle array parameters correctly', async () => {
      // Teste específico para parâmetros que podem ser arrays
    });

    it('should handle subscriber code validation', async () => {
      mockThis.getNodeParameter.mockImplementation((param: string) => {
        if (param === 'subscriberCode') return 'SUB67E6CDA0';
        if (param === 'options') return {};
        return undefined;
      });

      mockApiRequest.mockResolvedValue({ success: true });
      await execute.call(mockThis, [{ json: {} }]);

      const call = mockApiRequest.mock.calls[0];
      const endpoint = call[1];

      expect(endpoint).toContain('SUB67E6CDA0');
      expect(endpoint).toContain('reactivate');
    });
  });

  describe('Response Contract', () => {
    it('should handle standard response', async () => {
      mockThis.getNodeParameter.mockImplementation((param: string) => {
        if (param === 'subscriberCode') return 'SUB67E6CDA0';
        if (param === 'options') return {};
        return undefined;
      });
      const mockResponse = {
        success: true,
        message: 'Subscription reactivated successfully'
      };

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
        if (param === 'subscriberCode') return 'SUB67E6CDA0';
        if (param === 'options') return {};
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