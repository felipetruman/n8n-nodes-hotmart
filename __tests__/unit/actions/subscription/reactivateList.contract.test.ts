import { execute } from '../../../../n8n-hotmart/nodes/Hotmart/v1/actions/subscription/reactivateList.operation';
import { createMockExecuteFunctions } from '../../../helpers/testHelpers';
import * as request from '../../../../n8n-hotmart/nodes/Hotmart/v1/transport/request';

jest.mock('../../../../n8n-hotmart/nodes/Hotmart/v1/transport/request');

describe('subscription/reactivateList API Contract Tests', () => {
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
        if (param === 'subscriberCodes') return 'ABC123, DEF456';
        if (param === 'options') return { charge: true };
        return undefined;
      });
      mockApiRequest.mockResolvedValue({ success: true });

      await execute.call(mockThis, [{ json: {} }]);

      expect(mockApiRequest).toHaveBeenCalledWith(
        'POST',
        '/payments/api/v1/subscriptions/reactivate',
        {
          subscriber_code: ['ABC123', 'DEF456'],
          charge: true
        }
      );
    });

    it('should send correct body parameters when charge is false', async () => {
      mockThis.getNodeParameter.mockImplementation((param: string) => {
        if (param === 'subscriberCodes') return 'ABC123';
        if (param === 'options') return { charge: false };
        return undefined;
      });

      mockApiRequest.mockResolvedValue({ success: true });
      await execute.call(mockThis, [{ json: {} }]);

      expect(mockApiRequest).toHaveBeenCalledWith(
        'POST',
        '/payments/api/v1/subscriptions/reactivate',
        {
          subscriber_code: ['ABC123'],
          charge: false
        }
      );
    });

    it('should handle multiple subscriber codes correctly', async () => {
      mockThis.getNodeParameter.mockImplementation((param: string) => {
        if (param === 'subscriberCodes') return 'ABC123, DEF456, GHI789, JKL012';
        if (param === 'options') return {};
        return undefined;
      });

      mockApiRequest.mockResolvedValue({ success: true });
      await execute.call(mockThis, [{ json: {} }]);

      expect(mockApiRequest).toHaveBeenCalledWith(
        'POST',
        '/payments/api/v1/subscriptions/reactivate',
        {
          subscriber_code: ['ABC123', 'DEF456', 'GHI789', 'JKL012'],
          charge: true // default value
        }
      );
    });

    it('should trim whitespace from subscriber codes', async () => {
      mockThis.getNodeParameter.mockImplementation((param: string) => {
        if (param === 'subscriberCodes') return '  ABC123  ,  DEF456  ';
        if (param === 'options') return {};
        return undefined;
      });

      mockApiRequest.mockResolvedValue({ success: true });
      await execute.call(mockThis, [{ json: {} }]);

      expect(mockApiRequest).toHaveBeenCalledWith(
        'POST',
        '/payments/api/v1/subscriptions/reactivate',
        {
          subscriber_code: ['ABC123', 'DEF456'],
          charge: true
        }
      );
    });
  });

  describe('Response Contract', () => {
    it('should handle successful response', async () => {
      mockThis.getNodeParameter.mockImplementation((param: string) => {
        if (param === 'subscriberCodes') return 'ABC123';
        if (param === 'options') return {};
        return undefined;
      });
      const mockResponse = {
        success: true,
        reactivated: ['ABC123'],
        failed: []
      };

      mockApiRequest.mockResolvedValue(mockResponse);

      const result = await execute.call(mockThis, [{ json: {} }]);

      expect(result[0]).toHaveLength(1);
      expect(result[0][0].json).toEqual(mockResponse);
    });

    it('should handle empty items array', async () => {
      mockThis.getNodeParameter.mockImplementation((param: string) => {
        if (param === 'subscriberCodes') return 'ABC123';
        if (param === 'options') return {};
        return undefined;
      });
      mockApiRequest.mockResolvedValue({ success: true });

      const result = await execute.call(mockThis, []);

      expect(result[0]).toHaveLength(1);
      expect(mockApiRequest).toHaveBeenCalled();
    });

    it('should handle API errors gracefully', async () => {
      mockThis.getNodeParameter.mockImplementation((param: string) => {
        if (param === 'subscriberCodes') return 'ABC123';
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