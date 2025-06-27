import { execute } from '../../../../n8n-hotmart/nodes/Hotmart/v1/actions/sales/getHistoricoVendas.operation';
import { createMockExecuteFunctions } from '../../../helpers/testHelpers';
import * as requestTyped from '../../../../n8n-hotmart/nodes/Hotmart/v1/transport/requestTyped';
import { IExecuteFunctions } from 'n8n-workflow';

jest.mock('../../../../n8n-hotmart/nodes/Hotmart/v1/transport/requestTyped');

describe('Sales getHistoricoVendas - Branch Coverage', () => {
  let mockThis: IExecuteFunctions;
  let mockHotmartApiRequestTyped: jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
    mockThis = createMockExecuteFunctions();
    mockThis.getNode = jest.fn().mockReturnValue({ name: 'Hotmart' });
    mockThis.continueOnFail = jest.fn().mockReturnValue(false);
    
    mockThis.logger = {
      debug: jest.fn(),
      error: jest.fn(),
      info: jest.fn(),
      warn: jest.fn(),
    };
    
    mockHotmartApiRequestTyped = requestTyped.hotmartApiRequestTyped as jest.Mock;
    mockThis.getInputData = jest.fn().mockReturnValue([{ json: {} }]);
  });

  describe('Quick Period Special Cases', () => {
    it('should handle salesLastMonth quick period', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            returnAll: false,
            quickPeriod: 'salesLastMonth',
            transactionStatusMode: 'all',
            paymentTypeMode: 'all',
            commissionAsMode: 'all',
            productFilterMode: 'all',
            filters: {},
            limit: 10,
            maxResults: 10
          };
          return params[param] !== undefined ? params[param] : '';
        });

      const mockResponse = {
        items: [],
        page_info: { total_results: 0 }
      };

      mockHotmartApiRequestTyped.mockResolvedValueOnce(mockResponse);

      await execute.call(mockThis, mockThis.getInputData());

      // Deve adicionar transaction_status = APPROVED automaticamente
      expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
        expect.anything(),
        'GET',
        '/payments/api/v1/sales/history',
        {},
        expect.objectContaining({
          transaction_status: 'APPROVED',
          start_date: expect.any(Number),
          end_date: expect.any(Number)
        })
      );
    });

    it('should handle salesThisYear quick period', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            returnAll: false,
            quickPeriod: 'salesThisYear',
            transactionStatusMode: 'all',
            paymentTypeMode: 'all',
            commissionAsMode: 'all',
            productFilterMode: 'all',
            filters: {},
            limit: 10,
            maxResults: 10
          };
          return params[param] !== undefined ? params[param] : '';
        });

      const mockResponse = {
        items: [],
        page_info: { total_results: 0 }
      };

      mockHotmartApiRequestTyped.mockResolvedValueOnce(mockResponse);

      await execute.call(mockThis, mockThis.getInputData());

      // Deve adicionar transaction_status = APPROVED automaticamente
      expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
        expect.anything(),
        'GET',
        '/payments/api/v1/sales/history',
        {},
        expect.objectContaining({
          transaction_status: 'APPROVED',
          start_date: expect.any(Number),
          end_date: expect.any(Number)
        })
      );
    });

    it('should handle affiliateSalesWeek quick period', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            returnAll: false,
            quickPeriod: 'affiliateSalesWeek',
            transactionStatusMode: 'all',
            paymentTypeMode: 'all',
            commissionAsMode: 'all',
            productFilterMode: 'all',
            filters: {},
            limit: 10,
            maxResults: 10
          };
          return params[param] !== undefined ? params[param] : '';
        });

      const mockResponse = {
        items: [],
        page_info: { total_results: 0 }
      };

      mockHotmartApiRequestTyped.mockResolvedValueOnce(mockResponse);

      await execute.call(mockThis, mockThis.getInputData());

      // Deve adicionar commission_as = AFFILIATE automaticamente
      expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
        expect.anything(),
        'GET',
        '/payments/api/v1/sales/history',
        {},
        expect.objectContaining({
          commission_as: 'AFFILIATE',
          start_date: expect.any(Number),
          end_date: expect.any(Number)
        })
      );
    });

    it('should handle refundsLast30Days quick period', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            returnAll: false,
            quickPeriod: 'refundsLast30Days',
            transactionStatusMode: 'all',
            paymentTypeMode: 'all',
            commissionAsMode: 'all',
            productFilterMode: 'all',
            filters: {},
            limit: 10,
            maxResults: 10
          };
          return params[param] !== undefined ? params[param] : '';
        });

      const mockResponse = {
        items: [],
        page_info: { total_results: 0 }
      };

      mockHotmartApiRequestTyped.mockResolvedValueOnce(mockResponse);

      await execute.call(mockThis, mockThis.getInputData());

      // Deve adicionar transaction_status = REFUNDED automaticamente
      expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
        expect.anything(),
        'GET',
        '/payments/api/v1/sales/history',
        {},
        expect.objectContaining({
          transaction_status: 'REFUNDED',
          start_date: expect.any(Number),
          end_date: expect.any(Number)
        })
      );
    });

    it('should handle last30Days quick period with default behavior', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            returnAll: false,
            quickPeriod: 'last30Days',
            transactionStatusMode: 'all',
            paymentTypeMode: 'all',
            commissionAsMode: 'all',
            productFilterMode: 'all',
            filters: {},
            limit: 10,
            maxResults: 10
          };
          return params[param] !== undefined ? params[param] : '';
        });

      const mockResponse = {
        items: [],
        page_info: { total_results: 0 }
      };

      mockHotmartApiRequestTyped.mockResolvedValueOnce(mockResponse);

      await execute.call(mockThis, mockThis.getInputData());

      // NÃO deve adicionar parâmetros de data para last30Days
      expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
        expect.anything(),
        'GET',
        '/payments/api/v1/sales/history',
        {},
        expect.not.objectContaining({
          start_date: expect.any(Number),
          end_date: expect.any(Number)
        })
      );

      // Deve verificar log de debug
      expect(mockThis.logger.debug).toHaveBeenCalledWith(
        'Usando comportamento padrão da API para últimos 30 dias'
      );
    });

    it('should handle divider quick period', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            returnAll: false,
            quickPeriod: '_divider_custom',
            transactionStatusMode: 'all',
            paymentTypeMode: 'all',
            commissionAsMode: 'all',
            productFilterMode: 'all',
            filters: {},
            limit: 10,
            maxResults: 10
          };
          return params[param] !== undefined ? params[param] : '';
        });

      const mockResponse = {
        items: [],
        page_info: { total_results: 0 }
      };

      mockHotmartApiRequestTyped.mockResolvedValueOnce(mockResponse);

      await execute.call(mockThis, mockThis.getInputData());

      // Não deve processar períodos que começam com _divider_
      expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
        expect.anything(),
        'GET',
        '/payments/api/v1/sales/history',
        {},
        expect.objectContaining({
          max_results: 10
        })
      );
    });
  });

  describe('Empty arrays handling', () => {
    it('should handle empty transaction status array', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            returnAll: false,
            quickPeriod: '',
            transactionStatusMode: 'list',
            transaction_status: [], // Array vazio
            paymentTypeMode: 'all',
            commissionAsMode: 'all',
            productFilterMode: 'all',
            filters: {},
            limit: 10,
            maxResults: 10
          };
          return params[param] !== undefined ? params[param] : '';
        });

      const mockResponse = {
        items: [],
        page_info: { total_results: 0 }
      };

      mockHotmartApiRequestTyped.mockResolvedValueOnce(mockResponse);

      await execute.call(mockThis, mockThis.getInputData());

      // Não deve adicionar transaction_status quando array está vazio
      expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
        expect.anything(),
        'GET',
        '/payments/api/v1/sales/history',
        {},
        expect.not.objectContaining({
          transaction_status: expect.anything()
        })
      );
    });
  });

  describe('Custom Response handling', () => {
    it('should add custom response to query', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            returnAll: false,
            quickPeriod: '',
            transactionStatusMode: 'all',
            paymentTypeMode: 'all',
            commissionAsMode: 'all',
            productFilterMode: 'all',
            filters: {
              customResponse: 'transaction,product,buyer_email'
            },
            limit: 10,
            maxResults: 10
          };
          return params[param] !== undefined ? params[param] : '';
        });

      const mockResponse = {
        items: [],
        page_info: { total_results: 0 }
      };

      mockHotmartApiRequestTyped.mockResolvedValueOnce(mockResponse);

      await execute.call(mockThis, mockThis.getInputData());

      // Deve adicionar select parameter
      expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
        expect.anything(),
        'GET',
        '/payments/api/v1/sales/history',
        {},
        expect.objectContaining({
          select: 'transaction,product,buyer_email'
        })
      );
    });
  });

  describe('Date handling edge cases', () => {
    it('should handle quickPeriod with invalid date range', async () => {
      // Mock calculatePeriodDates para retornar undefined
      jest.doMock('../../../../n8n-hotmart/nodes/Hotmart/v1/helpers/dateUtils', () => ({
        calculatePeriodDates: jest.fn().mockReturnValue(undefined),
        convertToTimestamp: jest.fn().mockImplementation((date) => new Date(date).getTime())
      }));

      const { execute: executeWithMock } = await import('../../../../n8n-hotmart/nodes/Hotmart/v1/actions/sales/getHistoricoVendas.operation');

      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            returnAll: false,
            quickPeriod: 'invalidPeriod',
            transactionStatusMode: 'all',
            paymentTypeMode: 'all',
            commissionAsMode: 'all',
            productFilterMode: 'all',
            filters: {},
            limit: 10,
            maxResults: 10
          };
          return params[param] !== undefined ? params[param] : '';
        });

      const mockResponse = {
        items: [],
        page_info: { total_results: 0 }
      };

      mockHotmartApiRequestTyped.mockResolvedValueOnce(mockResponse);

      await executeWithMock.call(mockThis, mockThis.getInputData());

      // Não deve adicionar datas quando calculatePeriodDates retorna undefined
      expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
        expect.anything(),
        'GET',
        '/payments/api/v1/sales/history',
        {},
        expect.not.objectContaining({
          start_date: expect.any(Number),
          end_date: expect.any(Number)
        })
      );

      // Limpar o mock
      jest.dontMock('../../../../n8n-hotmart/nodes/Hotmart/v1/helpers/dateUtils');
    });
  });

  describe('Manual input modes', () => {
    it('should handle manual commission_as input', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            returnAll: false,
            quickPeriod: '',
            transactionStatusMode: 'all',
            paymentTypeMode: 'all',
            commissionAsMode: 'manual',
            commissionAsManual: 'CO_PRODUCER',
            productFilterMode: 'all',
            filters: {},
            limit: 10,
            maxResults: 10
          };
          return params[param] !== undefined ? params[param] : '';
        });

      const mockResponse = {
        items: [],
        page_info: { total_results: 0 }
      };

      mockHotmartApiRequestTyped.mockResolvedValueOnce(mockResponse);

      await execute.call(mockThis, mockThis.getInputData());

      expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
        expect.anything(),
        'GET',
        '/payments/api/v1/sales/history',
        {},
        expect.objectContaining({
          commission_as: 'CO_PRODUCER'
        })
      );
    });

    it('should handle manual payment type input', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            returnAll: false,
            quickPeriod: '',
            transactionStatusMode: 'all',
            paymentTypeMode: 'manual',
            paymentTypeManual: 'CASH_PAYMENT',
            commissionAsMode: 'all',
            productFilterMode: 'all',
            filters: {},
            limit: 10,
            maxResults: 10
          };
          return params[param] !== undefined ? params[param] : '';
        });

      const mockResponse = {
        items: [],
        page_info: { total_results: 0 }
      };

      mockHotmartApiRequestTyped.mockResolvedValueOnce(mockResponse);

      await execute.call(mockThis, mockThis.getInputData());

      expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
        expect.anything(),
        'GET',
        '/payments/api/v1/sales/history',
        {},
        expect.objectContaining({
          payment_type: 'CASH_PAYMENT'
        })
      );
    });
  });
});