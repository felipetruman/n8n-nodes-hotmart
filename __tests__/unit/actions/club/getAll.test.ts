import { execute } from '../../../../n8n-hotmart/nodes/Hotmart/v1/actions/club/getAll.operation';
import { createMockExecuteFunctions } from '../../../helpers/testHelpers';
import * as requestTyped from '../../../../n8n-hotmart/nodes/Hotmart/v1/transport/requestTyped';
import { IExecuteFunctions, INodeExecutionData } from 'n8n-workflow';

// Mock dos módulos
jest.mock('../../../../n8n-hotmart/nodes/Hotmart/v1/transport/requestTyped');

// Mock do console.log
global.console.log = jest.fn();

describe('Club - Get All Operation', () => {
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

    it('should fetch club students', async () => {
      mockThis.getNodeParameter = jest.fn().mockImplementation((param: string, index: number, defaultValue?: any) => {
        if (param === 'returnAll') return false;
        if (param === 'subdomain') return 'club-123';
        if (param === 'filters') return {};
        if (param === 'limit') return 10;
        if (param === 'maxResults') return 100;
        return defaultValue;
      });

      const mockResponse = {
        items: [
          { id: 'student_1', name: 'Student 1' },
          { id: 'student_2', name: 'Student 2' }
        ]
      };

      mockHotmartApiRequestTyped.mockResolvedValueOnce(mockResponse);

      const result = await execute.call(mockThis, testItems);

      expect(mockHotmartApiRequestTyped).toHaveBeenCalledTimes(1);
      expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
        mockThis,
        'GET',
        '/club/api/v1/users',
        {},
        { 
          subdomain: 'club-123',
          max_results: 10  // Com limit=10, busca apenas 10 items
        }
      );

      // Com a nova implementação, o primeiro item é metadata
      expect(result[0]).toHaveLength(3); // 2 items + 1 metadata
      expect(result[0][0].json).toHaveProperty('metadata');
      expect(result[0][1]).toEqual({ json: mockResponse.items[0], pairedItem: { item: 0 } });
      expect(result[0][2]).toEqual({ json: mockResponse.items[1], pairedItem: { item: 0 } });
    });

    it('should handle errors with continueOnFail=true', async () => {
      mockThis.getNodeParameter = jest.fn().mockImplementation((param: string, index: number, defaultValue?: any) => {
        if (param === 'returnAll') return false;
        if (param === 'subdomain') return 'club-123';
        if (param === 'filters') return {};
        if (param === 'limit') return 10;
        if (param === 'maxResults') return 100;
        return defaultValue;
      });
      mockThis.continueOnFail = jest.fn().mockReturnValue(true);

      const error = new Error('API Error');
      mockHotmartApiRequestTyped.mockRejectedValueOnce(error);

      const result = await execute.call(mockThis, testItems);

      // Com erro, retorna apenas o erro (sem metadata)
      expect(result).toEqual([[
        {
          json: { error: 'API Error' },
          pairedItem: { item: 0 }
        }
      ]]);
    });

    it('should throw error with continueOnFail=false', async () => {
      mockThis.getNodeParameter = jest.fn().mockImplementation((param: string, index: number, defaultValue?: any) => {
        if (param === 'returnAll') return false;
        if (param === 'subdomain') return 'club-123';
        if (param === 'filters') return {};
        if (param === 'limit') return 10;
        if (param === 'maxResults') return 100;
        return defaultValue;
      });
      mockThis.continueOnFail = jest.fn().mockReturnValue(false);

      const error = new Error('API Error');
      mockHotmartApiRequestTyped.mockRejectedValueOnce(error);

      await expect(execute.call(mockThis, testItems)).rejects.toThrow('API Error');
    });

    it('should handle empty response', async () => {
      mockThis.getNodeParameter = jest.fn().mockImplementation((param: string, index: number, defaultValue?: any) => {
        if (param === 'returnAll') return false;
        if (param === 'subdomain') return 'club-123';
        if (param === 'filters') return {};
        if (param === 'limit') return 10;
        if (param === 'maxResults') return 100;
        return defaultValue;
      });

      mockHotmartApiRequestTyped.mockResolvedValueOnce({ items: [] });

      const result = await execute.call(mockThis, testItems);

      // Com resposta vazia, ainda retorna metadata
      expect(result[0]).toHaveLength(1); // Apenas metadata
      expect(result[0][0].json).toHaveProperty('metadata');
    });

    it('should handle returnAll with pagination', async () => {
      mockThis.getNodeParameter = jest.fn().mockImplementation((param: string) => {
        if (param === 'returnAll') return true;
        if (param === 'subdomain') return 'club-123';
        if (param === 'filters') return {};
        if (param === 'limit') return 50;
        if (param === 'maxResults') return 100;
        return undefined;
      });

      const mockResponse1 = {
        items: [
          { id: 'student_1', name: 'Student 1' },
          { id: 'student_2', name: 'Student 2' }
        ],
        page_info: {
          next_page_token: 'page2',
          results_per_page: 2
        }
      };

      const mockResponse2 = {
        items: [
          { id: 'student_3', name: 'Student 3' }
        ],
        page_info: {
          next_page_token: null,
          results_per_page: 1
        }
      };

      mockHotmartApiRequestTyped
        .mockResolvedValueOnce(mockResponse1)
        .mockResolvedValueOnce(mockResponse2);

      const result = await execute.call(mockThis, testItems);

      expect(mockHotmartApiRequestTyped).toHaveBeenCalledTimes(2);
      
      // Verificar primeira chamada
      const firstCall = mockHotmartApiRequestTyped.mock.calls[0];
      expect(firstCall[1]).toBe('GET');
      expect(firstCall[2]).toBe('/club/api/v1/users');
      expect(firstCall[4]).toMatchObject({
        subdomain: 'club-123',
        max_results: 500  // Com returnAll=true, usa 500
      });
      
      // Verificar segunda chamada tem page_token
      const secondCall = mockHotmartApiRequestTyped.mock.calls[1];
      expect(secondCall[4]).toHaveProperty('page_token');

      // metadata + 3 items
      expect(result[0]).toHaveLength(4); // 3 items + 1 metadata;
      expect(result[0][0].json).toHaveProperty('metadata');
      expect(mockThis.logger?.debug).toHaveBeenCalled();
    });

    it('should handle returnAll without page_info', async () => {
      mockThis.getNodeParameter = jest.fn().mockImplementation((param: string, index: number, defaultValue?: any) => {
        if (param === 'returnAll') return true;
        if (param === 'subdomain') return 'club-123';
        if (param === 'filters') return {};
        if (param === 'limit') return defaultValue === undefined ? 50 : defaultValue;
        if (param === 'maxResults') return defaultValue === undefined ? 100 : defaultValue;
        return defaultValue;
      });

      const mockResponse = {
        items: [
          { id: 'student_1', name: 'Student 1' },
          { id: 'student_2', name: 'Student 2' }
        ]
        // No page_info
      };

      mockHotmartApiRequestTyped.mockResolvedValueOnce(mockResponse);

      const result = await execute.call(mockThis, testItems);

      expect(mockHotmartApiRequestTyped).toHaveBeenCalledTimes(1);
      // metadata + 2 items
      expect(result[0]).toHaveLength(3); // 2 items + 1 metadata;
      expect(result[0][0].json).toHaveProperty('metadata');
    });

    it('should handle returnAll with no items in response', async () => {
      mockThis.getNodeParameter = jest.fn().mockImplementation((param: string, index: number, defaultValue?: any) => {
        if (param === 'returnAll') return true;
        if (param === 'subdomain') return 'club-123';
        if (param === 'filters') return {};
        if (param === 'limit') return defaultValue === undefined ? 50 : defaultValue;
        if (param === 'maxResults') return defaultValue === undefined ? 100 : defaultValue;
        return defaultValue;
      });

      const mockResponse = {
        page_info: {
          next_page_token: null,
          results_per_page: 0
        }
        // No items
      };

      mockHotmartApiRequestTyped.mockResolvedValueOnce(mockResponse);

      const result = await execute.call(mockThis, testItems);

      // Com returnAll=true e sem items, ainda retorna metadata
      expect(result[0]).toHaveLength(1); // Apenas metadata
      expect(result[0][0].json).toHaveProperty('metadata');
      expect(result[0][0].json.metadata).toBeDefined();
      expect(result[0][0].json.metadata.pagination).toBeDefined();
      expect(result[0][0].json.metadata.pagination.items_returned).toBe(0);
    });

    it('should handle returnAll with filters', async () => {
      mockThis.getNodeParameter = jest.fn().mockImplementation((param: string) => {
        if (param === 'returnAll') return true;
        if (param === 'subdomain') return 'club-123';
        if (param === 'filters') return {
          email: 'test@example.com'
        };
        if (param === 'limit') return 50;
        if (param === 'maxResults') return 100;
        return undefined;
      });

      const mockResponse = {
        items: [{ id: 'student_1', name: 'Student 1' }],
        page_info: { next_page_token: null }
      };

      mockHotmartApiRequestTyped.mockResolvedValueOnce(mockResponse);

      const result = await execute.call(mockThis, testItems);

      expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
        mockThis,
        'GET',
        '/club/api/v1/users',
        {},
        {
          subdomain: 'club-123',
          max_results: 500,  // Com returnAll=true, usa 500
          email: 'test@example.com'
        }
      );
      // metadata + 1 item
      expect(result[0]).toHaveLength(2); // 1 item + 1 metadata
      expect(result[0][0].json).toHaveProperty('metadata');
    });

    it('should handle empty items array', async () => {
      const emptyItems: INodeExecutionData[] = [];
      
      mockThis.getNodeParameter = jest.fn((param: string, index: number, defaultValue?: any) => {
        if (param === 'returnAll') return false;
        if (param === 'subdomain') return 'test-subdomain';
        if (param === 'filters') return {};
        if (param === 'limit') return 10;
        if (param === 'maxResults') return 100;
        return defaultValue;
      });

      const mockResponse = { 
        items: [
          { id: 'student_1', name: 'Student 1', email: 'student1@example.com' },
          { id: 'student_2', name: 'Student 2', email: 'student2@example.com' }
        ]
      };
      mockHotmartApiRequestTyped.mockResolvedValueOnce(mockResponse);

      const result = await execute.call(mockThis, emptyItems);

      // metadata + 2 items
      expect(result[0]).toHaveLength(3); // 2 items + 1 metadata;
      expect(result[0][0].json).toHaveProperty('metadata');
      expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
        mockThis,
        'GET',
        '/club/api/v1/users',
        {},
        expect.objectContaining({ 
          subdomain: 'test-subdomain',
          max_results: 10  // Com limit=10, busca apenas 10 items
        })
      );
    });

    it('should handle response without items field', async () => {
      mockThis.getNodeParameter = jest.fn((param: string, index: number, defaultValue?: any) => {
        if (param === 'returnAll') return false;
        if (param === 'subdomain') return 'test-subdomain';
        if (param === 'filters') return {};
        if (param === 'limit') return 10;
        if (param === 'maxResults') return 100;
        return defaultValue;
      });

      const mockResponse = { 
        // sem campo items
        page_info: {
          total_results: 0
        }
      };
      mockHotmartApiRequestTyped.mockResolvedValueOnce(mockResponse);

      const result = await execute.call(mockThis, [{ json: {} }]);

      // Apenas metadata quando não há items
      expect(result[0]).toHaveLength(1); // Apenas metadata
      expect(result[0][0].json).toHaveProperty('metadata');
    });

    it('deve lançar erro quando subdomain está vazio', async () => {
      mockThis.getNodeParameter = jest.fn((param: string, index: number, defaultValue?: any) => {
        if (param === 'subdomain') return '   '; // String com apenas espaços
        if (param === 'returnAll') return false;
        if (param === 'filters') return {};
        if (param === 'limit') return 10;
        return defaultValue;
      });

      // Linha 114: throw new Error quando subdomain está vazio
      await expect(execute.call(mockThis, testItems)).rejects.toThrow(
        'Subdomínio é obrigatório para operações de Club. Informe o subdomínio da sua área de membros.'
      );
    });
  });
});