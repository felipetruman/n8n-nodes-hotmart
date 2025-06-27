import { execute } from '../../../../n8n-hotmart/nodes/Hotmart/v1/actions/coupon/create.operation';
import { createMockExecuteFunctions } from '../../../helpers/testHelpers';
import * as request from '../../../../n8n-hotmart/nodes/Hotmart/v1/transport/request';

jest.mock('../../../../n8n-hotmart/nodes/Hotmart/v1/transport/request');

describe('coupon/create API Contract Tests', () => {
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
        if (param === 'productFilterMode') return 'manual';
        if (param === 'product_idManual') return '1234567';
        if (param === 'code') return 'TESTCODE';
        if (param === 'discount') return 10;
        if (param === 'options') return {};
        return undefined;
      });
      mockApiRequest.mockResolvedValue({ code: 'TESTCODE', discount_value: 10 });

      await execute.call(mockThis, [{ json: {} }]);

      expect(mockApiRequest).toHaveBeenCalledWith(
        'POST',
        '/products/api/v1/product/1234567/coupon',
        expect.objectContaining({
          code: 'TESTCODE',
          discount: 0.1,
          offer_ids: []
        })
      );
    });

    it('should send correct query parameters when filters applied', async () => {
      mockThis.getNodeParameter.mockImplementation((param: string) => {
        if (param === 'productFilterMode') return 'manual';
        if (param === 'product_idManual') return '1234567';
        if (param === 'code') return 'DISCOUNT20';
        if (param === 'discount') return 20;
        if (param === 'options') return { 
          affiliate: 'affiliate@example.com',
          offer_ids: 'offer1,offer2'
        };
        return undefined;
      });

      mockApiRequest.mockResolvedValue({ code: 'DISCOUNT20', discount_value: 20 });
      await execute.call(mockThis, [{ json: {} }]);

      expect(mockApiRequest).toHaveBeenCalledWith(
        'POST',
        '/products/api/v1/product/1234567/coupon',
        expect.objectContaining({
          code: 'DISCOUNT20',
          discount: 0.2,
          affiliate: 'affiliate@example.com',
          offer_ids: ['offer1', 'offer2']
        })
      );
    });

    it('should handle array parameters correctly', async () => {
      // Teste específico para parâmetros que podem ser arrays
    });

    it('should convert date fields to timestamps', async () => {
      mockThis.getNodeParameter.mockImplementation((param: string) => {
        if (param === 'productFilterMode') return 'list';
        if (param === 'product_id') return 'prod_1234567';
        if (param === 'code') return 'DATETEST';
        if (param === 'discount') return 15;
        if (param === 'options') return { 
          start_date: '2024-01-01T00:00:00',
          end_date: '2024-12-31T23:59:59'
        };
        return undefined;
      });

      mockApiRequest.mockResolvedValue({ code: 'DATETEST', discount_value: 15 });
      await execute.call(mockThis, [{ json: {} }]);

      const call = mockApiRequest.mock.calls[0];
      const body = call[2];

      expect(typeof body.start_date).toBe('number');
      expect(typeof body.end_date).toBe('number');
      expect(body.start_date).toBe(1704067200000); // 2024-01-01T00:00:00 UTC
      expect(body.end_date).toBe(1735689599000); // 2024-12-31T23:59:59 UTC
    });
  });

  describe('Response Contract', () => {
    it('should handle standard list response', async () => {
      const mockResponse = {
        code: 'SUCCESS10',
        discount_type: 'PERCENTAGE',
        discount_value: 10,
        expiration_date: 1735689599000
      };

      mockApiRequest.mockResolvedValue(mockResponse);
      mockThis.getNodeParameter.mockImplementation((param: string) => {
        if (param === 'productFilterMode') return 'manual';
        if (param === 'product_idManual') return '9876543';
        if (param === 'code') return 'SUCCESS10';
        if (param === 'discount') return 10;
        if (param === 'options') return {};
        return undefined;
      });

      const result = await execute.call(mockThis, [{ json: {} }]);

      expect(result[0]).toHaveLength(1);
      expect(result[0][0].json).toEqual(mockResponse);
    });

    it('should handle pagination correctly', async () => {
      // Teste de paginação
    });

    it('should handle API errors gracefully', async () => {
      mockApiRequest.mockRejectedValue(new Error('API Error: 401 Unauthorized'));
      mockThis.continueOnFail.mockReturnValue(true);
      mockThis.getNodeParameter.mockImplementation((param: string) => {
        if (param === 'productFilterMode') return 'list';
        if (param === 'product_id') return 'prod_error';
        if (param === 'code') return 'ERRORTEST';
        if (param === 'discount') return 10;
        if (param === 'options') return {};
        return undefined;
      });

      const result = await execute.call(mockThis, [{ json: {} }]);

      expect(result[0][0].json).toHaveProperty('error');
      expect(result[0][0].json.error).toContain('401 Unauthorized');
    });
  });
});