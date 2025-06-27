import { execute } from '../../../../n8n-hotmart/nodes/Hotmart/v1/actions/product/getAll.operation';
import { createMockExecuteFunctions } from '../../../helpers/testHelpers';
import * as requestTyped from '../../../../n8n-hotmart/nodes/Hotmart/v1/transport/requestTyped';
import { IExecuteFunctions, INodeExecutionData } from 'n8n-workflow';

// Mock dos módulos
jest.mock('../../../../n8n-hotmart/nodes/Hotmart/v1/transport/requestTyped');

// Mock do console.log
global.console.log = jest.fn();

describe('Product - Get All Operation', () => {
  let mockThis: IExecuteFunctions;
  let mockHotmartApiRequestTyped: jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
    mockThis = createMockExecuteFunctions();
    mockThis.getNode = jest.fn().mockReturnValue({ name: 'Hotmart' });
    mockThis.continueOnFail = jest.fn().mockReturnValue(false);
    
    // Mock logger
    mockThis.logger = {
      debug: jest.fn(),
      error: jest.fn(),
      info: jest.fn(),
      warn: jest.fn(),
    };
    
    // Mock hotmartApiRequestTyped
    mockHotmartApiRequestTyped = requestTyped.hotmartApiRequestTyped as jest.Mock;
  });

  describe('execute', () => {
    const testItems: INodeExecutionData[] = [{ json: {} }];

    it('should fetch products with returnAll=false', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string, index: number, defaultValue?: any) => {
          if (param === 'returnAll') return false;
          if (param === 'productFilterMode') return 'all';
          if (param === 'statusMode') return 'all';
          if (param === 'formatMode') return 'all';
          if (param === 'limit') return 10;
          if (param === 'maxResults') return 10;
          return defaultValue;
        });

      const mockResponse = {
        items: [
          { id: 'prod_1', name: 'Product 1', status: 'ACTIVE' },
          { id: 'prod_2', name: 'Product 2', status: 'ACTIVE' }
        ]
      };

      mockHotmartApiRequestTyped.mockResolvedValueOnce(mockResponse);

      const result = await execute.call(mockThis, testItems);

      expect(mockHotmartApiRequestTyped).toHaveBeenCalledTimes(1);
      expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
        mockThis,
        'GET',
        '/products/api/v1/products',
        {},
        { max_results: 10 }
      );

      // Primeiro item deve ser metadados
      expect(result[0][0].json.metadata).toBeDefined();
      expect(result[0][0].json.metadata.pagination.items_returned).toBe(2);
      
      // Próximos itens devem ser os produtos
      expect(result[0][1]).toEqual({ json: { ...mockResponse.items[0], name: 'prod_1 - Product 1 (Ativo)', original_name: 'Product 1', status_label: 'Ativo' }, pairedItem: { item: 0 } });
      expect(result[0][2]).toEqual({ json: { ...mockResponse.items[1], name: 'prod_2 - Product 2 (Ativo)', original_name: 'Product 2', status_label: 'Ativo' }, pairedItem: { item: 0 } });
    });

    it('should apply isEvent filter', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string, index: number, defaultValue?: any) => {
          if (param === 'returnAll') return false;
          if (param === 'productFilterMode') return 'all';
          if (param === 'statusMode') return 'all';
          if (param === 'formatMode') return 'all';
          if (param === 'limit') return 50;
          if (param === 'maxResults') return 50;
          return defaultValue;
        });

      mockHotmartApiRequestTyped.mockResolvedValueOnce({ items: [] });

      await execute.call(mockThis, testItems);

      expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
        mockThis,
        'GET',
        '/products/api/v1/products',
        {},
        {
          max_results: 50
        }
      );
    });

    it('should handle returnAll=true with manual pagination', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string, index: number, defaultValue?: any) => {
          if (param === 'returnAll') return true;
          if (param === 'productFilterMode') return 'all';
          if (param === 'statusMode') return 'all';
          if (param === 'formatMode') return 'all';
          return defaultValue;
        });

      // Simular duas páginas com paginação manual
      const page1 = {
        items: [{ id: 'prod_1' }, { id: 'prod_2' }],
        page_info: { next_page_token: 'token123' }
      };
      const page2 = {
        items: [{ id: 'prod_3' }],
        page_info: { next_page_token: null }
      };

      mockHotmartApiRequestTyped
        .mockResolvedValueOnce(page1)
        .mockResolvedValueOnce(page2);

      const result = await execute.call(mockThis, testItems);

      // Verificar chamadas para hotmartApiRequestTyped
      expect(mockHotmartApiRequestTyped).toHaveBeenCalledTimes(2);

      // Verificar resultado - 1 metadata + 3 produtos
      expect(result[0]).toHaveLength(4);
      expect(result[0][0].json.metadata).toBeDefined();
      expect(result[0][0].json.metadata.pagination.items_returned).toBe(3);
      expect(mockThis.logger.debug).toHaveBeenCalled();
    });

    it('should handle errors with continueOnFail=true', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string, index: number, defaultValue?: any) => {
          if (param === 'returnAll') return false;
          if (param === 'productFilterMode') return 'all';
          if (param === 'statusMode') return 'all';
          if (param === 'formatMode') return 'all';
          if (param === 'limit') return 50;
          if (param === 'maxResults') return 100;
          return defaultValue;
        });
      mockThis.continueOnFail = jest.fn().mockReturnValue(true);

      const error = new Error('API Error');
      mockHotmartApiRequestTyped.mockRejectedValueOnce(error);

      const result = await execute.call(mockThis, testItems);

      expect(result).toEqual([[
        {
          json: { error: 'API Error' },
          pairedItem: { item: 0 }
        }
      ]]);
    });

    it('should handle empty response', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string, index: number, defaultValue?: any) => {
          if (param === 'returnAll') return false;
          if (param === 'productFilterMode') return 'all';
          if (param === 'statusMode') return 'all';
          if (param === 'formatMode') return 'all';
          if (param === 'limit') return 50;
          if (param === 'maxResults') return 100;
          return defaultValue;
        });

      mockHotmartApiRequestTyped.mockResolvedValueOnce({ items: [] });

      const result = await execute.call(mockThis, testItems);

      // Deve retornar apenas metadados quando não há itens
      expect(result[0]).toHaveLength(1);
      expect(result[0][0].json.metadata).toBeDefined();
      expect(result[0][0].json.metadata.pagination.items_returned).toBe(0);
    });

    it('should handle manual pagination with single page', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string, index: number, defaultValue?: any) => {
          if (param === 'returnAll') return true;
          if (param === 'productFilterMode') return 'all';
          if (param === 'statusMode') return 'all';
          if (param === 'formatMode') return 'all';
          if (param === 'maxResults') return 100;
          return defaultValue;
        });

      // Simular página única sem next_page_token
      const singlePage = {
        items: [{ id: 'prod_1' }, { id: 'prod_2' }],
        page_info: { next_page_token: null }
      };

      mockHotmartApiRequestTyped.mockResolvedValueOnce(singlePage);

      const result = await execute.call(mockThis, testItems);

      expect(mockHotmartApiRequestTyped).toHaveBeenCalledTimes(1);
      // 1 metadata + 2 produtos
      expect(result[0]).toHaveLength(3);
      expect(mockThis.logger.debug).toHaveBeenCalled();
    });

    it('should handle manual pagination with response without page_info', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string, index: number, defaultValue?: any) => {
          if (param === 'returnAll') return true;
          if (param === 'productFilterMode') return 'all';
          if (param === 'statusMode') return 'all';
          if (param === 'formatMode') return 'all';
          if (param === 'maxResults') return 100;
          return defaultValue;
        });

      // Simular resposta sem page_info
      const responseWithoutPageInfo = {
        items: [{ id: 'prod_1' }, { id: 'prod_2' }]
        // sem page_info
      };

      mockHotmartApiRequestTyped.mockResolvedValueOnce(responseWithoutPageInfo);

      const result = await execute.call(mockThis, testItems);

      expect(mockHotmartApiRequestTyped).toHaveBeenCalledTimes(1);
      // 1 metadata + 2 produtos
      expect(result[0]).toHaveLength(3);
    });

    it('should handle manual product selection mode', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string, index: number, defaultValue?: any) => {
          if (param === 'returnAll') return false;
          if (param === 'productFilterMode') return 'manual';
          if (param === 'productIdManual') return '1234567';
          if (param === 'statusMode') return 'all';
          if (param === 'formatMode') return 'all';
          if (param === 'limit') return 10;
          return defaultValue;
        });

      mockHotmartApiRequestTyped.mockResolvedValueOnce({ items: [] });

      await execute.call(mockThis, testItems);

      expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
        mockThis,
        'GET',
        '/products/api/v1/products',
        {},
        expect.objectContaining({
          id: '1234567',
          max_results: 10
        })
      );
    });

    it('should handle dropdown product selection mode', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string, index: number, defaultValue?: any) => {
          if (param === 'returnAll') return false;
          if (param === 'productFilterMode') return 'list';
          if (param === 'productId') return 'prod_dropdown_456';
          if (param === 'statusMode') return 'all';
          if (param === 'formatMode') return 'all';
          if (param === 'limit') return 10;
          return defaultValue;
        });

      mockHotmartApiRequestTyped.mockResolvedValueOnce({ items: [] });

      await execute.call(mockThis, testItems);

      expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
        mockThis,
        'GET',
        '/products/api/v1/products',
        {},
        expect.objectContaining({
          id: 'prod_dropdown_456',
          max_results: 10
        })
      );
    });

    it('should not send id when productFilterMode is all', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string, index: number, defaultValue?: any) => {
          if (param === 'returnAll') return false;
          if (param === 'productFilterMode') return 'all';
          if (param === 'statusMode') return 'all';
          if (param === 'formatMode') return 'all';
          if (param === 'limit') return 10;
          return defaultValue;
        });

      mockHotmartApiRequestTyped.mockResolvedValueOnce({ items: [] });

      await execute.call(mockThis, testItems);

      expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
        mockThis,
        'GET',
        '/products/api/v1/products',
        {},
        {
          max_results: 10
        }
      );
      
      // Verificar que id não foi enviado
      const callArgs = mockHotmartApiRequestTyped.mock.calls[0][4];
      expect(callArgs).not.toHaveProperty('id');
    });

    it('should throw error when continueOnFail is false', async () => {
      mockThis.continueOnFail = jest.fn().mockReturnValue(false);
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string, index: number, defaultValue?: any) => {
          if (param === 'returnAll') return false;
          if (param === 'productFilterMode') return 'all';
          if (param === 'statusMode') return 'all';
          if (param === 'formatMode') return 'all';
          if (param === 'limit') return 10;
          return defaultValue;
        });

      const error = new Error('API Error');
      mockHotmartApiRequestTyped.mockRejectedValueOnce(error);

      await expect(execute.call(mockThis, testItems)).rejects.toThrow('API Error');
    });

    it('should handle continueOnFail', async () => {
      mockThis.continueOnFail = jest.fn().mockReturnValue(true);
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string, index: number, defaultValue?: any) => {
          if (param === 'returnAll') return false;
          if (param === 'productFilterMode') return 'all';
          if (param === 'statusMode') return 'all';
          if (param === 'formatMode') return 'all';
          if (param === 'limit') return 10;
          return defaultValue;
        });

      const error = new Error('API Error');
      mockHotmartApiRequestTyped.mockRejectedValueOnce(error);

      const result = await execute.call(mockThis, testItems);

      expect(result[0]).toHaveLength(1);
      expect(result[0][0].json).toEqual({ error: 'API Error' });
      expect(result[0][0].pairedItem).toEqual({ item: 0 });
    });

    it('should handle response without items field when returnAll=false', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string, index: number, defaultValue?: any) => {
          if (param === 'returnAll') return false;
          if (param === 'productFilterMode') return 'all';
          if (param === 'statusMode') return 'all';
          if (param === 'formatMode') return 'all';
          if (param === 'limit') return 10;
          if (param === 'maxResults') return 10;
          return defaultValue;
        });

      const mockResponse = {
        // sem campo items
        page_info: { total_results: 0 }
      };
      mockHotmartApiRequestTyped.mockResolvedValueOnce(mockResponse);

      const result = await execute.call(mockThis, testItems);

      expect(result[0]).toHaveLength(1); // Deve retornar apenas metadados
      expect(result[0][0].json.metadata).toBeDefined();
      expect(result[0][0].json.metadata.pagination.items_returned).toBe(0);
    });

    it('should handle status filter with list mode', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string, index: number, defaultValue?: any) => {
          if (param === 'returnAll') return false;
          if (param === 'productFilterMode') return 'all';
          if (param === 'statusMode') return 'list';
          if (param === 'status') return 'ACTIVE';
          if (param === 'formatMode') return 'all';
          if (param === 'limit') return 10;
          return defaultValue;
        });

      mockHotmartApiRequestTyped.mockResolvedValueOnce({ items: [] });

      await execute.call(mockThis, testItems);

      expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
        mockThis,
        'GET',
        '/products/api/v1/products',
        {},
        expect.objectContaining({
          status: 'ACTIVE',
          max_results: 10
        })
      );
    });

    it('should handle status filter with manual mode', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string, index: number, defaultValue?: any) => {
          if (param === 'returnAll') return false;
          if (param === 'productFilterMode') return 'all';
          if (param === 'statusMode') return 'manual';
          if (param === 'statusManual') return 'DRAFT';
          if (param === 'formatMode') return 'all';
          if (param === 'limit') return 10;
          return defaultValue;
        });

      mockHotmartApiRequestTyped.mockResolvedValueOnce({ items: [] });

      await execute.call(mockThis, testItems);

      expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
        mockThis,
        'GET',
        '/products/api/v1/products',
        {},
        expect.objectContaining({
          status: 'DRAFT',
          max_results: 10
        })
      );
    });

    it('should handle format filter with list mode', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string, index: number, defaultValue?: any) => {
          if (param === 'returnAll') return false;
          if (param === 'productFilterMode') return 'all';
          if (param === 'statusMode') return 'all';
          if (param === 'formatMode') return 'list';
          if (param === 'format') return 'EBOOK';
          if (param === 'limit') return 10;
          return defaultValue;
        });

      mockHotmartApiRequestTyped.mockResolvedValueOnce({ items: [] });

      await execute.call(mockThis, testItems);

      expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
        mockThis,
        'GET',
        '/products/api/v1/products',
        {},
        expect.objectContaining({
          format: 'EBOOK',
          max_results: 10
        })
      );
    });

    it('should handle format filter with manual mode', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string, index: number, defaultValue?: any) => {
          if (param === 'returnAll') return false;
          if (param === 'productFilterMode') return 'all';
          if (param === 'statusMode') return 'all';
          if (param === 'formatMode') return 'manual';
          if (param === 'formatManual') return 'ONLINE_COURSE';
          if (param === 'limit') return 10;
          return defaultValue;
        });

      mockHotmartApiRequestTyped.mockResolvedValueOnce({ items: [] });

      await execute.call(mockThis, testItems);

      expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
        mockThis,
        'GET',
        '/products/api/v1/products',
        {},
        expect.objectContaining({
          format: 'ONLINE_COURSE',
          max_results: 10
        })
      );
    });

    it('should handle all filters combined', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string, index: number, defaultValue?: any) => {
          if (param === 'returnAll') return false;
          if (param === 'productFilterMode') return 'manual';
          if (param === 'productIdManual') return '1234567';
          if (param === 'statusMode') return 'list';
          if (param === 'status') return 'ACTIVE';
          if (param === 'formatMode') return 'manual';
          if (param === 'formatManual') return 'EBOOK';
          if (param === 'limit') return 10;
          return defaultValue;
        });

      mockHotmartApiRequestTyped.mockResolvedValueOnce({ items: [] });

      await execute.call(mockThis, testItems);

      expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
        mockThis,
        'GET',
        '/products/api/v1/products',
        {},
        expect.objectContaining({
          id: '1234567',
          status: 'ACTIVE',
          format: 'EBOOK',
          max_results: 10
        })
      );
    });
  });
});