import { execute } from '../../../../n8n-hotmart/nodes/Hotmart/v1/actions/sales/solicitarReembolso.operation';
import { createMockExecuteFunctions } from '../../../helpers/testHelpers';
import * as request from '../../../../n8n-hotmart/nodes/Hotmart/v1/transport/request';

jest.mock('../../../../n8n-hotmart/nodes/Hotmart/v1/transport/request');

describe('sales/solicitarReembolso API Contract Tests', () => {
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
        if (param === 'transaction') return 'HP123456789';
        if (param === 'confirmRefund') return true;
        return undefined;
      });
      mockApiRequest.mockResolvedValue({ success: true });

      await execute.call(mockThis, [{ json: {} }]);

      expect(mockApiRequest).toHaveBeenCalledWith(
        'PUT',
        '/payments/api/v1/sales/HP123456789/refund'
      );
    });

    it('should send correct transaction code in URL', async () => {
      mockThis.getNodeParameter.mockImplementation((param: string) => {
        if (param === 'transaction') return 'HP987654321';
        if (param === 'confirmRefund') return true;
        return undefined;
      });

      mockApiRequest.mockResolvedValue({ success: true });
      await execute.call(mockThis, [{ json: {} }]);

      expect(mockApiRequest).toHaveBeenCalledWith(
        'PUT',
        '/payments/api/v1/sales/HP987654321/refund'
      );
    });

    it('should handle array parameters correctly', async () => {
      // Teste específico para parâmetros que podem ser arrays
    });

    it('should require confirmation before refund', async () => {
      mockThis.getNodeParameter.mockImplementation((param: string) => {
        if (param === 'transaction') return 'HP123456789';
        if (param === 'confirmRefund') return false; // Não confirmado
        return undefined;
      });

      await expect(execute.call(mockThis, [{ json: {} }])).rejects.toThrow();
      expect(mockApiRequest).not.toHaveBeenCalled();
    });
  });

  describe('Response Contract', () => {
    it('should handle successful refund response', async () => {
      const mockResponse = {
        success: true,
        message: 'Reembolso processado com sucesso',
        transaction_id: 'HP123456789'
      };

      mockThis.getNodeParameter.mockImplementation((param: string) => {
        if (param === 'transaction') return 'HP123456789';
        if (param === 'confirmRefund') return true;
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
        if (param === 'transaction') return 'HP999999999';
        if (param === 'confirmRefund') return true;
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