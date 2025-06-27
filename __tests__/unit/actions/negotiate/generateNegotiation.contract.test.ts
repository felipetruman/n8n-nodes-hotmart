import { execute } from '../../../../n8n-hotmart/nodes/Hotmart/v1/actions/negotiate/generateNegotiation.operation';
import { createMockExecuteFunctions } from '../../../helpers/testHelpers';
import * as request from '../../../../n8n-hotmart/nodes/Hotmart/v1/transport/request';

jest.mock('../../../../n8n-hotmart/nodes/Hotmart/v1/transport/request');

describe('negotiate/generateNegotiation API Contract Tests', () => {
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
        if (param === 'subscriptionId') return 'ABC12DEF';
        if (param === 'recurrences') return '1,2';
        if (param === 'paymentType') return 'PIX';
        if (param === 'additionalOptions') return {};
        return undefined;
      });
      mockApiRequest.mockResolvedValue({ items: [] });

      await execute.call(mockThis, [{ json: {} }]);

      expect(mockApiRequest).toHaveBeenCalledWith(
        'POST',
        '/payments/api/v1/installments/negotiate',
        expect.objectContaining({
          subscription_id: 'ABC12DEF',
          recurrences: [1, 2],
          payment_type: 'PIX'
        })
      );
    });

    it('should send correct query parameters when filters applied', async () => {
      mockThis.getNodeParameter.mockImplementation((param: string) => {
        if (param === 'subscriptionId') return 'ABC12DEF';
        if (param === 'recurrences') return '1,2,3';
        if (param === 'paymentType') return 'BILLET';
        if (param === 'document') return '123.456.789-00';
        if (param === 'additionalOptions') return { discountValue: 50.00 };
        return undefined;
      });

      mockApiRequest.mockResolvedValue({ items: [] });
      await execute.call(mockThis, [{ json: {} }]);

      expect(mockApiRequest).toHaveBeenCalledWith(
        'POST',
        '/payments/api/v1/installments/negotiate',
        expect.objectContaining({
          subscription_id: 'ABC12DEF',
          recurrences: [1, 2, 3],
          payment_type: 'BILLET',
          document: '12345678900',
          discount: {
            type: 'CUSTOM',
            value: 50.00
          }
        })
      );
    });

    it('should handle array parameters correctly', async () => {
      // Teste específico para parâmetros que podem ser arrays
    });

    it('should handle different payment types', async () => {
      mockThis.getNodeParameter.mockImplementation((param: string) => {
        if (param === 'subscriptionId') return 'ABC12DEF';
        if (param === 'recurrences') return '1';
        if (param === 'paymentType') return 'PIX';
        if (param === 'additionalOptions') return {};
        return undefined;
      });

      mockApiRequest.mockResolvedValue({ payment_link: 'https://pix.example.com' });
      await execute.call(mockThis, [{ json: {} }]);

      const call = mockApiRequest.mock.calls[0];
      const body = call[2];

      expect(body.payment_type).toBe('PIX');
      expect(body.document).toBeUndefined();
    });
  });

  describe('Response Contract', () => {
    it('should handle standard response', async () => {
      mockThis.getNodeParameter.mockImplementation((param: string) => {
        if (param === 'subscriptionId') return 'ABC12DEF';
        if (param === 'recurrences') return '1,2';
        if (param === 'paymentType') return 'PIX';
        if (param === 'additionalOptions') return {};
        return undefined;
      });
      const mockResponse = {
        payment_link: 'https://pay.hotmart.com/ABC123',
        transaction_id: 'TXN123456',
        amount: 150.00,
        due_date: '2024-12-31'
      };

      mockApiRequest.mockResolvedValue(mockResponse);

      const result = await execute.call(mockThis, [{ json: {} }]);

      expect(result[0]).toHaveLength(1);
      expect(result[0][0].json).toEqual(mockResponse);
    });

    it('should handle API request correctly', async () => {
      mockThis.getNodeParameter.mockImplementation((param: string) => {
        if (param === 'subscriptionId') return 'ABC12DEF';
        if (param === 'recurrences') return '1';
        if (param === 'paymentType') return 'PIX';
        if (param === 'additionalOptions') return {};
        return undefined;
      });
      
      mockApiRequest.mockResolvedValue({});
      await execute.call(mockThis, [{ json: {} }]);
      
      expect(mockApiRequest).toHaveBeenCalledTimes(1);
    });

    it('should handle API errors gracefully', async () => {
      mockThis.getNodeParameter.mockImplementation((param: string) => {
        if (param === 'subscriptionId') return 'ABC12DEF';
        if (param === 'recurrences') return '1';
        if (param === 'paymentType') return 'PIX';
        if (param === 'additionalOptions') return {};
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