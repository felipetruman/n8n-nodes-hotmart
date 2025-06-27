import { execute } from '../../../../n8n-hotmart/nodes/Hotmart/v1/actions/sales/getParticipantesVendas.operation';
import { createMockExecuteFunctions } from '../../../helpers/testHelpers';
import * as request from '../../../../n8n-hotmart/nodes/Hotmart/v1/transport/request';
import { IExecuteFunctions } from 'n8n-workflow';

jest.mock('../../../../n8n-hotmart/nodes/Hotmart/v1/transport/request');

describe('Sales - getParticipantesVendas', () => {
  let mockThis: IExecuteFunctions;
  let mockHotmartApiRequest: jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
    mockThis = createMockExecuteFunctions();
    mockThis.getNode = jest.fn().mockReturnValue({ name: 'Hotmart' });
    mockThis.continueOnFail = jest.fn().mockReturnValue(false);

    mockHotmartApiRequest = request.hotmartApiRequest as jest.Mock;
  });

  it('deve buscar participantes de vendas com sucesso', async () => {
    (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string, index: number, defaultValue?: any) => {
      if (param === 'filters') return {};
      return defaultValue;
    });

    const mockResponse = {
      items: [
        {
          participant_id: 'part_123',
          name: 'João Silva',
          email: 'joao@email.com',
          role: 'BUYER',
          transaction_id: 'HP123456789',
          participation_date: '2024-01-15',
          commission_earned: 25.50
        }
      ]
    };

    mockHotmartApiRequest.mockResolvedValue(mockResponse);

    const result = await execute.call(mockThis, [{ json: {} }]);

    expect(result[0]).toHaveLength(2); // 1 metadata + 1 item
    expect(result[0][0].json).toHaveProperty('metadata');
    expect(result[0][1].json).toMatchObject({
      participant_id: 'part_123',
      name: 'João Silva',
      role: 'BUYER'
    });
  });

  it('deve aplicar filtros de transação', async () => {
    (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string, index: number, defaultValue?: any) => {
      if (param === 'filters') return { transaction: 'HP123456789' };
      return defaultValue;
    });

    mockHotmartApiRequest.mockResolvedValue({ items: [] });

    await execute.call(mockThis, [{ json: {} }]);

    expect(mockHotmartApiRequest).toHaveBeenCalledWith(
      'GET',
      '/payments/api/v1/sales/users',
      {},
      expect.objectContaining({
        transaction: 'HP123456789',
        max_results: 50
      })
    );
  });

  it('deve aplicar filtros de data', async () => {
    (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string, index: number, defaultValue?: any) => {
      if (param === 'quickPeriod') return '_divider_common'; // Desabilita período rápido
      if (param === 'filters') return {
        startDate: '2024-01-01',
        endDate: '2024-01-31'
      };
      return defaultValue;
    });

    mockHotmartApiRequest.mockResolvedValue({ items: [] });

    await execute.call(mockThis, [{ json: {} }]);

    expect(mockHotmartApiRequest).toHaveBeenCalledWith(
      'GET',
      '/payments/api/v1/sales/users',
      {},
      expect.objectContaining({
        start_date: 1704067200000,
        end_date: 1706659200000,
        max_results: 50
      })
    );
  });

  it('deve filtrar por role', async () => {
    (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string, index: number, defaultValue?: any) => {
      if (param === 'commissionAsMode') return 'list';
      if (param === 'commissionAs') return 'AFFILIATE';
      if (param === 'filters') return {};
      return defaultValue;
    });

    mockHotmartApiRequest.mockResolvedValue({ items: [] });

    await execute.call(mockThis, [{ json: {} }]);

    expect(mockHotmartApiRequest).toHaveBeenCalledWith(
      'GET',
      '/payments/api/v1/sales/users',
      {},
      expect.objectContaining({
        commission_as: 'AFFILIATE',
        max_results: 50
      })
    );
  });

  it('deve tratar erro de API', async () => {
    (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string, index: number, defaultValue?: any) => {
      if (param === 'filters') return {};
      return defaultValue;
    });

    const mockError = new Error('API Error');
    mockHotmartApiRequest.mockRejectedValue(mockError);

    await expect(execute.call(mockThis, [{ json: {} }])).rejects.toThrow('API Error');
  });

  it('deve aplicar todos os filtros disponíveis', async () => {
    (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string, index: number, defaultValue?: any) => {
      // Campos com padrão 3 níveis
      if (param === 'productFilterMode') return 'manual';
      if (param === 'productIdManual') return 'prod_123';
      if (param === 'transactionStatusMode') return 'list';
      if (param === 'transactionStatus') return 'APPROVED';
      if (param === 'commissionAsMode') return 'list';
      if (param === 'commissionAs') return 'AFFILIATE';
      if (param === 'quickPeriod') return '_divider_common'; // Desabilita período rápido
      
      // Filtros adicionais
      if (param === 'filters') return {
        startDate: '2024-01-01',
        endDate: '2024-01-31',
        transaction: 'trans_123',
        buyerName: 'John Doe',
        affiliateName: 'Jane Smith',
        buyerEmail: 'john@example.com',
        salesSource: 'PRODUCER'
      };
      return defaultValue;
    });

    mockHotmartApiRequest.mockResolvedValue({ items: [] });

    await execute.call(mockThis, [{ json: {} }]);

    expect(mockHotmartApiRequest).toHaveBeenCalledWith(
      'GET',
      '/payments/api/v1/sales/users',
      {},
      expect.objectContaining({
        product_id: 'prod_123',
        transaction_status: 'APPROVED',
        start_date: expect.any(Number),
        end_date: expect.any(Number),
        transaction: 'trans_123',
        buyer_name: 'John Doe',
        affiliate_name: 'Jane Smith',
        commission_as: 'AFFILIATE',
        buyer_email: 'john@example.com',
        sales_source: 'PRODUCER'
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

    // Mock da resposta paginada
    mockHotmartApiRequest.mockResolvedValue({
      items: [
        { participant_id: 'part_1' },
        { participant_id: 'part_2' },
        { participant_id: 'part_3' }
      ],
      page_info: {
        total_results: 3,
        results_per_page: 500,
        next_page_token: null
      }
    });

    const result = await execute.call(mockThis, [{ json: {} }]);
    
    expect(result[0]).toHaveLength(4); // 1 metadata + 3 items
  });

  it('deve processar múltiplos items', async () => {
    (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string, index: number, defaultValue?: any) => {
      if (param === 'filters') return {};
      if (param === 'limit') return 10;
      return defaultValue;
    });

    mockHotmartApiRequest.mockResolvedValue({ 
      items: [{ participant_id: 'part_123' }] 
    });

    const result = await execute.call(mockThis, [
      { json: { test: 1 } },
      { json: { test: 2 } }
    ]);

    expect(mockHotmartApiRequest).toHaveBeenCalledTimes(2);
    expect(result[0]).toHaveLength(4); // 2 metadata + 2 items (um para cada item de entrada)
  });

  it('deve continuar em caso de erro quando continueOnFail é true', async () => {
    mockThis.continueOnFail = jest.fn().mockReturnValue(true);
    
    (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string, index: number, defaultValue?: any) => {
      if (param === 'filters') return {};
      return defaultValue;
    });

    mockHotmartApiRequest
      .mockRejectedValueOnce(new Error('API Error 1'))
      .mockResolvedValueOnce({ items: [{ participant_id: 'part_123' }] });

    const result = await execute.call(mockThis, [
      { json: { test: 1 } },
      { json: { test: 2 } }
    ]);

    expect(result[0]).toHaveLength(3); // 1 erro + 1 metadata + 1 item
    expect(result[0][0].json).toEqual({ error: 'API Error 1' });
    expect(result[0][1].json).toHaveProperty('metadata');
    expect(result[0][2].json).toEqual({ participant_id: 'part_123' });
  });

  it('deve usar limit personalizado quando returnAll é false', async () => {
    (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string, index: number, defaultValue?: any) => {
      if (param === 'returnAll') return false;
      if (param === 'limit') return 25;
      if (param === 'filters') return {};
      return defaultValue;
    });

    mockHotmartApiRequest.mockResolvedValue({ items: [] });

    await execute.call(mockThis, [{ json: {} }]);

    expect(mockHotmartApiRequest).toHaveBeenCalledWith(
      'GET',
      '/payments/api/v1/sales/users',
      {},
      expect.objectContaining({
        max_results: 25
      })
    );
  });

  it('deve tratar resposta sem items', async () => {
    (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string, index: number, defaultValue?: any) => {
      if (param === 'filters') return {};
      return defaultValue;
    });

    mockHotmartApiRequest.mockResolvedValue({});

    const result = await execute.call(mockThis, [{ json: {} }]);

    expect(result[0]).toHaveLength(1); // Apenas metadata
    expect(result[0][0].json).toHaveProperty('metadata');
  });

  it('deve processar quando não há items de entrada', async () => {
    (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string, index: number, defaultValue?: any) => {
      if (param === 'filters') return {};
      return defaultValue;
    });

    mockHotmartApiRequest.mockResolvedValue({ items: [{ participant_id: 'part_123' }] });

    const result = await execute.call(mockThis, []);

    expect(result[0]).toHaveLength(2); // 1 metadata + 1 item
    expect(result[0][0].json).toHaveProperty('metadata');
    expect(result[0][1].json).toEqual({ participant_id: 'part_123' });
  });

  it('deve aplicar período rápido last30Days sem enviar datas', async () => {
    (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string, index: number, defaultValue?: any) => {
      if (param === 'quickPeriod') return 'last30Days';
      if (param === 'filters') return {};
      return defaultValue;
    });

    mockHotmartApiRequest.mockResolvedValue({ items: [] });

    await execute.call(mockThis, [{ json: {} }]);

    // Com last30Days, não deve enviar start_date e end_date
    expect(mockHotmartApiRequest).toHaveBeenCalledWith(
      'GET',
      '/payments/api/v1/sales/users',
      {},
      {
        max_results: 50
      }
    );
  });

  it('deve aplicar período rápido específico', async () => {
    (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string, index: number, defaultValue?: any) => {
      if (param === 'quickPeriod') return 'last7Days';
      if (param === 'filters') return {};
      return defaultValue;
    });

    // Mock para calculatePeriodDates
    const mockCalculatePeriodDates = jest.fn().mockReturnValue({
      startDate: new Date('2024-01-25'),
      endDate: new Date('2024-01-31')
    });
    jest.spyOn(require('../../../../n8n-hotmart/nodes/Hotmart/v1/helpers/dateUtils'), 'calculatePeriodDates').mockImplementation(mockCalculatePeriodDates);

    mockHotmartApiRequest.mockResolvedValue({ items: [] });

    await execute.call(mockThis, [{ json: {} }]);

    expect(mockCalculatePeriodDates).toHaveBeenCalledWith('last7Days');
    expect(mockHotmartApiRequest).toHaveBeenCalledWith(
      'GET',
      '/payments/api/v1/sales/users',
      {},
      expect.objectContaining({
        start_date: expect.any(Number),
        end_date: expect.any(Number),
        max_results: 50
      })
    );
  });
});