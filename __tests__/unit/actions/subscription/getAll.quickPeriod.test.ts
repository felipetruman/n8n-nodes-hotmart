import { execute } from '../../../../n8n-hotmart/nodes/Hotmart/v1/actions/subscription/getAll.operation';
import { createMockExecuteFunctions } from '../../../helpers/testHelpers';
import * as request from '../../../../n8n-hotmart/nodes/Hotmart/v1/transport/requestTyped';
import { IExecuteFunctions, INodeExecutionData } from 'n8n-workflow';

// Mock dos módulos
jest.mock('../../../../n8n-hotmart/nodes/Hotmart/v1/transport/requestTyped');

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
    
    // Mock hotmartApiRequestTyped
    mockHotmartApiRequest = request.hotmartApiRequestTyped as jest.Mock;
  });

  describe('Quick Period functionality', () => {
    const testItems: INodeExecutionData[] = [{ json: {} }];

    it('should NOT send date parameters for last 30 days (API default behavior)', async () => {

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

      // Verificar que a API foi chamada SEM parâmetros de data (comportamento padrão para last30Days)
      expect(mockHotmartApiRequest).toHaveBeenCalledWith(
        expect.anything(), // this context
        'GET',
        '/payments/api/v1/subscriptions',
        {},
        expect.objectContaining({
          max_results: 10
        })
      );

      // Verificar que NÃO foram enviados parâmetros de data
      const call = mockHotmartApiRequest.mock.calls[0];
      const queryParams = call[4]; // índice 4 porque o primeiro é 'this'
      
      expect(queryParams.accession_date).toBeUndefined();
      expect(queryParams.end_accession_date).toBeUndefined();
    });

    it('should calculate dates for last 7 days', async () => {

      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string, index: number, defaultValue?: any) => {
          const params: Record<string, any> = {
            returnAll: false,
            limit: 10,
            productMode: 'all',
            statusMode: 'all',
            quickPeriod: 'last7Days',
            filters: {}
          };
          return params[param] ?? defaultValue;
        });

      const mockResponse = { items: [], page_info: {} };
      mockHotmartApiRequest.mockResolvedValueOnce(mockResponse);

      await execute.call(mockThis, testItems);

      const call = mockHotmartApiRequest.mock.calls[0];
      const queryParams = call[4]; // índice 4 porque o primeiro é 'this'
      
      // Verificar que foram enviados timestamps
      expect(typeof queryParams.accession_date).toBe('number');
      expect(typeof queryParams.end_accession_date).toBe('number');
      
      // Verificar intervalo aproximado (7 dias em milliseconds)
      const diffInDays = (queryParams.end_accession_date - queryParams.accession_date) / (1000 * 60 * 60 * 24);
      expect(diffInDays).toBeGreaterThanOrEqual(6.5);
      expect(diffInDays).toBeLessThanOrEqual(7.5);
    });

    it('should calculate dates for last month', async () => {

      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string, index: number, defaultValue?: any) => {
          const params: Record<string, any> = {
            returnAll: false,
            limit: 10,
            productMode: 'all',
            statusMode: 'all',
            quickPeriod: 'lastMonth',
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
      const now = new Date();
      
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
            quickPeriod: 'allTime',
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
            quickPeriod: 'thisWeek',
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
          quickPeriod: 'thisWeek',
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
            maxResults: 100,
            productMode: 'all',
            statusMode: 'all',
            quickPeriod: 'last30Days',
            filters: {}
          };
          return params[param] ?? defaultValue;
        });

      const mockResponse = { items: [{id: 1}, {id: 2}], page_info: { total_results: 2 } };
      mockHotmartApiRequest.mockResolvedValueOnce(mockResponse);

      await execute.call(mockThis, testItems);

      // Verificar que foi feita apenas uma chamada (sem paginação)
      expect(mockHotmartApiRequest).toHaveBeenCalledTimes(1);
      
      // Verificar que o logger de override NÃO foi chamado
      expect(mockThis.logger.info).not.toHaveBeenCalled();
    });
  });
});