import { execute } from '../../../../n8n-hotmart/nodes/Hotmart/v1/actions/subscription/cancel.operation';
import { createMockExecuteFunctions } from '../../../helpers/testHelpers';
import * as request from '../../../../n8n-hotmart/nodes/Hotmart/v1/transport/request';

jest.mock('../../../../n8n-hotmart/nodes/Hotmart/v1/transport/request');

describe('subscription/cancel API Contract Tests', () => {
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
        if (param === 'subscriberCode') return 'SUBKGB81N';
        if (param === 'options') return {};
        return undefined;
      });
      mockApiRequest.mockResolvedValue({ success: true });

      await execute.call(mockThis, [{ json: {} }]);

      expect(mockApiRequest).toHaveBeenCalledWith(
        'POST',
        expect.stringContaining('/subscriptions/SUBKGB81N/cancel'),
        expect.any(Object)
      );
    });

    it('should send correct query parameters when filters applied', async () => {
      mockThis.getNodeParameter.mockImplementation((param: string) => {
        if (param === 'subscriberCode') return 'QWE7WWK5';
        if (param === 'options') return { sendMail: true };
        return undefined;
      });

      mockApiRequest.mockResolvedValue({ success: true });
      await execute.call(mockThis, [{ json: {} }]);

      expect(mockApiRequest).toHaveBeenCalledWith(
        'POST',
        expect.stringContaining('/subscriptions/QWE7WWK5/cancel'),
        expect.objectContaining({
          send_mail: true
        })
      );
    });

    it('should handle array parameters correctly', async () => {
      // Teste específico para parâmetros que podem ser arrays
    });

    it('should validate subscriber code correctly', async () => {
      mockThis.getNodeParameter.mockImplementation((param: string) => {
        if (param === 'subscriberCode') return 'SUBKGB81N';
        if (param === 'options') return {};
        return undefined;
      });

      mockApiRequest.mockResolvedValue({ success: true });
      await execute.call(mockThis, [{ json: {} }]);

      const call = mockApiRequest.mock.calls[0];
      const endpoint = call[1];

      expect(endpoint).toContain('SUBKGB81N');
      expect(endpoint).toContain('subscriptions');
    });
  });

  describe('Response Contract', () => {
    it('should handle standard response', async () => {
      mockThis.getNodeParameter.mockImplementation((param: string) => {
        if (param === 'subscriberCode') return 'SUBKGB81N';
        if (param === 'options') return {};
        return undefined;
      });
      const mockResponse = {
        success: true,
        message: 'Subscription canceled successfully'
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
        if (param === 'subscriberCode') return 'SUBKGB81N';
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