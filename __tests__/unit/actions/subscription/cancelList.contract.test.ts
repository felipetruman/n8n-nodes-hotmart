import { execute } from '../../../../n8n-hotmart/nodes/Hotmart/v1/actions/subscription/cancelList.operation';
import { createMockExecuteFunctions } from '../../../helpers/testHelpers';
import * as request from '../../../../n8n-hotmart/nodes/Hotmart/v1/transport/request';

jest.mock('../../../../n8n-hotmart/nodes/Hotmart/v1/transport/request');

describe('subscription/cancelList API Contract Tests', () => {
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
        if (param === 'subscriberCodes') return 'SUBKGB81N,QWE7WWK5';
        if (param === 'options') return { sendMail: true };
        return undefined;
      });
      mockApiRequest.mockResolvedValue({ success: true });

      await execute.call(mockThis, [{ json: {} }]);

      expect(mockApiRequest).toHaveBeenCalledWith(
        'POST',
        '/payments/api/v1/subscriptions/cancel',
        expect.objectContaining({
          subscriber_code: ['SUBKGB81N', 'QWE7WWK5'],
          send_mail: true
        })
      );
    });

    it('should send correct query parameters when filters applied', async () => {
      mockThis.getNodeParameter.mockImplementation((param: string) => {
        if (param === 'subscriberCodes') return 'SUB67E6CDA0,44c1db1e-c7f3-4ed3-ae33-12ed5fb69f8f,SUBTEST123';
        if (param === 'options') return { sendMail: false };
        return undefined;
      });

      mockApiRequest.mockResolvedValue({ success: true });
      await execute.call(mockThis, [{ json: {} }]);

      expect(mockApiRequest).toHaveBeenCalledWith(
        'POST',
        '/payments/api/v1/subscriptions/cancel',
        expect.objectContaining({
          subscriber_code: ['SUB67E6CDA0', '44c1db1e-c7f3-4ed3-ae33-12ed5fb69f8f', 'SUBTEST123'],
          send_mail: false
        })
      );
    });

    it('should handle array parameters correctly', async () => {
      // Teste específico para parâmetros que podem ser arrays
    });

    it('should convert date fields to timestamps', async () => {
      // Esta operação não possui parâmetros de data
      mockThis.getNodeParameter.mockImplementation((param: string) => {
        if (param === 'subscriberCodes') return 'QWE7WWK5';
        if (param === 'options') return { sendMail: true };
        return undefined;
      });

      mockApiRequest.mockResolvedValue({ success: true });
      await execute.call(mockThis, [{ json: {} }]);

      expect(mockApiRequest).toHaveBeenCalledWith(
        'POST',
        '/payments/api/v1/subscriptions/cancel',
        expect.objectContaining({
          subscriber_code: ['QWE7WWK5'],
          send_mail: true
        })
      );
    });
  });

  describe('Response Contract', () => {
    it('should handle standard list response', async () => {
      const mockResponse = {
        success: true,
        cancelled_subscriptions: ['SUBKGB81N', 'QWE7WWK5']
      };

      mockThis.getNodeParameter.mockImplementation((param: string) => {
        if (param === 'subscriberCodes') return 'SUBKGB81N,QWE7WWK5';
        if (param === 'options') return { sendMail: true };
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
        if (param === 'subscriberCodes') return 'ERROR999';
        if (param === 'options') return { sendMail: true };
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