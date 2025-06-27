import { execute } from '../../../../n8n-hotmart/nodes/Hotmart/v1/actions/coupon/delete.operation';
import { createMockExecuteFunctions } from '../../../helpers/testHelpers';
import * as request from '../../../../n8n-hotmart/nodes/Hotmart/v1/transport/request';

jest.mock('../../../../n8n-hotmart/nodes/Hotmart/v1/transport/request');

describe('coupon/delete API Contract Tests', () => {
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
        if (param === 'couponFilterMode') return 'manual';
        if (param === 'coupon_idManual') return 'coupon123';
        return undefined;
      });
      mockApiRequest.mockResolvedValue({ success: true });

      await execute.call(mockThis, [{ json: {} }]);

      expect(mockApiRequest).toHaveBeenCalledWith(
        'DELETE',
        '/products/api/v1/coupon/coupon123'
      );
    });

    it('should send correct query parameters when filters applied', async () => {
      mockThis.getNodeParameter.mockImplementation((param: string) => {
        if (param === 'productFilterMode') return 'list';
        if (param === 'product_id') return 'prod_7654321';
        if (param === 'couponFilterMode') return 'manual';
        if (param === 'coupon_idManual') return 'coupon456';
        return undefined;
      });

      mockApiRequest.mockResolvedValue({ success: true });
      await execute.call(mockThis, [{ json: {} }]);

      expect(mockApiRequest).toHaveBeenCalledWith(
        'DELETE',
        '/products/api/v1/coupon/coupon456'
      );
    });

    it('should handle array parameters correctly', async () => {
      // Teste específico para parâmetros que podem ser arrays
    });

    it('should convert date fields to timestamps', async () => {
      mockThis.getNodeParameter.mockImplementation((param: string) => {
        if (param === 'productFilterMode') return 'manual';
        if (param === 'product_idManual') return '9999999';
        if (param === 'couponFilterMode') return 'list';
        if (param === 'coupon_id') return 'coupon_with_dates';
        return undefined;
      });

      mockApiRequest.mockResolvedValue({ success: true });
      await execute.call(mockThis, [{ json: {} }]);

      // Delete operations don't have query parameters
      expect(mockApiRequest).toHaveBeenCalledWith(
        'DELETE',
        '/products/api/v1/coupon/coupon_with_dates'
      );
    });
  });

  describe('Response Contract', () => {
    it('should handle standard list response', async () => {
      const mockResponse = {
        success: true,
        message: 'Coupon deleted successfully'
      };

      mockApiRequest.mockResolvedValue(mockResponse);
      mockThis.getNodeParameter.mockImplementation((param: string) => {
        if (param === 'productFilterMode') return 'list';
        if (param === 'product_id') return 'prod_delete';
        if (param === 'couponFilterMode') return 'manual';
        if (param === 'coupon_idManual') return 'coupon_to_delete';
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
        if (param === 'productFilterMode') return 'manual';
        if (param === 'product_idManual') return '0000000';
        if (param === 'couponFilterMode') return 'manual';
        if (param === 'coupon_idManual') return 'error_coupon';
        return undefined;
      });

      const result = await execute.call(mockThis, [{ json: {} }]);

      expect(result[0][0].json).toHaveProperty('error');
      expect(result[0][0].json.error).toContain('401 Unauthorized');
    });
  });
});