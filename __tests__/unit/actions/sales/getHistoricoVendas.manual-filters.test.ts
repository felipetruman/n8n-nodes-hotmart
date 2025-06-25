import { execute } from '../../../../nodes/Hotmart/v1/actions/sales/getHistoricoVendas.operation';
import type { IExecuteFunctions } from 'n8n-workflow';

describe('getHistoricoVendas - Manual Filters Coverage', () => {
  let mockThis: Partial<IExecuteFunctions>;

  beforeEach(() => {
    mockThis = {
      getNodeParameter: jest.fn(),
      logger: {
        debug: jest.fn(),
        warn: jest.fn(),
        error: jest.fn()
      } as any,
      helpers: {
        httpRequestWithAuthentication: jest.fn().mockResolvedValue({
          items: [{ id: 1, transaction: 'TEST' }],
          page_info: { total_results: 1 }
        })
      } as any,
      continueOnFail: jest.fn().mockReturnValue(false)
    };
  });

  describe('Validação de campos manuais', () => {
    it('deve lançar erro para transactionStatusManual inválido', async () => {
      (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string) => {
        const params: Record<string, any> = {
          returnAll: false,
          transactionStatusMode: 'manual',
          transactionStatusManual: 'invalid-status', // minúsculas
          paymentTypeMode: 'all',
          commissionAsMode: 'all',
          productFilterMode: 'all',
          quickPeriod: 'last30Days',
          filters: {},
          limit: 50,
          maxResults: 100
        };
        return params[param] || '';
      });

      await expect(execute.call(mockThis as any, [])).rejects.toThrow(
        'Status da transação inválido: "invalid-status"'
      );
    });

    it('deve lançar erro para paymentTypeManual inválido', async () => {
      (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string) => {
        const params: Record<string, any> = {
          returnAll: false,
          transactionStatusMode: 'all',
          paymentTypeMode: 'manual',
          paymentTypeManual: 'cartao-credito', // formato inválido
          commissionAsMode: 'all',
          productFilterMode: 'all',
          quickPeriod: 'last30Days',
          filters: {},
          limit: 50,
          maxResults: 100
        };
        return params[param] || '';
      });

      await expect(execute.call(mockThis as any, [])).rejects.toThrow(
        'Tipo de pagamento inválido: "cartao-credito"'
      );
    });

    it('deve lançar erro para commissionAsManual inválido', async () => {
      (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string) => {
        const params: Record<string, any> = {
          returnAll: false,
          transactionStatusMode: 'all',
          paymentTypeMode: 'all',
          commissionAsMode: 'manual',
          commissionAsManual: 'produtor@afiliado', // caractere inválido
          productFilterMode: 'all',
          quickPeriod: 'last30Days',
          filters: {},
          limit: 50,
          maxResults: 100
        };
        return params[param] || '';
      });

      await expect(execute.call(mockThis as any, [])).rejects.toThrow(
        'Comissionado como inválido: "produtor@afiliado"'
      );
    });

    it('deve lançar erro para productIdManual não numérico', async () => {
      (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string) => {
        const params: Record<string, any> = {
          returnAll: false,
          transactionStatusMode: 'all',
          paymentTypeMode: 'all',
          commissionAsMode: 'all',
          productFilterMode: 'manual',
          productIdManual: 'ABC123', // não numérico
          quickPeriod: 'last30Days',
          filters: {},
          limit: 50,
          maxResults: 100
        };
        return params[param] || '';
      });

      await expect(execute.call(mockThis as any, [])).rejects.toThrow(
        'ID do produto inválido: "ABC123"'
      );
    });
  });

  describe('Processamento de dateRange', () => {
    it('deve processar dateRange JSON válido', async () => {
      (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string) => {
        const params: Record<string, any> = {
          returnAll: false,
          transactionStatusMode: 'all',
          paymentTypeMode: 'all',
          commissionAsMode: 'all',
          productFilterMode: 'all',
          quickPeriod: 'custom',
          filters: {
            dateRange: JSON.stringify({
              start: '2024-01-01T00:00:00.000Z',
              end: '2024-01-31T23:59:59.999Z'
            })
          },
          limit: 50,
          maxResults: 100
        };
        return params[param] || '';
      });

      const result = await execute.call(mockThis as any, []);
      
      const callArgs = (mockThis.helpers as any).httpRequestWithAuthentication.mock.calls[0][2];
      expect(callArgs.qs.start_date).toBe(1704067200000);
      expect(callArgs.qs.end_date).toBe(1706745599999);
    });

    it('deve ignorar dateRange JSON inválido', async () => {
      (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string) => {
        const params: Record<string, any> = {
          returnAll: false,
          transactionStatusMode: 'all',
          paymentTypeMode: 'all',
          commissionAsMode: 'all',
          productFilterMode: 'all',
          quickPeriod: 'last30Days',
          filters: {
            dateRange: 'invalid-json'
          },
          limit: 50,
          maxResults: 100
        };
        return params[param] || '';
      });

      const result = await execute.call(mockThis as any, []);
      
      expect(mockThis.logger?.warn).toHaveBeenCalled();
      expect(result).toHaveLength(1);
    });
  });

  describe('Período não reconhecido', () => {
    it('deve logar warning para período não reconhecido', async () => {
      (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string) => {
        const params: Record<string, any> = {
          returnAll: false,
          transactionStatusMode: 'all',
          paymentTypeMode: 'all',
          commissionAsMode: 'all',
          productFilterMode: 'all',
          quickPeriod: 'unknownPeriod',
          filters: {},
          limit: 50,
          maxResults: 100
        };
        return params[param] || '';
      });

      await execute.call(mockThis as any, []);
      
      expect(mockThis.logger?.warn).toHaveBeenCalledWith(
        'Período rápido não reconhecido: unknownPeriod'
      );
    });
  });
});
