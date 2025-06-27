import { execute } from '../../../../n8n-hotmart/nodes/Hotmart/v1/actions/subscription/getTransactions.operation';
import { createMockExecuteFunctions } from '../../../helpers/testHelpers';
import * as requestTyped from '../../../../n8n-hotmart/nodes/Hotmart/v1/transport/requestTyped';
import * as paginationHandler from '../../../../n8n-hotmart/nodes/Hotmart/v1/helpers/paginationHandler';
import { IExecuteFunctions } from 'n8n-workflow';

// Mock dos módulos
jest.mock('../../../../n8n-hotmart/nodes/Hotmart/v1/transport/requestTyped');
jest.mock('../../../../n8n-hotmart/nodes/Hotmart/v1/helpers/paginationHandler');

describe('Subscription getTransactions - Coverage Tests', () => {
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
    
    mockHotmartApiRequestTyped = requestTyped.hotmartApiRequestTyped as jest.Mock;
    mockThis.getInputData = jest.fn().mockReturnValue([{ json: {} }]);
    
    // Mock handlePagination para capturar os parâmetros corretos
    (paginationHandler.handlePagination as jest.Mock).mockImplementation(async (options) => {
      // O handlePagination adiciona max_results baseado no maxResults
      const qs = { ...options.queryParams };
      if (!options.returnAll) {
        // Simula o comportamento do handlePagination que adiciona max_results
        qs.max_results = options.maxResults || 100;
      }
      
      // Chamar hotmartApiRequestTyped com os parâmetros corretos para que o teste possa verificar
      await mockHotmartApiRequestTyped(
        options.executeFn,
        'GET',
        options.apiUrl,
        {},
        qs
      );
      return [];
    });
  });

  describe('Manual Filter Modes - 91% coverage', () => {
    it('should handle manual purchase status', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            returnAll: false,
            purchaseStatusMode: 'manual',
            purchaseStatusManual: 'COMPLETE',
            productMode: 'all',
            billingTypeMode: 'all',
            statusMode: 'all',
            recurrencyStatusMode: 'all',
            paymentTypeMode: 'all',
            quickPeriod: '',
            additionalFilters: {},
            limit: 10,
            maxResults: 10
          };
          return params[param] !== undefined ? params[param] : '';
        });

      const mockResponse = {
        items: [{ transaction: { status: 'COMPLETE' } }],
        page_info: { total_results: 1 }
      };

      mockHotmartApiRequestTyped.mockResolvedValueOnce(mockResponse);

      await execute.call(mockThis, mockThis.getInputData());

      expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
        expect.anything(),
        'GET',
        '/payments/api/v1/subscriptions/transactions',
        {},
        expect.objectContaining({
          purchase_status: 'COMPLETE',
          max_results: 10
        })
      );
    });

    it('should handle subscriber code in additional filters', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            returnAll: false,
            purchaseStatusMode: 'all',
            productMode: 'all',
            billingTypeMode: 'all',
            statusMode: 'all',
            recurrencyStatusMode: 'all',
            paymentTypeMode: 'all',
            additionalFilters: {
              subscriber_code: 'SUB123456'
            },
            quickPeriod: '',
            limit: 10,
            maxResults: 10
          };
          return params[param] !== undefined ? params[param] : '';
        });

      const mockResponse = {
        items: [{ subscriber: { subscriber_code: 'SUB123456' } }],
        page_info: { total_results: 1 }
      };

      mockHotmartApiRequestTyped.mockResolvedValueOnce(mockResponse);

      await execute.call(mockThis, mockThis.getInputData());

      expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
        expect.anything(),
        'GET',
        '/payments/api/v1/subscriptions/transactions',
        {},
        expect.objectContaining({
          subscriber_code: 'SUB123456',
          max_results: 10
        })
      );
    });

    it('should handle manual product ID', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            returnAll: false,
            purchaseStatusMode: 'all',
            productMode: 'manual',
            productIdManual: '7654321',
            billingTypeMode: 'all',
            statusMode: 'all',
            recurrencyStatusMode: 'all',
            paymentTypeMode: 'all',
            quickPeriod: '',
            additionalFilters: {},
            limit: 10,
            maxResults: 10
          };
          return params[param] !== undefined ? params[param] : '';
        });

      const mockResponse = {
        items: [{ product: { id: 7654321 } }],
        page_info: { total_results: 1 }
      };

      mockHotmartApiRequestTyped.mockResolvedValueOnce(mockResponse);

      await execute.call(mockThis, mockThis.getInputData());

      expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
        expect.anything(),
        'GET',
        '/payments/api/v1/subscriptions/transactions',
        {},
        expect.objectContaining({
          product_id: '7654321',
          max_results: 10
        })
      );
    });

    it('should handle manual billing type', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            returnAll: false,
            purchaseStatusMode: 'all',
            productMode: 'all',
            billingTypeMode: 'manual',
            billingTypeManual: 'SMART_RECOVERY',
            statusMode: 'all',
            recurrencyStatusMode: 'all',
            paymentTypeMode: 'all',
            quickPeriod: '',
            additionalFilters: {},
            limit: 10,
            maxResults: 10
          };
          return params[param] !== undefined ? params[param] : '';
        });

      const mockResponse = {
        items: [{ billing: { type: 'SMART_RECOVERY' } }],
        page_info: { total_results: 1 }
      };

      mockHotmartApiRequestTyped.mockResolvedValueOnce(mockResponse);

      await execute.call(mockThis, mockThis.getInputData());

      expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
        expect.anything(),
        'GET',
        '/payments/api/v1/subscriptions/transactions',
        {},
        expect.objectContaining({
          billing_type: 'SMART_RECOVERY',
          max_results: 10
        })
      );
    });

    it('should handle transaction code in additional filters', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            returnAll: false,
            purchaseStatusMode: 'all',
            productMode: 'all',
            billingTypeMode: 'all',
            statusMode: 'all',
            recurrencyStatusMode: 'all',
            paymentTypeMode: 'all',
            additionalFilters: {
              transaction: 'HP123456789012'
            },
            quickPeriod: '',
            limit: 10,
            maxResults: 10
          };
          return params[param] !== undefined ? params[param] : '';
        });

      const mockResponse = {
        items: [{ transaction: { code: 'HP123456789012' } }],
        page_info: { total_results: 1 }
      };

      mockHotmartApiRequestTyped.mockResolvedValueOnce(mockResponse);

      await execute.call(mockThis, mockThis.getInputData());

      expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
        expect.anything(),
        'GET',
        '/payments/api/v1/subscriptions/transactions',
        {},
        expect.objectContaining({
          transaction: 'HP123456789012',
          max_results: 10
        })
      );
    });

    it('should handle offer code in additional filters', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            returnAll: false,
            purchaseStatusMode: 'all',
            productMode: 'all',
            billingTypeMode: 'all',
            statusMode: 'all',
            recurrencyStatusMode: 'all',
            paymentTypeMode: 'all',
            additionalFilters: {
              offer_code: 'OFFER_PREMIUM_2025'
            },
            quickPeriod: '',
            limit: 10,
            maxResults: 10
          };
          return params[param] !== undefined ? params[param] : '';
        });

      const mockResponse = {
        items: [{ offer: { code: 'OFFER_PREMIUM_2025' } }],
        page_info: { total_results: 1 }
      };

      mockHotmartApiRequestTyped.mockResolvedValueOnce(mockResponse);

      await execute.call(mockThis, mockThis.getInputData());

      expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
        expect.anything(),
        'GET',
        '/payments/api/v1/subscriptions/transactions',
        {},
        expect.objectContaining({
          offer_code: 'OFFER_PREMIUM_2025',
          max_results: 10
        })
      );
    });

    it('should handle manual status', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            returnAll: false,
            purchaseStatusMode: 'all',
            productMode: 'all',
            billingTypeMode: 'all',
            statusMode: 'manual',
            statusManual: 'CANCELLED_BY_CUSTOMER',
            recurrencyStatusMode: 'all',
            paymentTypeMode: 'all',
            quickPeriod: '',
            additionalFilters: {},
            limit: 10,
            maxResults: 10
          };
          return params[param] !== undefined ? params[param] : '';
        });

      const mockResponse = {
        items: [{ subscription: { status: 'CANCELLED_BY_CUSTOMER' } }],
        page_info: { total_results: 1 }
      };

      mockHotmartApiRequestTyped.mockResolvedValueOnce(mockResponse);

      await execute.call(mockThis, mockThis.getInputData());

      expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
        expect.anything(),
        'GET',
        '/payments/api/v1/subscriptions/transactions',
        {},
        expect.objectContaining({
          subscription_status: 'CANCELLED_BY_CUSTOMER',
          max_results: 10
        })
      );
    });

    it('should handle quick period calculation', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            returnAll: false,
            purchaseStatusMode: 'all',
            productMode: 'all',
            billingTypeMode: 'all',
            statusMode: 'all',
            recurrencyStatusMode: 'all',
            paymentTypeMode: 'all',
            quickPeriod: 'thisWeek',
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

      // Deve calcular datas para esta semana
      expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
        expect.anything(),
        'GET',
        '/payments/api/v1/subscriptions/transactions',
        {},
        expect.objectContaining({
          transaction_date: expect.any(Number),
          end_transaction_date: expect.any(Number),
          max_results: 10
        })
      );
    });
  });
});