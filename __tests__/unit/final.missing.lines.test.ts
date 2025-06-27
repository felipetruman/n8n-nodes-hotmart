// TESTES CIRÚRGICOS PARA AS ÚLTIMAS LINHAS NÃO COBERTAS
// Cada teste visa especificamente uma linha não coberta

import { IExecuteFunctions } from 'n8n-workflow';
import { execute as getComissoesVendasExecute } from '../../n8n-hotmart/nodes/Hotmart/v1/actions/sales/getComissoesVendas.operation';
import { execute as getParticipantesVendasExecute } from '../../n8n-hotmart/nodes/Hotmart/v1/actions/sales/getParticipantesVendas.operation';
import { execute as getResumoVendasExecute } from '../../n8n-hotmart/nodes/Hotmart/v1/actions/sales/getResumoVendas.operation';
import { execute as subscriptionGetAllExecute } from '../../n8n-hotmart/nodes/Hotmart/v1/actions/subscription/getAll.operation';
import { hotmartApiRequestTyped } from '../../n8n-hotmart/nodes/Hotmart/v1/transport/requestTyped';

jest.mock('../../n8n-hotmart/nodes/Hotmart/v1/transport/requestTyped');
const mockHotmartApiRequestTyped = hotmartApiRequestTyped as jest.MockedFunction<typeof hotmartApiRequestTyped>;

describe('Missing Lines Coverage Tests', () => {
  let mockThis: IExecuteFunctions;

  beforeEach(() => {
    jest.clearAllMocks();
    mockThis = {
      getNodeParameter: jest.fn(),
      helpers: {
        constructExecutionMetaData: jest.fn((data, meta) => data),
        returnJsonArray: jest.fn((data) => data.map((item: any) => ({ json: item }))),
      },
      logger: {
        debug: jest.fn(),
        warn: jest.fn(),
        error: jest.fn(),
        info: jest.fn(),
      },
      continueOnFail: jest.fn().mockReturnValue(false),
    } as unknown as IExecuteFunctions;

    mockHotmartApiRequestTyped.mockResolvedValue({
      items: [{ test: 'data' }],
      page_info: { total_results: 1 }
    });
  });

  describe('GetComissoesVendas - Linha 382', () => {
    it('deve executar transactionStatusMode manual para cobrir linha 382', async () => {
      (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string) => {
        if (param === 'returnAll') return false;
        if (param === 'quickPeriod') return 'today';
        if (param === 'transactionStatusMode') return 'manual';
        if (param === 'transactionStatusManual') return 'APPROVED'; // Linha 382
        if (param === 'filters') return {};
        if (param === 'limit') return 50;
        if (param === 'maxResults') return 100;
        return undefined;
      });

      await getComissoesVendasExecute.call(mockThis, [{ json: {} }]);
      expect(mockThis.getNodeParameter).toHaveBeenCalledWith('transactionStatusManual', 0);
    });
  });

  describe('GetParticipantesVendas - Linhas 407, 429', () => {
    it('deve executar productFilterMode list para cobrir linha 407', async () => {
      (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string) => {
        if (param === 'returnAll') return false;
        if (param === 'productFilterMode') return 'list';
        if (param === 'productId') return 'PROD123'; // Linha 407
        if (param === 'commissionAsMode') return 'all';
        if (param === 'quickPeriod') return 'today';
        if (param === 'filters') return {};
        if (param === 'limit') return 50;
        if (param === 'maxResults') return 100;
        return undefined;
      });

      await getParticipantesVendasExecute.call(mockThis, [{ json: {} }]);
      expect(mockThis.getNodeParameter).toHaveBeenCalledWith('productId', 0);
    });

    it('deve executar transactionStatusMode manual para cobrir linha 429', async () => {
      (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string) => {
        if (param === 'returnAll') return false;
        if (param === 'productFilterMode') return 'all';
        if (param === 'commissionAsMode') return 'all';
        if (param === 'transactionStatusMode') return 'manual';
        if (param === 'transactionStatusManual') return 'APPROVED'; // Linha 429
        if (param === 'quickPeriod') return 'today';
        if (param === 'filters') return {};
        if (param === 'limit') return 50;
        if (param === 'maxResults') return 100;
        return undefined;
      });

      await getParticipantesVendasExecute.call(mockThis, [{ json: {} }]);
      expect(mockThis.getNodeParameter).toHaveBeenCalledWith('transactionStatusManual', 0);
    });
  });

  describe('GetResumoVendas - Linhas 396, 460', () => {
    it('deve executar productFilterMode list para cobrir linha 396', async () => {
      (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string) => {
        if (param === 'returnAll') return false;
        if (param === 'productFilterMode') return 'list';
        if (param === 'productId') return 'PROD456'; // Linha 396
        if (param === 'paymentTypeMode') return 'all';
        if (param === 'transactionStatusMode') return 'all';
        if (param === 'quickPeriod') return 'today';
        if (param === 'filters') return {};
        if (param === 'limit') return 50;
        if (param === 'maxResults') return 100;
        return undefined;
      });

      await getResumoVendasExecute.call(mockThis, [{ json: {} }]);
      expect(mockThis.getNodeParameter).toHaveBeenCalledWith('productId', 0);
    });

    it('deve processar custom sem dateRange para cobrir linha 460', async () => {
      const mockLogger = {
        debug: jest.fn(),
        warn: jest.fn(),
        error: jest.fn(),
        info: jest.fn()
      };
      mockThis.logger = mockLogger;

      (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string) => {
        if (param === 'returnAll') return false;
        if (param === 'quickPeriod') return 'custom';
        if (param === 'dateRange') return undefined; // Sem dateRange - linha 460
        if (param === 'filters') return {};
        if (param === 'limit') return 50;
        if (param === 'maxResults') return 100;
        return undefined;
      });

      await getResumoVendasExecute.call(mockThis, [{ json: {} }]);
      
      // Linha 460: deve logar warning quando custom sem dateRange
      expect(mockLogger.warn).toHaveBeenCalledWith(
        'Período rápido não reconhecido: custom'
      );
    });
  });

  describe('Subscription GetAll - Linha 997', () => {
    it('deve processar status como string com vírgulas para cobrir linha 997', async () => {
      (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string) => {
        if (param === 'returnAll') return false;
        if (param === 'productMode') return 'all';
        if (param === 'statusMode') return 'specific';
        if (param === 'status') return 'ACTIVE,DELAYED,CANCELED'; // String COM vírgulas - linha 997
        if (param === 'quickPeriod') return undefined;
        if (param === 'filters') return {};
        if (param === 'limit') return 50;
        if (param === 'maxResults') return 100;
        return undefined;
      });

      await subscriptionGetAllExecute.call(mockThis, [{ json: {} }]);
      
      expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
        mockThis,
        'GET',
        '/payments/api/v1/subscriptions',
        {},
        expect.objectContaining({
          status: ['ACTIVE', 'DELAYED', 'CANCELED'] // Array com split - linha 997
        })
      );
    });
  });
});