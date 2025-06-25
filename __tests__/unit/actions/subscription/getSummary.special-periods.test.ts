import { execute } from '../../../../nodes/Hotmart/v1/actions/subscription/getSummary.operation';
import type { IExecuteFunctions } from 'n8n-workflow';

describe('getSummary - Special Periods Coverage', () => {
  let mockThis: Partial<IExecuteFunctions>;

  beforeEach(() => {
    mockThis = {
      getNodeParameter: jest.fn(),
      logger: {
        debug: jest.fn(),
        warn: jest.fn()
      } as any,
      helpers: {
        httpRequestWithAuthentication: jest.fn().mockResolvedValue({
          items: [{ id: 1, product_name: 'Test' }],
          page_info: { total_results: 1 }
        })
      } as any,
      continueOnFail: jest.fn().mockReturnValue(false)
    };
  });

  describe('Períodos especiais', () => {
    it('deve processar renewalPeriod corretamente', async () => {
      (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string) => {
        const params: Record<string, any> = {
          returnAll: false,
          productMode: 'all',
          quickPeriod: 'renewalPeriod',
          filters: {},
          limit: 50,
          maxResults: 100
        };
        return params[param] || '';
      });

      await execute.call(mockThis as any, []);
      
      const callArgs = (mockThis.helpers as any).httpRequestWithAuthentication.mock.calls[0][2];
      
      // Verifica que usou período de 90 dias
      expect(callArgs.qs.accession_date).toBeDefined();
      expect(callArgs.qs.end_accession_date).toBeDefined();
      
      const startDate = new Date(callArgs.qs.accession_date);
      const endDate = new Date(callArgs.qs.end_accession_date);
      const diffDays = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
      
      expect(diffDays).toBeGreaterThanOrEqual(89);
      expect(diffDays).toBeLessThanOrEqual(91);
    });

    it('deve processar renewal30Days corretamente', async () => {
      (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string) => {
        const params: Record<string, any> = {
          returnAll: false,
          productMode: 'all',
          quickPeriod: 'renewal30Days',
          filters: {},
          limit: 50,
          maxResults: 100
        };
        return params[param] || '';
      });

      await execute.call(mockThis as any, []);
      
      const callArgs = (mockThis.helpers as any).httpRequestWithAuthentication.mock.calls[0][2];
      
      // Também deve usar período de 90 dias como alternativa
      expect(callArgs.qs.accession_date).toBeDefined();
      expect(callArgs.qs.end_accession_date).toBeDefined();
    });

    it('deve processar recentCancellations corretamente', async () => {
      (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string) => {
        const params: Record<string, any> = {
          returnAll: false,
          productMode: 'all',
          quickPeriod: 'recentCancellations',
          filters: {},
          limit: 50,
          maxResults: 100
        };
        return params[param] || '';
      });

      await execute.call(mockThis as any, []);
      
      const callArgs = (mockThis.helpers as any).httpRequestWithAuthentication.mock.calls[0][2];
      
      // Deve definir datas de criação como aproximação
      expect(callArgs.qs.accession_date).toBeDefined();
      expect(callArgs.qs.end_accession_date).toBeDefined();
    });

    it('deve processar divider corretamente (ignorando)', async () => {
      (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string) => {
        const params: Record<string, any> = {
          returnAll: false,
          productMode: 'all',
          quickPeriod: '_divider_renewals',
          filters: {},
          limit: 50,
          maxResults: 100
        };
        return params[param] || '';
      });

      await execute.call(mockThis as any, []);
      
      const callArgs = (mockThis.helpers as any).httpRequestWithAuthentication.mock.calls[0][2];
      
      // Não deve definir datas quando for divider
      expect(callArgs.qs.accession_date).toBeUndefined();
      expect(callArgs.qs.end_accession_date).toBeUndefined();
    });
  });

  describe('Logger opcional', () => {
    it('deve funcionar sem logger', async () => {
      mockThis.logger = undefined;
      
      (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string) => {
        const params: Record<string, any> = {
          returnAll: false,
          productMode: 'all',
          quickPeriod: 'last30Days',
          filters: {},
          limit: 50,
          maxResults: 100
        };
        return params[param] || '';
      });

      const result = await execute.call(mockThis as any, []);
      
      expect(result[0]).toHaveLength(1);
      expect(result[0][0].json).toHaveProperty('id', 1);
    });
  });
});
