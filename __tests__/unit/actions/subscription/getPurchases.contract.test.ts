import { execute } from '../../../../n8n-hotmart/nodes/Hotmart/v1/actions/subscription/getPurchases.operation';
import { createMockExecuteFunctions } from '../../../helpers/testHelpers';
import * as request from '../../../../n8n-hotmart/nodes/Hotmart/v1/transport/request';

jest.mock('../../../../n8n-hotmart/nodes/Hotmart/v1/transport/request');

describe('subscription/getPurchases API Contract Tests', () => {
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
        if (param === 'subscriberCode') return 'ABC12DEF';
        return undefined;
      });
      mockApiRequest.mockResolvedValue([]);

      await execute.call(mockThis, [{ json: {} }]);

      expect(mockApiRequest).toHaveBeenCalledWith(
        'GET',
        '/payments/api/v1/subscriptions/ABC12DEF/purchases'
      );
    });

    it('should send correct subscriber code in URL', async () => {
      mockThis.getNodeParameter.mockImplementation((param: string) => {
        if (param === 'subscriberCode') return 'XYZ789';
        return undefined;
      });

      mockApiRequest.mockResolvedValue([]);
      await execute.call(mockThis, [{ json: {} }]);

      expect(mockApiRequest).toHaveBeenCalledWith(
        'GET',
        '/payments/api/v1/subscriptions/XYZ789/purchases'
      );
    });

    it('should handle empty items array', async () => {
      mockThis.getNodeParameter.mockImplementation((param: string) => {
        if (param === 'subscriberCode') return 'ABC12DEF';
        return undefined;
      });

      mockApiRequest.mockResolvedValue([]);
      const result = await execute.call(mockThis, []);

      expect(result[0]).toHaveLength(0);
      expect(mockApiRequest).toHaveBeenCalled();
    });

    it('should handle special characters in subscriber code', async () => {
      mockThis.getNodeParameter.mockImplementation((param: string) => {
        if (param === 'subscriberCode') return 'ABC-123_DEF';
        return undefined;
      });

      mockApiRequest.mockResolvedValue([]);
      await execute.call(mockThis, [{ json: {} }]);

      expect(mockApiRequest).toHaveBeenCalledWith(
        'GET',
        '/payments/api/v1/subscriptions/ABC-123_DEF/purchases'
      );
    });
  });

  describe('Response Contract', () => {
    it('should handle successful response with purchases', async () => {
      mockThis.getNodeParameter.mockImplementation((param: string) => {
        if (param === 'subscriberCode') return 'ABC12DEF';
        return undefined;
      });
      const mockResponse = [
        {
          transaction: 'HP123456',
          approved_date: 1672531200,
          payment_engine: 'IUGU',
          status: 'APPROVED',
          price: { value: 99.90, currency: 'BRL' },
          payment_type: 'CREDIT_CARD',
          payment_method: { type: 'CREDIT_CARD' },
          recurrency_number: 1,
          under_warranty: true,
          purchase_subscription: true
        },
        {
          transaction: 'HP789012',
          approved_date: 1672617600,
          payment_engine: 'HOTMART',
          status: 'APPROVED',
          price: { value: 99.90, currency: 'BRL' },
          payment_type: 'CREDIT_CARD',
          payment_method: { type: 'CREDIT_CARD' },
          recurrency_number: 2,
          under_warranty: false,
          purchase_subscription: false
        }
      ];

      mockApiRequest.mockResolvedValue(mockResponse);

      const result = await execute.call(mockThis, [{ json: {} }]);

      expect(result[0]).toHaveLength(2);
      expect(result[0][0].json).toEqual(mockResponse[0]);
      expect(result[0][1].json).toEqual(mockResponse[1]);
    });

    it('should handle empty response', async () => {
      mockThis.getNodeParameter.mockImplementation((param: string) => {
        if (param === 'subscriberCode') return 'ABC12DEF';
        return undefined;
      });

      mockApiRequest.mockResolvedValue([]);
      const result = await execute.call(mockThis, [{ json: {} }]);

      expect(result[0]).toHaveLength(0);
    });

    it('should handle API errors gracefully', async () => {
      mockThis.getNodeParameter.mockImplementation((param: string) => {
        if (param === 'subscriberCode') return 'ABC12DEF';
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