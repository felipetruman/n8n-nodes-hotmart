import { execute } from '../../../../nodes/Hotmart/v1/actions/subscription/getAll.operation';
import { createMockExecuteFunctions } from '../../../helpers/testHelpers';
import * as requestTyped from '../../../../nodes/Hotmart/v1/transport/requestTyped';
import { IExecuteFunctions, INodeExecutionData } from 'n8n-workflow';

// Mock dos módulos
jest.mock('../../../../nodes/Hotmart/v1/transport/requestTyped');

describe('Subscription - GetAll - Quick Period Selector', () => {
  let mockThis: IExecuteFunctions;
  let mockHotmartApiRequest: jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
    mockThis = createMockExecuteFunctions();
    mockThis.getNode = jest.fn().mockReturnValue({ name: 'Hotmart' });
    mockThis.continueOnFail = jest.fn().mockReturnValue(false);
    
    // Mock logger
    mockThis.logger = {
      debug: jest.fn(),
      warn: jest.fn(),
      error: jest.fn(),
      info: jest.fn(),
    };
    
    // Mock hotmartApiRequest
    mockHotmartApiRequest = requestTyped.hotmartApiRequestTyped as jest.Mock;
  });

  describe('Quick Period functionality', () => {
    const testItems: INodeExecutionData[] = [{ json: {} }];

    it('should calculate dates for last 30 days', async () => {

      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string, index: number, defaultValue?: any) => {
          const params: Record<string, any> = {
            returnAll: false,
            limit: 10,
            productMode: 'all',
            statusMode: 'all',
            quickPeriod: 'last30Days',
            filters: {}
          };
          return params[param] ?? defaultValue;
        });

      const mockResponse = { items: [], page_info: {} };
      mockHotmartApiRequest.mockResolvedValueOnce(mockResponse);

      await execute.call(mockThis, testItems);

      // Verificar que a API foi chamada com as datas calculadas
      expect(mockHotmartApiRequest).toHaveBeenCalledWith(
        expect.anything(), // this context
        'GET',
        '/payments/api/v1/subscriptions',
        {},
        expect.objectContaining({
          accession_date: expect.any(Number),
          end_accession_date: expect.any(Number),
          max_results: 10
        })
      );

      // Verificar que as datas estão no intervalo correto (com margem de 1 minuto)
      const call = mockHotmartApiRequest.mock.calls[0];
      const queryParams = call[4]; // índice 4 porque o primeiro é 'this'
      
      const startTimestamp = queryParams.accession_date;
      const endTimestamp = queryParams.end_accession_date;
      
      // Verificar que são números (timestamps)
      expect(typeof startTimestamp).toBe('number');
      expect(typeof endTimestamp).toBe('number');
      
      // Verificar intervalo aproximado (30 dias em milliseconds)
      const diffInDays = (endTimestamp - startTimestamp) / (1000 * 60 * 60 * 24);
      expect(diffInDays).toBeGreaterThanOrEqual(29);
      expect(diffInDays).toBeLessThanOrEqual(31);
    });

    it('should calculate dates for current month', async () => {
      const now = new Date();

      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string, index: number, defaultValue?: any) => {
          const params: Record<string, any> = {
            returnAll: false,
            limit: 10,
            productMode: 'all',
            statusMode: 'all',
            quickPeriod: 'currentMonth'
,
            filters: {}
          };
          return params[param] ?? defaultValue;
        });

      const mockResponse = { items: [], page_info: {} };
      mockHotmartApiRequest.mockResolvedValueOnce(mockResponse);

      await execute.call(mockThis, testItems);

      const call = mockHotmartApiRequest.mock.calls[0];
      const queryParams = call[4]; // índice 4 porque o primeiro é 'this'
      
      // Verificar que o start date é o primeiro dia do mês
      const startDate = new Date(queryParams.accession_date);
      expect(startDate.getDate()).toBe(1);
      expect(startDate.getMonth()).toBe(now.getMonth());
      expect(startDate.getFullYear()).toBe(now.getFullYear());
    });

    it('should calculate dates for last month', async () => {
      const now = new Date();

      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string, index: number, defaultValue?: any) => {
          const params: Record<string, any> = {
            returnAll: false,
            limit: 10,
            productMode: 'all',
            statusMode: 'all',
            quickPeriod: 'lastMonth'
,
            filters: {}
          };
          return params[param] ?? defaultValue;
        });

      const mockResponse = { items: [], page_info: {} };
      mockHotmartApiRequest.mockResolvedValueOnce(mockResponse);

      await execute.call(mockThis, testItems);

      const call = mockHotmartApiRequest.mock.calls[0];
      const queryParams = call[4]; // índice 4 porque o primeiro é 'this'
      
      // Verificar que o período é o mês passado completo
      const startDate = new Date(queryParams.accession_date);
      const endDate = new Date(queryParams.end_accession_date);
      
      expect(startDate.getDate()).toBe(1);
      expect(startDate.getMonth()).toBe((now.getMonth() - 1 + 12) % 12);
      
      // Verificar que é o último dia do mês
      const nextMonth = new Date(endDate);
      nextMonth.setDate(nextMonth.getDate() + 1);
      expect(nextMonth.getDate()).toBe(1);
    });

    it('should calculate dates for all time', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string, index: number, defaultValue?: any) => {
          const params: Record<string, any> = {
            returnAll: false,
            limit: 10,
            productMode: 'all',
            statusMode: 'all',
            quickPeriod: 'allTime'
,
            filters: {}
          };
          return params[param] ?? defaultValue;
        });

      const mockResponse = { items: [], page_info: {} };
      mockHotmartApiRequest.mockResolvedValueOnce(mockResponse);

      await execute.call(mockThis, testItems);

      const call = mockHotmartApiRequest.mock.calls[0];
      const queryParams = call[4]; // índice 4 porque o primeiro é 'this'
      
      // Verificar que o start date é 1970 (Unix epoch)
      const startDate = new Date(queryParams.accession_date);
      expect(startDate.getUTCFullYear()).toBe(1970);
      expect(startDate.getUTCMonth()).toBe(0);
      expect(startDate.getUTCDate()).toBe(1);
    });

    it('should use manual dates from filters when no quickPeriod', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string, index: number, defaultValue?: any) => {
          const params: Record<string, any> = {
            returnAll: false,
            limit: 10,
            productMode: 'all',
            statusMode: 'all',
            quickPeriod: '', // Sem período rápido
            filters: {
              accessionDate: '2024-01-01',
              endAccessionDate: '2024-01-31'
            }
          };
          return params[param] ?? defaultValue;
        });

      const mockResponse = { items: [], page_info: {} };
      mockHotmartApiRequest.mockResolvedValueOnce(mockResponse);

      await execute.call(mockThis, testItems);

      const call = mockHotmartApiRequest.mock.calls[0];
      const queryParams = call[4]; // índice 4 porque o primeiro é 'this'
      
      // Verificar que usou as datas manuais convertidas
      expect(queryParams.accession_date).toBe(new Date('2024-01-01').getTime());
      expect(queryParams.end_accession_date).toBe(new Date('2024-01-31').getTime());
    });

    it('should log debug information about calculated dates', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string, index: number, defaultValue?: any) => {
          const params: Record<string, any> = {
            returnAll: false,
            limit: 10,
            productMode: 'all',
            statusMode: 'all',
            quickPeriod: 'last7Days'
,
            filters: {}
          };
          return params[param] ?? defaultValue;
        });

      const mockResponse = { items: [], page_info: {} };
      mockHotmartApiRequest.mockResolvedValueOnce(mockResponse);

      await execute.call(mockThis, testItems);

      // Verificar que o debug foi chamado com informações do período
      expect(mockThis.logger.debug).toHaveBeenCalledWith(
        'Período rápido calculado:',
        expect.objectContaining({
          quickPeriod: 'last7Days',
          startDate: expect.any(String),
          endDate: expect.any(String)
        })
      );
    });

    it('should automatically set returnAll to true when allTime is selected', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string, index: number, defaultValue?: any) => {
          const params: Record<string, any> = {
            returnAll: false, // User didn't check this
            limit: 10,
            productMode: 'all',
            statusMode: 'all',
            quickPeriod: 'allTime', // But selected all time
            filters: {}
          };
          return params[param] ?? defaultValue;
        });

      // Mock multiple pages to verify returnAll behavior
      mockHotmartApiRequest
        .mockResolvedValueOnce({ items: [{id: 1}], page_info: { next_page_token: 'page2' } })
        .mockResolvedValueOnce({ items: [{id: 2}], page_info: {} });

      await execute.call(mockThis, testItems);

      // Verificar que o logger foi chamado informando sobre o override
      expect(mockThis.logger.info).toHaveBeenCalledWith(
        'Período Total selecionado: ativando automaticamente "Retornar Todos os Resultados"'
      );

      // Verificar que foram feitas múltiplas chamadas (paginação)
      expect(mockHotmartApiRequest).toHaveBeenCalledTimes(2);
    });

    it('should respect returnAll=false when period is not allTime', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string, index: number, defaultValue?: any) => {
          const params: Record<string, any> = {
            returnAll: false,
            limit: 10,
            productMode: 'all',
            statusMode: 'all',
            quickPeriod: 'last30Days',
            filters: {}
          };
          return params[param] ?? defaultValue;
        });

      const mockResponse = { items: [{id: 1}, {id: 2}], page_info: { next_page_token: 'page2' } };
      mockHotmartApiRequest.mockResolvedValueOnce(mockResponse);

      await execute.call(mockThis, testItems);

      // Verificar que foi feita apenas uma chamada (sem paginação)
      expect(mockHotmartApiRequest).toHaveBeenCalledTimes(1);
      
      // Verificar que o logger de override NÃO foi chamado
      expect(mockThis.logger.info).not.toHaveBeenCalled();
    });
  });
});