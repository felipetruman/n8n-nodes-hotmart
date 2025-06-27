import { execute } from '../../../../n8n-hotmart/nodes/Hotmart/v1/actions/sales/getDetalhamentoPrecos.operation';
import { createMockExecuteFunctions } from '../../../helpers/testHelpers';
import * as request from '../../../../n8n-hotmart/nodes/Hotmart/v1/transport/request';
import { IExecuteFunctions } from 'n8n-workflow';

jest.mock('../../../../n8n-hotmart/nodes/Hotmart/v1/transport/request');

describe('Sales - getDetalhamentoPrecos', () => {
  let mockThis: IExecuteFunctions;
  let mockHotmartApiRequest: jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
    mockThis = createMockExecuteFunctions();
    mockThis.getNode = jest.fn().mockReturnValue({ name: 'Hotmart' });
    mockThis.continueOnFail = jest.fn().mockReturnValue(false);

    mockHotmartApiRequest = request.hotmartApiRequest as jest.Mock;
  });

  it('deve buscar detalhamento de preços com sucesso', async () => {
    (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string, index: number, defaultValue?: any) => {
      if (param === 'filters') return {};
      if (param === 'limit') return 50;
      if (param === 'maxResults') return 100;
      return defaultValue;
    });

    const mockResponse = {
      items: [
        {
          product_id: 'prod_123',
          product_name: 'Curso Digital',
          original_price: 197.00,
          current_price: 147.00,
          discount_percentage: 25.38,
          payment_methods: ['CREDIT_CARD', 'PIX', 'BILLET'],
          currency: 'BRL'
        }
      ],
      page_info: {
        total_results: 1,
        limit: 50,
        offset: 0,
        has_next_page: false
      }
    };

    mockHotmartApiRequest.mockResolvedValue(mockResponse);

    const result = await execute.call(mockThis, [{ json: {} }]);

    expect(result[0]).toHaveLength(2); // 1 item + 1 metadata
    
    // Primeiro item é metadata
    expect(result[0][0].json).toMatchObject({
      metadata: {
        type: 'api_info',
        pagination: {
          total_results: 1,
          results_per_page: 100,
          items_returned: 1,
          has_more: false,
          total_pages: 1,
          status: 'DADOS_COMPLETOS'
        }
      }
    });
    
    // Segundo item é o dado real
    expect(result[0][1].json).toMatchObject({
      product_id: 'prod_123',
      original_price: 197.00,
      current_price: 147.00,
    });
  });

  it('deve aplicar filtros de produto', async () => {
    (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string, index: number, defaultValue?: any) => {
      // product agora usa padrão 3 níveis
      if (param === 'productFilterMode') return 'manual';
      if (param === 'productIdManual') return 'prod_123';
      if (param === 'filters') return {};
      if (param === 'limit') return 50;
      if (param === 'maxResults') return 100;
      return defaultValue;
    });

    mockHotmartApiRequest.mockResolvedValue({ 
      items: [],
      page_info: {
        total_results: 0,
        limit: 50,
        offset: 0,
        has_next_page: false
      }
    });

    await execute.call(mockThis, [{ json: {} }]);

    expect(mockHotmartApiRequest).toHaveBeenCalledWith(
      'GET',
      '/payments/api/v1/sales/price/details',
      {},
      expect.objectContaining({
        product_id: 'prod_123',
        max_results: 50
      })
    );
  });

  it('deve tratar erro de API', async () => {
    (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string, index: number, defaultValue?: any) => {
      if (param === 'filters') return {};
      if (param === 'limit') return 50;
      if (param === 'maxResults') return 100;
      return defaultValue;
    });

    const mockError = new Error('API Error');
    mockHotmartApiRequest.mockRejectedValue(mockError);

    await expect(execute.call(mockThis, [{ json: {} }])).rejects.toThrow('API Error');
  });

  it('deve aplicar todos os tipos de filtros', async () => {
    (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string, index: number, defaultValue?: any) => {
      // Campos com padrão 3 níveis
      if (param === 'productFilterMode') return 'manual';
      if (param === 'productIdManual') return 'prod_123';
      if (param === 'transactionStatusMode') return 'list';
      if (param === 'transactionStatus') return 'APPROVED';
      if (param === 'paymentTypeMode') return 'list';
      if (param === 'paymentType') return 'CREDIT_CARD';
      if (param === 'quickPeriod') return '_divider_common'; // Desabilita período rápido
      
      // Filtros adicionais
      if (param === 'filters') return {
        startDate: '2024-01-01',
        endDate: '2024-01-31',
        transaction: 'trans_123'
      };
      if (param === 'limit') return 50;
      if (param === 'maxResults') return 100;
      return defaultValue;
    });

    mockHotmartApiRequest.mockResolvedValue({ 
      items: [],
      page_info: {
        total_results: 0,
        limit: 50,
        offset: 0,
        has_next_page: false
      }
    });

    await execute.call(mockThis, [{ json: {} }]);

    expect(mockHotmartApiRequest).toHaveBeenCalledWith(
      'GET',
      '/payments/api/v1/sales/price/details',
      {},
      expect.objectContaining({
        product_id: 'prod_123',
        transaction_status: 'APPROVED',
        payment_type: 'CREDIT_CARD',
        start_date: expect.any(Number),
        end_date: expect.any(Number),
        transaction: 'trans_123',
        max_results: 50
      })
    );
  });

  it('deve buscar todos os resultados quando returnAll é true', async () => {
    (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string, index: number, defaultValue?: any) => {
      if (param === 'returnAll') return true;
      if (param === 'quickPeriod') return '_divider_common'; // Desabilita período rápido
      if (param === 'filters') return {};
      if (param === 'maxResults') return 100;
      return defaultValue;
    });

    // Primeira página
    mockHotmartApiRequest.mockResolvedValueOnce({
      items: [
        { product_id: 'prod_1' },
        { product_id: 'prod_2' }
      ],
      page_info: {
        total_results: 3,
        limit: 500,
        offset: 0,
        has_next_page: true,
        next_page_token: 'next_token_123'
      }
    });

    // Segunda página
    mockHotmartApiRequest.mockResolvedValueOnce({
      items: [
        { product_id: 'prod_3' }
      ],
      page_info: {
        total_results: 3,
        limit: 500,
        offset: 2,
        has_next_page: false
      }
    });

    const result = await execute.call(mockThis, [{ json: {} }]);

    // Deve ter feito 2 chamadas (2 páginas)
    expect(mockHotmartApiRequest).toHaveBeenCalledTimes(2);
    
    // Primeira chamada
    expect(mockHotmartApiRequest).toHaveBeenNthCalledWith(1,
      'GET',
      '/payments/api/v1/sales/price/details',
      {},
      expect.objectContaining({
        max_results: 500
      })
    );
    
    // Segunda chamada com page_token
    expect(mockHotmartApiRequest).toHaveBeenNthCalledWith(2,
      'GET',
      '/payments/api/v1/sales/price/details',
      {},
      expect.objectContaining({
        max_results: 500,
        page_token: 'next_token_123'
      })
    );
    
    expect(result[0]).toHaveLength(4); // 3 items + 1 metadata
    
    // Primeiro item é metadata
    expect(result[0][0].json).toMatchObject({
      metadata: {
        type: 'api_info',
        pagination: {
          total_results: 3,
          items_returned: 3,
          has_more: false
        }
      }
    });
    
    // Próximos 3 items são os dados
    expect(result[0][1].json).toMatchObject({ product_id: 'prod_1' });
    expect(result[0][2].json).toMatchObject({ product_id: 'prod_2' });
    expect(result[0][3].json).toMatchObject({ product_id: 'prod_3' });
  });

  it('deve processar múltiplos items', async () => {
    (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string, index: number, defaultValue?: any) => {
      if (param === 'filters') return {};
      if (param === 'limit') return 10;
      if (param === 'maxResults') return 100;
      return defaultValue;
    });

    mockHotmartApiRequest.mockResolvedValue({ 
      items: [
        { product_id: 'prod_123' },
        { product_id: 'prod_456' }
      ],
      page_info: {
        total_results: 2,
        limit: 10,
        offset: 0,
        has_next_page: false
      }
    });

    const result = await execute.call(mockThis, [
      { json: { test: 1 } },
      { json: { test: 2 } }
    ]);

    expect(mockHotmartApiRequest).toHaveBeenCalledTimes(2);
    
    // Com múltiplos inputs, cada input gera seu próprio metadata + items
    // Input 1: 1 metadata + 2 items = 3
    // Input 2: 1 metadata + 2 items = 3  
    // Total: 6 items
    expect(result[0]).toHaveLength(6); // 2 metadata + 4 items
  });

  it('deve continuar em caso de erro quando continueOnFail é true', async () => {
    mockThis.continueOnFail = jest.fn().mockReturnValue(true);
    
    (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string, index: number, defaultValue?: any) => {
      if (param === 'filters') return {};
      if (param === 'limit') return 50;
      if (param === 'maxResults') return 100;
      return defaultValue;
    });

    mockHotmartApiRequest
      .mockRejectedValueOnce(new Error('API Error 1'))
      .mockResolvedValueOnce({ 
        items: [{ product_id: 'prod_123' }],
        page_info: {
          total_results: 1,
          limit: 50,
          offset: 0,
          has_next_page: false
        }
      });

    const result = await execute.call(mockThis, [
      { json: { test: 1 } },
      { json: { test: 2 } }
    ]);

    expect(result[0]).toHaveLength(3); // 1 erro + 1 metadata + 1 item
    expect(result[0][0].json).toEqual({ error: 'API Error 1' });
    expect(result[0][1].json).toMatchObject({
      metadata: {
        type: 'api_info',
        pagination: {
          total_results: 1,
          results_per_page: 100,
          items_returned: 1,
          has_more: false,
          total_pages: 1,
          status: 'DADOS_COMPLETOS'
        }
      }
    });
    expect(result[0][2].json).toEqual({ product_id: 'prod_123' });
  });

  it('deve usar limit personalizado quando returnAll é false', async () => {
    (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string, index: number, defaultValue?: any) => {
      if (param === 'returnAll') return false;
      if (param === 'limit') return 25;
      if (param === 'maxResults') return 100;
      if (param === 'filters') return {};
      return defaultValue;
    });

    mockHotmartApiRequest.mockResolvedValue({ 
      items: [],
      page_info: {
        total_results: 0,
        limit: 25,
        offset: 0,
        has_next_page: false
      }
    });

    await execute.call(mockThis, [{ json: {} }]);

    expect(mockHotmartApiRequest).toHaveBeenCalledWith(
      'GET',
      '/payments/api/v1/sales/price/details',
      {},
      expect.objectContaining({
        max_results: 25
      })
    );
  });

  it('deve tratar resposta sem items', async () => {
    (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string, index: number, defaultValue?: any) => {
      if (param === 'filters') return {};
      if (param === 'limit') return 50;
      if (param === 'maxResults') return 100;
      return defaultValue;
    });

    mockHotmartApiRequest.mockResolvedValue({});

    const result = await execute.call(mockThis, [{ json: {} }]);

    expect(result[0]).toHaveLength(1); // Apenas metadata
    expect(result[0][0].json).toMatchObject({
      metadata: {
        type: 'api_info',
        pagination: {
          total_results: 0,
          results_per_page: 100,
          items_returned: 0,
          has_more: false,
          total_pages: 0,
          status: 'TOTAL_ESTIMADO'
        }
      }
    });
  });

  it('should handle response without items field when returnAll=false', async () => {
    (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string, index: number, defaultValue?: any) => {
      if (param === 'returnAll') return false;
      if (param === 'filters') return {};
      if (param === 'limit') return 50;
      if (param === 'maxResults') return 100;
      return defaultValue;
    });

    const mockResponse = {
      // sem campo items
      page_info: { total_results: 0 }
    };

    mockHotmartApiRequest.mockResolvedValueOnce(mockResponse);

    const result = await execute.call(mockThis, [{ json: {} }]);

    expect(result[0]).toHaveLength(1); // Apenas metadata
    expect(result[0][0].json).toMatchObject({
      metadata: {
        type: 'api_info',
        pagination: {
          total_results: 0,
          results_per_page: 100,
          items_returned: 0,
          has_more: false,
          total_pages: 0,
          status: 'TOTAL_ESTIMADO'
        }
      }
    });
  });
});