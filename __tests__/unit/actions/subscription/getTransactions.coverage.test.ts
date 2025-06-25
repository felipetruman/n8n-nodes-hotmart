import { execute } from '../../../../nodes/Hotmart/v1/actions/subscription/getTransactions.operation';
import { createMockExecuteFunctions } from '../../../helpers/testHelpers';
import * as requestTyped from '../../../../nodes/Hotmart/v1/transport/requestTyped';
import { IExecuteFunctions } from 'n8n-workflow';

// Mock dos módulos
jest.mock('../../../../nodes/Hotmart/v1/transport/requestTyped');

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
  });

  describe('Manual Filter Modes - 91% coverage', () => {
    it('should handle manual transaction status', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            returnAll: false,
            transactionStatusMode: 'manual',
            transactionStatusManual: 'COMPLETE',
            subscriberCodeMode: 'all',
            productFilterMode: 'all',
            billingTypeMode: 'all',
            recurrencyNumberMode: 'all',
            planIdMode: 'all',
            subscriptionStatusMode: 'all',
            quickPeriod: '',
            filters: {},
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
        '/subscriptions/transactions',
        {},
        expect.objectContaining({
          transaction_status: 'COMPLETE',
          max_results: 10
        })
      );
    });

    it('should handle manual subscriber code', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            returnAll: false,
            transactionStatusMode: 'all',
            subscriberCodeMode: 'manual',
            subscriberCodeManual: 'SUB123456',
            productFilterMode: 'all',
            billingTypeMode: 'all',
            recurrencyNumberMode: 'all',
            planIdMode: 'all',
            subscriptionStatusMode: 'all',
            quickPeriod: '',
            filters: {},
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
        '/subscriptions/transactions',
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
            transactionStatusMode: 'all',
            subscriberCodeMode: 'all',
            productFilterMode: 'manual',
            productIdManual: '7654321',
            billingTypeMode: 'all',
            recurrencyNumberMode: 'all',
            planIdMode: 'all',
            subscriptionStatusMode: 'all',
            quickPeriod: '',
            filters: {},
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
        '/subscriptions/transactions',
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
            transactionStatusMode: 'all',
            subscriberCodeMode: 'all',
            productFilterMode: 'all',
            billingTypeMode: 'manual',
            billingTypeManual: 'SMART_RECOVERY',
            recurrencyNumberMode: 'all',
            planIdMode: 'all',
            subscriptionStatusMode: 'all',
            quickPeriod: '',
            filters: {},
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
        '/subscriptions/transactions',
        {},
        expect.objectContaining({
          billing_type: 'SMART_RECOVERY',
          max_results: 10
        })
      );
    });

    it('should handle manual recurrency number', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            returnAll: false,
            transactionStatusMode: 'all',
            subscriberCodeMode: 'all',
            productFilterMode: 'all',
            billingTypeMode: 'all',
            recurrencyNumberMode: 'manual',
            recurrencyNumberManual: '12',
            planIdMode: 'all',
            subscriptionStatusMode: 'all',
            quickPeriod: '',
            filters: {},
            limit: 10,
            maxResults: 10
          };
          return params[param] !== undefined ? params[param] : '';
        });

      const mockResponse = {
        items: [{ recurrency: { number: 12 } }],
        page_info: { total_results: 1 }
      };

      mockHotmartApiRequestTyped.mockResolvedValueOnce(mockResponse);

      await execute.call(mockThis, mockThis.getInputData());

      expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
        expect.anything(),
        'GET',
        '/subscriptions/transactions',
        {},
        expect.objectContaining({
          recurrency_number: '12',
          max_results: 10
        })
      );
    });

    it('should handle manual plan ID', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            returnAll: false,
            transactionStatusMode: 'all',
            subscriberCodeMode: 'all',
            productFilterMode: 'all',
            billingTypeMode: 'all',
            recurrencyNumberMode: 'all',
            planIdMode: 'manual',
            planIdManual: 'PLAN_PREMIUM_2025',
            subscriptionStatusMode: 'all',
            quickPeriod: '',
            filters: {},
            limit: 10,
            maxResults: 10
          };
          return params[param] !== undefined ? params[param] : '';
        });

      const mockResponse = {
        items: [{ plan: { id: 'PLAN_PREMIUM_2025' } }],
        page_info: { total_results: 1 }
      };

      mockHotmartApiRequestTyped.mockResolvedValueOnce(mockResponse);

      await execute.call(mockThis, mockThis.getInputData());

      expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
        expect.anything(),
        'GET',
        '/subscriptions/transactions',
        {},
        expect.objectContaining({
          plan_id: 'PLAN_PREMIUM_2025',
          max_results: 10
        })
      );
    });

    it('should handle manual subscription status', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            returnAll: false,
            transactionStatusMode: 'all',
            subscriberCodeMode: 'all',
            productFilterMode: 'all',
            billingTypeMode: 'all',
            recurrencyNumberMode: 'all',
            planIdMode: 'all',
            subscriptionStatusMode: 'manual',
            subscriptionStatusManual: 'CANCELLED_BY_CUSTOMER',
            quickPeriod: '',
            filters: {},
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
        '/subscriptions/transactions',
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
            transactionStatusMode: 'all',
            subscriberCodeMode: 'all',
            productFilterMode: 'all',
            billingTypeMode: 'all',
            recurrencyNumberMode: 'all',
            planIdMode: 'all',
            subscriptionStatusMode: 'all',
            quickPeriod: 'thisWeek',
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

      // Deve calcular datas para esta semana
      expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
        expect.anything(),
        'GET',
        '/subscriptions/transactions',
        {},
        expect.objectContaining({
          date_min: expect.any(Number),
          date_max: expect.any(Number),
          max_results: 10
        })
      );
    });
  });
});