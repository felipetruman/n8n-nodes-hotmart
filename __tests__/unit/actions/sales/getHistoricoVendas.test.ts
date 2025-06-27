import { execute } from '../../../../n8n-hotmart/nodes/Hotmart/v1/actions/sales/getHistoricoVendas.operation';
import { createMockExecuteFunctions } from '../../../helpers/testHelpers';
import * as requestTyped from '../../../../n8n-hotmart/nodes/Hotmart/v1/transport/requestTyped';
import { IExecuteFunctions, INodeExecutionData } from 'n8n-workflow';

// Mock dos módulos
jest.mock('../../../../n8n-hotmart/nodes/Hotmart/v1/transport/requestTyped');

// Mock do console.log
global.console.log = jest.fn();

describe('Sales - Get Historico Vendas Operation', () => {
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

    it('should fetch sales history with returnAll=false', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string, index: number, defaultValue?: any) => {
          if (param === 'returnAll') return false;
          if (param === 'transactionStatusMode') return 'all';
          if (param === 'paymentTypeMode') return 'all';
          if (param === 'commissionAsMode') return 'all';
          if (param === 'productFilterMode') return 'all';
          if (param === 'quickPeriod') return undefined; // Sem período rápido
          if (param === 'filters') return {};
          if (param === 'limit') return 10;
          if (param === 'maxResults') return 100;
          return defaultValue;
        });

      const mockResponse = {
        items: [
          { transaction_id: 'trans_1', value: 100 },
          { transaction_id: 'trans_2', value: 200 }
        ]
      };

      mockHotmartApiRequestTyped.mockResolvedValueOnce(mockResponse);

      const result = await execute.call(mockThis, testItems);

      expect(mockHotmartApiRequestTyped).toHaveBeenCalledTimes(1);
      expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
        mockThis,
        'GET',
        '/payments/api/v1/sales/history',
        {},
        { max_results: 10 }  // Com limit=10 e maxResults=100, busca min(10, 100) = 10
      );

      // Com a nova implementação, o primeiro item é metadata
      expect(result[0]).toHaveLength(3); // 2 items + 1 metadata
      expect(result[0][0].json).toHaveProperty('metadata');
      expect(result[0][0].json.metadata.pagination).toBeDefined();
      expect(result[0][0].json.metadata.pagination.items_returned).toBe(2);
      expect(result[0][1]).toEqual({ json: mockResponse.items[0], pairedItem: { item: 0 } });
      expect(result[0][2]).toEqual({ json: mockResponse.items[1], pairedItem: { item: 0 } });
    });

    it('should apply transaction status filter', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string, index: number, defaultValue?: any) => {
          if (param === 'returnAll') return false;
          if (param === 'transactionStatusMode') return 'list';
          if (param === 'transactionStatus') return 'APPROVED';
          if (param === 'paymentTypeMode') return 'all';
          if (param === 'commissionAsMode') return 'all';
          if (param === 'productFilterMode') return 'all';
          if (param === 'quickPeriod') return undefined; // Sem período rápido
          if (param === 'filters') return {};
          if (param === 'limit') return 50;
          if (param === 'maxResults') return 100;
          return defaultValue;
        });

      mockHotmartApiRequestTyped.mockResolvedValueOnce({ items: [] });

      await execute.call(mockThis, testItems);

      expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
        mockThis,
        'GET',
        '/payments/api/v1/sales/history',
        {},
        {
          max_results: 50,
          transaction_status: 'APPROVED'
        }
      );
    });

    it('should apply date filters', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string, index: number, defaultValue?: any) => {
          if (param === 'returnAll') return false;
          if (param === 'transactionStatusMode') return 'all';
          if (param === 'paymentTypeMode') return 'all';
          if (param === 'commissionAsMode') return 'all';
          if (param === 'productFilterMode') return 'all';
          if (param === 'quickPeriod') return undefined; // Sem período rápido
          if (param === 'filters') return { 
            startDate: '2024-01-01T00:00:00Z',
            endDate: '2024-01-31T23:59:59Z'
          };
          if (param === 'limit') return 50;
          if (param === 'maxResults') return 100;
          return defaultValue;
        });

      mockHotmartApiRequestTyped.mockResolvedValueOnce({ items: [] });

      await execute.call(mockThis, testItems);

      expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
        mockThis,
        'GET',
        '/payments/api/v1/sales/history',
        {},
        {
          max_results: 50,
          start_date: 1704067200000,
          end_date: 1706745599000
        }
      );
    });

    it('should apply all filters', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string, index: number, defaultValue?: any) => {
          if (param === 'returnAll') return false;
          if (param === 'transactionStatusMode') return 'list';
          if (param === 'transactionStatus') return 'APPROVED';
          if (param === 'paymentTypeMode') return 'list';
          if (param === 'paymentType') return 'CREDIT_CARD';
          if (param === 'commissionAsMode') return 'list';
          if (param === 'commissionAs') return 'PRODUCER';
          if (param === 'productFilterMode') return 'list';
          if (param === 'productId') return 'prod_123';
          if (param === 'quickPeriod') return undefined; // Sem período rápido
          if (param === 'filters') return { 
            buyerEmail: 'buyer@example.com',
            startDate: '2024-01-01T00:00:00Z',
            endDate: '2024-01-31T23:59:59Z'
          };
          if (param === 'limit') return 50;
          if (param === 'maxResults') return 100;
          return defaultValue;
        });

      mockHotmartApiRequestTyped.mockResolvedValueOnce({ items: [] });

      await execute.call(mockThis, testItems);

      expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
        mockThis,
        'GET',
        '/payments/api/v1/sales/history',
        {},
        {
          max_results: 50,
          product_id: 'prod_123',
          buyer_email: 'buyer@example.com',
          transaction_status: 'APPROVED',
          payment_type: 'CREDIT_CARD',
          commission_as: 'PRODUCER',
          start_date: 1704067200000,
          end_date: 1706745599000
        }
      );
    });

    it('should handle returnAll=true with pagination', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string, index: number, defaultValue?: any) => {
          if (param === 'returnAll') return true;
          if (param === 'transactionStatusMode') return 'all';
          if (param === 'paymentTypeMode') return 'all';
          if (param === 'commissionAsMode') return 'all';
          if (param === 'productFilterMode') return 'all';
          if (param === 'filters') return {};
          return defaultValue;
        });

      // Simular duas páginas
      const page1 = {
        items: [{ transaction_id: 'trans_1' }, { transaction_id: 'trans_2' }],
        page_info: { next_page_token: 'token123' }
      };
      const page2 = {
        items: [{ transaction_id: 'trans_3' }],
        page_info: { next_page_token: null }
      };

      mockHotmartApiRequestTyped
        .mockResolvedValueOnce(page1)
        .mockResolvedValueOnce(page2);

      const result = await execute.call(mockThis, testItems);

      expect(mockHotmartApiRequestTyped).toHaveBeenCalledTimes(2);
      // metadata + 3 items
      expect(result[0]).toHaveLength(4); // 3 items + 1 metadata;
      expect(result[0][0].json).toHaveProperty('metadata');
    });

    it('should handle errors with continueOnFail=true', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string, index: number, defaultValue?: any) => {
          if (param === 'returnAll') return false;
          if (param === 'transactionStatusMode') return 'all';
          if (param === 'paymentTypeMode') return 'all';
          if (param === 'commissionAsMode') return 'all';
          if (param === 'productFilterMode') return 'all';
          if (param === 'filters') return {};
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

    it('should throw error with continueOnFail=false', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string, index: number, defaultValue?: any) => {
          if (param === 'returnAll') return false;
          if (param === 'transactionStatusMode') return 'all';
          if (param === 'paymentTypeMode') return 'all';
          if (param === 'commissionAsMode') return 'all';
          if (param === 'productFilterMode') return 'all';
          if (param === 'filters') return {};
          if (param === 'limit') return 50;
          if (param === 'maxResults') return 100;
          return defaultValue;
        });
      mockThis.continueOnFail = jest.fn().mockReturnValue(false);

      const error = new Error('API Error');
      mockHotmartApiRequestTyped.mockRejectedValueOnce(error);

      await expect(execute.call(mockThis, testItems)).rejects.toThrow('API Error');
    });

    it('should handle empty response', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string, index: number, defaultValue?: any) => {
          if (param === 'returnAll') return false;
          if (param === 'transactionStatusMode') return 'all';
          if (param === 'paymentTypeMode') return 'all';
          if (param === 'commissionAsMode') return 'all';
          if (param === 'productFilterMode') return 'all';
          if (param === 'filters') return {};
          if (param === 'limit') return 50;
          if (param === 'maxResults') return 100;
          return defaultValue;
        });

      mockHotmartApiRequestTyped.mockResolvedValueOnce({ items: [] });

      const result = await execute.call(mockThis, testItems);

      // Com resposta vazia, ainda retorna metadata
      expect(result[0]).toHaveLength(1); // Apenas metadata
      expect(result[0][0].json).toHaveProperty('metadata');
      expect(result[0][0].json.metadata.pagination.items_returned).toBe(0);
    });

    it('should handle empty items array', async () => {
      const emptyItems: INodeExecutionData[] = [];
      
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string, index: number, defaultValue?: any) => {
          if (param === 'returnAll') return false;
          if (param === 'transactionStatusMode') return 'all';
          if (param === 'paymentTypeMode') return 'all';
          if (param === 'commissionAsMode') return 'all';
          if (param === 'productFilterMode') return 'all';
          if (param === 'filters') return {};
          if (param === 'limit') return 10;
          if (param === 'maxResults') return 100;
          return defaultValue;
        });

      mockHotmartApiRequestTyped.mockResolvedValueOnce({ 
        items: [{ transaction: 'HP123', status: 'approved' }] 
      });

      const result = await execute.call(mockThis, emptyItems);

      // metadata + 1 item
      expect(result[0]).toHaveLength(2); // 1 item + 1 metadata
      expect(result[0][0].json).toHaveProperty('metadata');
      expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
        mockThis,
        'GET',
        '/payments/api/v1/sales/history',
        {},
        expect.objectContaining({ max_results: 10 })
      );
    });

    it('should handle filter with transaction field', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string, index: number, defaultValue?: any) => {
          if (param === 'returnAll') return false;
          if (param === 'transactionStatusMode') return 'all';
          if (param === 'paymentTypeMode') return 'all';
          if (param === 'commissionAsMode') return 'all';
          if (param === 'productFilterMode') return 'all';
          if (param === 'filters') return { 
            transaction: 'HP999888777'
          };
          if (param === 'limit') return 10;
          if (param === 'maxResults') return 100;
          return defaultValue;
        });

      mockHotmartApiRequestTyped.mockResolvedValueOnce({ 
        items: [{ transaction: 'HP999888777', status: 'approved' }] 
      });

      await execute.call(mockThis, testItems);

      expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
        mockThis,
        'GET',
        '/payments/api/v1/sales/history',
        {},
        expect.objectContaining({ 
          max_results: 10,
          transaction: 'HP999888777'
        })
      );
    });

    it('should handle response without items array', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string, index: number, defaultValue?: any) => {
          if (param === 'returnAll') return false;
          if (param === 'transactionStatusMode') return 'all';
          if (param === 'paymentTypeMode') return 'all';
          if (param === 'commissionAsMode') return 'all';
          if (param === 'productFilterMode') return 'all';
          if (param === 'filters') return {};
          if (param === 'limit') return 10;
          if (param === 'maxResults') return 100;
          return defaultValue;
        });

      mockHotmartApiRequestTyped.mockResolvedValueOnce({}); // Response without items

      const result = await execute.call(mockThis, testItems);

      // Com resposta vazia, ainda retorna metadata
      expect(result[0]).toHaveLength(1); // Apenas metadata
      expect(result[0][0].json).toHaveProperty('metadata');
      expect(result[0][0].json.metadata.pagination.items_returned).toBe(0);
    });
  });
});