import { IExecuteFunctions } from 'n8n-workflow';
import { execute } from '../../../nodes/Hotmart/v1/actions/subscription/getAll.operation';
import { hotmartApiRequestTyped } from '../../../nodes/Hotmart/v1/transport/requestTyped';

jest.mock('../../../nodes/Hotmart/v1/transport/requestTyped');

const mockHotmartApiRequestTyped = hotmartApiRequestTyped as jest.MockedFunction<typeof hotmartApiRequestTyped>;

describe('Subscription getAll - Limit and MaxResults', () => {
  let mockThis: IExecuteFunctions;

  beforeEach(() => {
    jest.clearAllMocks();
    
    mockThis = {
      getNodeParameter: jest.fn(),
      helpers: {
        constructExecutionMetaData: jest.fn((data) => data),
        returnJsonArray: jest.fn((data) => data.map((item: any) => ({ json: item }))),
      },
      logger: {
        debug: jest.fn(),
        info: jest.fn(),
        error: jest.fn(),
      },
      continueOnFail: jest.fn().mockReturnValue(false),
    } as unknown as IExecuteFunctions;
  });

  it('should respect limit when limit < maxResults', async () => {
    // Configurar: limit=3, maxResults=5
    (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string) => {
      if (param === 'returnAll') return false;
      if (param === 'limit') return 3;      // Limite total
      if (param === 'maxResults') return 5; // Por página
      if (param === 'filters') return {};
      return undefined;
    });

    // API retorna 5 itens (o valor de maxResults)
    const mockResponse = { 
      items: [
        { id: 1, status: 'ACTIVE' },
        { id: 2, status: 'ACTIVE' },
        { id: 3, status: 'ACTIVE' },
        { id: 4, status: 'ACTIVE' },
        { id: 5, status: 'ACTIVE' },
      ],
      page_info: { 
        total_results: 100,
        results_per_page: 5 
      }
    };
    mockHotmartApiRequestTyped.mockResolvedValueOnce(mockResponse);

    const result = await execute.call(mockThis, [{ json: {} }]);

    // Deve retornar apenas 3 itens + metadata (total de 4)
    expect(result[0]).toHaveLength(5); // 4 items + 1 metadata;
    
    // Verificar metadata
    const metadata = result[0][1].json; // Metadata no índice 0, dados começam no índice 1._metadata;
    expect(metadata.pagination.results_per_page).toBe(5); // maxResults
    expect(metadata.pagination.items_returned).toBe(3);  // limit
    expect(metadata.pagination.total_results).toBe(100);
    
    // Verificar que API foi chamada com o menor valor
    expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
      expect.anything(),
      'GET',
      '/payments/api/v1/subscriptions',
      {},
      expect.objectContaining({
        max_results: 3 // Math.min(3, 5) = 3
      })
    );
  });

  it('should respect maxResults when maxResults < limit', async () => {
    // Configurar: limit=10, maxResults=5
    (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string) => {
      if (param === 'returnAll') return false;
      if (param === 'limit') return 10;     // Limite total
      if (param === 'maxResults') return 5; // Por página
      if (param === 'filters') return {};
      return undefined;
    });

    // API retorna 5 itens
    const mockResponse = { 
      items: Array(5).fill(null).map((_, i) => ({ id: i + 1 })),
      page_info: { 
        total_results: 100,
        results_per_page: 5 
      }
    };
    mockHotmartApiRequestTyped.mockResolvedValueOnce(mockResponse);

    const result = await execute.call(mockThis, [{ json: {} }]);

    // Deve retornar 5 itens + metadata (total de 6)
    expect(result[0]).toHaveLength(7); // 6 items + 1 metadata;
    
    // Verificar metadata
    const metadata = result[0][1].json; // Metadata no índice 0, dados começam no índice 1._metadata;
    expect(metadata.pagination.results_per_page).toBe(5); // maxResults
    expect(metadata.pagination.items_returned).toBe(5);  // 5 retornados
    expect(metadata.pagination.total_results).toBe(100);
    
    // API foi chamada com max_results=5
    expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
      expect.anything(),
      'GET',
      '/payments/api/v1/subscriptions',
      {},
      expect.objectContaining({
        max_results: 5 // Math.min(10, 5) = 5
      })
    );
  });

  it('should handle edge case where limit=1 for AI token optimization', async () => {
    // Caso comum com AI: limit=1 para ver apenas metadados
    (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string) => {
      if (param === 'returnAll') return false;
      if (param === 'limit') return 1;       // Apenas 1 item
      if (param === 'maxResults') return 100; // Configuração padrão
      if (param === 'filters') return {};
      return undefined;
    });

    const mockResponse = { 
      items: Array(100).fill(null).map((_, i) => ({ 
        id: i + 1,
        subscriber_code: `SUB${i + 1}`,
        status: 'ACTIVE'
      })),
      page_info: { 
        total_results: 1283,
        results_per_page: 100 
      }
    };
    mockHotmartApiRequestTyped.mockResolvedValueOnce(mockResponse);

    const result = await execute.call(mockThis, [{ json: {} }]);

    // Deve retornar apenas 1 item + metadata
    expect(result[0]).toHaveLength(3); // 2 items + 1 metadata;
    
    // Verificar metadata
    const metadata = result[0][1].json; // Metadata no índice 0, dados começam no índice 1._metadata;
    expect(metadata.pagination.results_per_page).toBe(100);
    expect(metadata.pagination.items_returned).toBe(1);
    expect(metadata.pagination.total_results).toBe(1283);
    expect(metadata.pagination.warning).toContain('Mostrando apenas 1 de 1283');
    
    // Verificar que retornou apenas o primeiro item
    expect(result[0][2].json.id).toBe(1);
  });
});