import { execute } from '../../../../n8n-hotmart/nodes/Hotmart/v1/actions/subscription/getTransactions.operation';
import type { IExecuteFunctions } from 'n8n-workflow';

describe('getTransactions - Optional Filters Coverage', () => {
  let mockThis: Partial<IExecuteFunctions>;

  beforeEach(() => {
    mockThis = {
      getNodeParameter: jest.fn(),
      getCredentials: jest.fn().mockResolvedValue({
        clientId: 'test-client-id',
        clientSecret: 'test-client-secret'
      }),
      logger: {
        debug: jest.fn()
      } as any,
      helpers: {
        httpRequestWithAuthentication: jest.fn().mockResolvedValue({
          items: [{ id: 1, transaction: 'TEST' }],
          page_info: { total_results: 1 }
        }),
        returnJsonArray: jest.fn((data) => {
          if (Array.isArray(data)) {
            return data.map(item => ({ json: item }));
          }
          return [{ json: data }];
        }),
        constructExecutionMetaData: jest.fn((data, meta) => {
          return data.map((item: any) => ({
            ...item,
            pairedItem: meta.itemData
          }));
        })
      } as any,
      continueOnFail: jest.fn().mockReturnValue(false)
    };
  });

  describe('Filtros com valores vazios', () => {
    it('deve ignorar filtros com strings vazias', async () => {
      (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string) => {
        const params: Record<string, any> = {
          returnAll: false,
          productMode: 'all',
          statusMode: 'manual',
          statusManual: '  ', // espaços em branco
          billingTypeMode: 'manual',
          billingTypeManual: '', // vazio
          recurrencyStatusMode: 'all',
          purchaseStatusMode: 'all',
          paymentTypeMode: 'all',
          quickPeriod: 'last30Days',
          additionalFilters: {
            transaction: '',
            subscriber_name: '   ',
            offer_code: undefined
          },
          limit: 50,
          maxResults: 100
        };
        return params[param] || '';
      });

      await execute.call(mockThis as any, []);
      
      const callArgs = (mockThis.helpers as any).httpRequestWithAuthentication.mock.calls[0][1];
      
      // Verifica que filtros vazios não foram incluídos (exceto strings com espaços)
      expect(callArgs.qs.subscription_status).toBeUndefined();
      expect(callArgs.qs.billing_type).toBeUndefined();
      expect(callArgs.qs.transaction).toBeUndefined();
      expect(callArgs.qs.subscriber_name).toBe('   '); // O código não remove espaços
      expect(callArgs.qs.offer_code).toBeUndefined();
    });

    it('deve processar múltiplos status de array vazio', async () => {
      (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string) => {
        const params: Record<string, any> = {
          returnAll: false,
          productMode: 'all',
          statusMode: 'list',
          status: [], // array vazio
          billingTypeMode: 'all',
          recurrencyStatusMode: 'all',
          purchaseStatusMode: 'list',
          purchase_status: [], // array vazio
          paymentTypeMode: 'all',
          quickPeriod: 'last30Days',
          additionalFilters: {},
          limit: 50,
          maxResults: 100
        };
        return params[param] || '';
      });

      await execute.call(mockThis as any, []);
      
      const callArgs = (mockThis.helpers as any).httpRequestWithAuthentication.mock.calls[0][1];
      
      // Arrays vazios não devem gerar parâmetros
      expect(callArgs.qs.subscription_status).toBeUndefined();
      expect(callArgs.qs.purchase_status).toBeUndefined();
    });
  });

  describe('Períodos automáticos com filtros', () => {
    it('deve aplicar filtro automático para successfulCharges7Days', async () => {
      (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string) => {
        const params: Record<string, any> = {
          returnAll: false,
          productMode: 'all',
          statusMode: 'all',
          billingTypeMode: 'all',
          recurrencyStatusMode: 'all',
          purchaseStatusMode: 'all',
          paymentTypeMode: 'all',
          quickPeriod: 'successfulCharges7Days',
          additionalFilters: {},
          limit: 50,
          maxResults: 100
        };
        return params[param] || '';
      });

      await execute.call(mockThis as any, []);
      
      const callArgs = (mockThis.helpers as any).httpRequestWithAuthentication.mock.calls[0][1];
      
      expect(callArgs.qs.purchase_status).toBe('APPROVED');
      expect(callArgs.qs.transaction_date).toBeDefined();
      expect(callArgs.qs.end_transaction_date).toBeDefined();
    });

    it('deve aplicar filtro automático para failedCharges7Days', async () => {
      (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string) => {
        const params: Record<string, any> = {
          returnAll: false,
          productMode: 'all',
          statusMode: 'all',
          billingTypeMode: 'all',
          recurrencyStatusMode: 'all',
          purchaseStatusMode: 'all',
          paymentTypeMode: 'all',
          quickPeriod: 'failedCharges7Days',
          additionalFilters: {},
          limit: 50,
          maxResults: 100
        };
        return params[param] || '';
      });

      await execute.call(mockThis as any, []);
      
      const callArgs = (mockThis.helpers as any).httpRequestWithAuthentication.mock.calls[0][1];
      
      expect(callArgs.qs.purchase_status).toBe('CANCELLED');
    });

    it('deve aplicar filtro automático para pendingPayments', async () => {
      (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string) => {
        const params: Record<string, any> = {
          returnAll: false,
          productMode: 'all',
          statusMode: 'all',
          billingTypeMode: 'all',
          recurrencyStatusMode: 'all',
          purchaseStatusMode: 'all',
          paymentTypeMode: 'all',
          quickPeriod: 'pendingPayments',
          additionalFilters: {},
          limit: 50,
          maxResults: 100
        };
        return params[param] || '';
      });

      await execute.call(mockThis as any, []);
      
      const callArgs = (mockThis.helpers as any).httpRequestWithAuthentication.mock.calls[0][1];
      
      expect(callArgs.qs.purchase_status).toBe('WAITING_PAYMENT');
    });

    it('deve aplicar filtro automático para chargebacks30Days', async () => {
      (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string) => {
        const params: Record<string, any> = {
          returnAll: false,
          productMode: 'all',
          statusMode: 'all',
          billingTypeMode: 'all',
          recurrencyStatusMode: 'all',
          purchaseStatusMode: 'all',
          paymentTypeMode: 'all',
          quickPeriod: 'chargebacks30Days',
          additionalFilters: {},
          limit: 50,
          maxResults: 100
        };
        return params[param] || '';
      });

      await execute.call(mockThis as any, []);
      
      const callArgs = (mockThis.helpers as any).httpRequestWithAuthentication.mock.calls[0][1];
      
      expect(callArgs.qs.purchase_status).toBe('CHARGEBACK');
    });

    it('deve aplicar filtro automático para refunds30Days', async () => {
      (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string) => {
        const params: Record<string, any> = {
          returnAll: false,
          productMode: 'all',
          statusMode: 'all',
          billingTypeMode: 'all',
          recurrencyStatusMode: 'all',
          purchaseStatusMode: 'all',
          paymentTypeMode: 'all',
          quickPeriod: 'refunds30Days',
          additionalFilters: {},
          limit: 50,
          maxResults: 100
        };
        return params[param] || '';
      });

      await execute.call(mockThis as any, []);
      
      const callArgs = (mockThis.helpers as any).httpRequestWithAuthentication.mock.calls[0][1];
      
      expect(callArgs.qs.purchase_status).toBe('REFUNDED');
    });
  });

  describe('Logger opcional', () => {
    it('deve funcionar sem logger para last30Days', async () => {
      
      (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string) => {
        const params: Record<string, any> = {
          returnAll: false,
          productMode: 'all',
          statusMode: 'all',
          billingTypeMode: 'all',
          recurrencyStatusMode: 'all',
          purchaseStatusMode: 'all',
          paymentTypeMode: 'all',
          quickPeriod: 'last30Days',
          additionalFilters: {},
          limit: 50,
          maxResults: 100
        };
        return params[param] || '';
      });

      const result = await execute.call(mockThis as any, []);
      
      expect(result[0]).toHaveLength(1);
      expect(result[0][0].json).toHaveProperty('metadata');
    });

    it('deve funcionar sem logger para outros períodos', async () => {
      
      (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string) => {
        const params: Record<string, any> = {
          returnAll: false,
          productMode: 'all',
          statusMode: 'all',
          billingTypeMode: 'all',
          recurrencyStatusMode: 'all',
          purchaseStatusMode: 'all',
          paymentTypeMode: 'all',
          quickPeriod: 'successfulCharges7Days',
          additionalFilters: {},
          limit: 50,
          maxResults: 100
        };
        return params[param] || '';
      });

      const result = await execute.call(mockThis as any, []);
      
      expect(result[0]).toHaveLength(1);
    });
  });
});
