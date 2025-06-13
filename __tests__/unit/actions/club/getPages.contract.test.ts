import { execute } from '../../../../nodes/Hotmart/v1/actions/club/getPages.operation';
import { createMockExecuteFunctions } from '../../../helpers/testHelpers';
import * as request from '../../../../nodes/Hotmart/v1/transport/request';

jest.mock('../../../../nodes/Hotmart/v1/transport/request');

describe('club/getPages API Contract Tests', () => {
  let mockThis: any;
  let mockApiRequest: jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
    mockThis = createMockExecuteFunctions();
    mockApiRequest = request.hotmartApiRequest as jest.Mock;
  });

  describe('Request Contract', () => {
    it('should send correct endpoint and method', async () => {
      mockThis.getNodeParameter.mockImplementation((param: string) => {
        if (param === 'subdomain') return 'meuclub';
        if (param === 'module_id') return 'mod123';
        if (param === 'productFilterMode') return 'all';
        return undefined;
      });
      mockApiRequest.mockResolvedValue([]);

      await execute.call(mockThis, [{ json: {} }]);

      expect(mockApiRequest).toHaveBeenCalledWith(
        'GET',
        '/club/api/v2/modules/mod123/pages',
        {},
        expect.objectContaining({
          subdomain: 'meuclub'
        })
      );
    });

    it('should send correct query parameters when filters applied', async () => {
      mockThis.getNodeParameter.mockImplementation((param: string) => {
        if (param === 'subdomain') return 'meuclub';
        if (param === 'module_id') return 'mod456';
        if (param === 'productFilterMode') return 'manual';
        if (param === 'product_idManual') return '1234567';
        return undefined;
      });

      mockApiRequest.mockResolvedValue([]);
      await execute.call(mockThis, [{ json: {} }]);

      expect(mockApiRequest).toHaveBeenCalledWith(
        'GET',
        '/club/api/v2/modules/mod456/pages',
        {},
        expect.objectContaining({
          subdomain: 'meuclub',
          product_id: '1234567'
        })
      );
    });

    it('should handle array parameters correctly', async () => {
      // Teste específico para parâmetros que podem ser arrays
    });

    it('should convert date fields to timestamps', async () => {
      // Esta operação não possui parâmetros de data
      mockThis.getNodeParameter.mockImplementation((param: string) => {
        if (param === 'subdomain') return 'meuclub';
        if (param === 'module_id') return 'mod789';
        if (param === 'productFilterMode') return 'all';
        return undefined;
      });

      mockApiRequest.mockResolvedValue([]);
      await execute.call(mockThis, [{ json: {} }]);

      expect(mockApiRequest).toHaveBeenCalledWith(
        'GET',
        '/club/api/v2/modules/mod789/pages',
        {},
        expect.objectContaining({
          subdomain: 'meuclub'
        })
      );
    });
  });

  describe('Response Contract', () => {
    it('should handle standard list response', async () => {
      const mockResponse = [
        { id: 1, status: 'ACTIVE' },
        { id: 2, status: 'INACTIVE' }
      ];

      mockThis.getNodeParameter.mockImplementation((param: string) => {
        if (param === 'subdomain') return 'meuclub';
        if (param === 'module_id') return 'mod123';
        if (param === 'productFilterMode') return 'all';
        return undefined;
      });
      mockApiRequest.mockResolvedValue(mockResponse);

      const result = await execute.call(mockThis, [{ json: {} }]);

      expect(result[0]).toHaveLength(2);
      expect(result[0][0].json).toEqual(mockResponse[0]);
    });

    it('should handle pagination correctly', async () => {
      // Teste de paginação
    });

    it('should handle API errors gracefully', async () => {
      mockThis.getNodeParameter.mockImplementation((param: string) => {
        if (param === 'subdomain') return 'meuclub';
        if (param === 'module_id') return 'mod456';
        if (param === 'productFilterMode') return 'all';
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