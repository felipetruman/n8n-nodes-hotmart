import { execute } from '../../../../n8n-hotmart/nodes/Hotmart/v1/actions/subscription/getTransactions.operation';
import { createMockExecuteFunctions } from '../../../helpers/testHelpers';
import * as requestTyped from '../../../../n8n-hotmart/nodes/Hotmart/v1/transport/requestTyped';
import { IExecuteFunctions } from 'n8n-workflow';

jest.mock('../../../../n8n-hotmart/nodes/Hotmart/v1/transport/requestTyped');

describe('Subscription getTransactions - Branch Coverage', () => {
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

  describe('Quick Period Special Cases - Branch Coverage', () => {
    it('should handle successfulCharges7Days quick period', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            returnAll: false,
            quickPeriod: 'successfulCharges7Days',
            productMode: 'all',
            statusMode: 'all',
            billingTypeMode: 'all',
            recurrencyStatusMode: 'all',
            purchaseStatusMode: 'all',
            paymentTypeMode: 'all',
            additionalFilters: {},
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

      // Deve adicionar purchase_status = APPROVED automaticamente
      expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
        expect.anything(),
        'GET',
        '/payments/api/v1/subscriptions/transactions',
        {},
        expect.objectContaining({
          purchase_status: 'APPROVED',
          transaction_date: expect.any(Number),
          end_transaction_date: expect.any(Number)
        })
      );
    });

    it('should handle failedCharges7Days quick period', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            returnAll: false,
            quickPeriod: 'failedCharges7Days',
            productMode: 'all',
            statusMode: 'all',
            billingTypeMode: 'all',
            recurrencyStatusMode: 'all',
            purchaseStatusMode: 'all',
            paymentTypeMode: 'all',
            additionalFilters: {},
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

      // Deve adicionar purchase_status = CANCELLED automaticamente
      expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
        expect.anything(),
        'GET',
        '/payments/api/v1/subscriptions/transactions',
        {},
        expect.objectContaining({
          purchase_status: 'CANCELLED',
          transaction_date: expect.any(Number),
          end_transaction_date: expect.any(Number)
        })
      );
    });

    it('should handle pendingPayments quick period', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            returnAll: false,
            quickPeriod: 'pendingPayments',
            productMode: 'all',
            statusMode: 'all',
            billingTypeMode: 'all',
            recurrencyStatusMode: 'all',
            purchaseStatusMode: 'all',
            paymentTypeMode: 'all',
            additionalFilters: {},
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

      // Deve adicionar purchase_status = WAITING_PAYMENT automaticamente
      expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
        expect.anything(),
        'GET',
        '/payments/api/v1/subscriptions/transactions',
        {},
        expect.objectContaining({
          purchase_status: 'WAITING_PAYMENT'
        })
      );
    });

    it('should handle chargebacks30Days quick period', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            returnAll: false,
            quickPeriod: 'chargebacks30Days',
            productMode: 'all',
            statusMode: 'all',
            billingTypeMode: 'all',
            recurrencyStatusMode: 'all',
            purchaseStatusMode: 'all',
            paymentTypeMode: 'all',
            additionalFilters: {},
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

      // Deve adicionar purchase_status = CHARGEBACK automaticamente
      expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
        expect.anything(),
        'GET',
        '/payments/api/v1/subscriptions/transactions',
        {},
        expect.objectContaining({
          purchase_status: 'CHARGEBACK',
          transaction_date: expect.any(Number),
          end_transaction_date: expect.any(Number)
        })
      );
    });

    it('should handle refunds30Days quick period', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            returnAll: false,
            quickPeriod: 'refunds30Days',
            productMode: 'all',
            statusMode: 'all',
            billingTypeMode: 'all',
            recurrencyStatusMode: 'all',
            purchaseStatusMode: 'all',
            paymentTypeMode: 'all',
            additionalFilters: {},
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

      // Deve adicionar purchase_status = REFUNDED automaticamente
      expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
        expect.anything(),
        'GET',
        '/payments/api/v1/subscriptions/transactions',
        {},
        expect.objectContaining({
          purchase_status: 'REFUNDED',
          transaction_date: expect.any(Number),
          end_transaction_date: expect.any(Number)
        })
      );
    });

    it('should handle last30Days quick period with default behavior', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            returnAll: false,
            quickPeriod: 'last30Days',
            productMode: 'all',
            statusMode: 'all',
            billingTypeMode: 'all',
            recurrencyStatusMode: 'all',
            purchaseStatusMode: 'all',
            paymentTypeMode: 'all',
            additionalFilters: {},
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
        '/payments/api/v1/subscriptions/transactions',
        {},
        expect.not.objectContaining({
          transaction_date: expect.any(Number),
          end_transaction_date: expect.any(Number)
        })
      );
    });

    it('should handle divider quick period (_divider_)', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            returnAll: false,
            quickPeriod: '_divider_custom',
            productMode: 'all',
            statusMode: 'all',
            billingTypeMode: 'all',
            recurrencyStatusMode: 'all',
            purchaseStatusMode: 'all',
            paymentTypeMode: 'all',
            additionalFilters: {},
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
        '/payments/api/v1/subscriptions/transactions',
        {},
        expect.objectContaining({
          max_results: 10
        })
      );
    });
  });

  describe('Empty status arrays handling', () => {
    it('should handle empty purchase_status array', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            returnAll: false,
            quickPeriod: '',
            productMode: 'all',
            statusMode: 'all',
            billingTypeMode: 'all',
            recurrencyStatusMode: 'all',
            purchaseStatusMode: 'list',
            purchase_status: [], // Array vazio
            paymentTypeMode: 'all',
            additionalFilters: {},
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

      // Não deve adicionar purchase_status quando array está vazio
      expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
        expect.anything(),
        'GET',
        '/payments/api/v1/subscriptions/transactions',
        {},
        expect.not.objectContaining({
          purchase_status: expect.anything()
        })
      );
    });

    it('should handle empty status array', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            returnAll: false,
            quickPeriod: '',
            productMode: 'all',
            statusMode: 'list',
            status: [], // Array vazio
            billingTypeMode: 'all',
            recurrencyStatusMode: 'all',
            purchaseStatusMode: 'all',
            paymentTypeMode: 'all',
            additionalFilters: {},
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

      // Não deve adicionar subscription_status quando array está vazio
      expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
        expect.anything(),
        'GET',
        '/payments/api/v1/subscriptions/transactions',
        {},
        expect.not.objectContaining({
          subscription_status: expect.anything()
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
            productMode: 'all',
            statusMode: 'all',
            billingTypeMode: 'all',
            recurrencyStatusMode: 'all',
            purchaseStatusMode: 'all',
            paymentTypeMode: 'all',
            additionalFilters: {
              customResponse: 'transaction,status,value'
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
        '/payments/api/v1/subscriptions/transactions',
        {},
        expect.objectContaining({
          select: 'transaction,status,value'
        })
      );
    });
  });

  describe('Date handling without dateRange', () => {
    it('should handle quickPeriod with invalid date range', async () => {
      // Mock calculatePeriodDates para retornar undefined
      jest.doMock('../../../../n8n-hotmart/nodes/Hotmart/v1/helpers/dateUtils', () => ({
        calculatePeriodDates: jest.fn().mockReturnValue(undefined)
      }));

      const { execute: executeWithMock } = await import('../../../../n8n-hotmart/nodes/Hotmart/v1/actions/subscription/getTransactions.operation');

      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            returnAll: false,
            quickPeriod: 'invalidPeriod',
            productMode: 'all',
            statusMode: 'all',
            billingTypeMode: 'all',
            recurrencyStatusMode: 'all',
            purchaseStatusMode: 'all',
            paymentTypeMode: 'all',
            additionalFilters: {},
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
        '/payments/api/v1/subscriptions/transactions',
        {},
        expect.not.objectContaining({
          transaction_date: expect.any(Number),
          end_transaction_date: expect.any(Number)
        })
      );

      // Limpar o mock
      jest.dontMock('../../../../n8n-hotmart/nodes/Hotmart/v1/helpers/dateUtils');
    });
  });
});