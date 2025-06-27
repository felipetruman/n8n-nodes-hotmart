// MISSÃO: ATINGIR 100% DE COBERTURA!
// Este arquivo contém testes específicos para cada linha não coberta

import { IExecuteFunctions } from 'n8n-workflow';
import { execute as getComissoesVendasExecute } from '../../n8n-hotmart/nodes/Hotmart/v1/actions/sales/getComissoesVendas.operation';
import { execute as getParticipantesVendasExecute } from '../../n8n-hotmart/nodes/Hotmart/v1/actions/sales/getParticipantesVendas.operation';
import { execute as getResumoVendasExecute } from '../../n8n-hotmart/nodes/Hotmart/v1/actions/sales/getResumoVendas.operation';
import { hotmartApiRequestTyped } from '../../n8n-hotmart/nodes/Hotmart/v1/transport/requestTyped';

jest.mock('../../n8n-hotmart/nodes/Hotmart/v1/transport/requestTyped');
const mockHotmartApiRequestTyped = hotmartApiRequestTyped as jest.MockedFunction<typeof hotmartApiRequestTyped>;

describe('Final 100% Coverage Tests', () => {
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
  });

  describe('GetComissoesVendas - Linhas 382, 420-423', () => {
    it('deve processar lastQuarter para cobrir linha 382', async () => {
      (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string) => {
        if (param === 'returnAll') return false;
        if (param === 'quickPeriod') return 'lastQuarter'; // Linha 382
        if (param === 'filters') return {};
        if (param === 'limit') return 50;
        if (param === 'maxResults') return 100;
        return undefined;
      });

      mockHotmartApiRequestTyped.mockResolvedValue({
        items: [{ transaction: 'T123' }],
        page_info: { total_results: 1 }
      });

      await getComissoesVendasExecute.call(mockThis, [{ json: {} }]);
      expect(mockHotmartApiRequestTyped).toHaveBeenCalled();
    });

    it('deve processar custom sem dateRange para cobrir linhas 420-423', async () => {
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
        if (param === 'dateRange') return undefined; // Sem dateRange - linhas 420-423
        if (param === 'filters') return {};
        if (param === 'limit') return 50;
        if (param === 'maxResults') return 100;
        return undefined;
      });

      mockHotmartApiRequestTyped.mockResolvedValue({
        items: [],
        page_info: { total_results: 0 }
      });

      await getComissoesVendasExecute.call(mockThis, [{ json: {} }]);

      // Linha 420-423: deve logar warning quando custom não é reconhecido
      expect(mockLogger.warn).toHaveBeenCalledWith(
        'Período rápido não reconhecido: custom'
      );
    });
  });

  describe('GetParticipantesVendas - Linhas 407, 429', () => {
    it('deve processar lastQuarter para cobrir linha 407', async () => {
      (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string) => {
        if (param === 'returnAll') return false;
        if (param === 'quickPeriod') return 'lastQuarter'; // Linha 407
        if (param === 'filters') return {};
        if (param === 'limit') return 50;
        if (param === 'maxResults') return 100;
        return undefined;
      });

      mockHotmartApiRequestTyped.mockResolvedValue({
        items: [{ participant: 'P123' }],
        page_info: { total_results: 1 }
      });

      await getParticipantesVendasExecute.call(mockThis, [{ json: {} }]);
      expect(mockHotmartApiRequestTyped).toHaveBeenCalled();
    });

    it('deve processar lastYear para cobrir linha 429', async () => {
      (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string) => {
        if (param === 'returnAll') return false;
        if (param === 'quickPeriod') return 'lastYear'; // Linha 429
        if (param === 'filters') return {};
        if (param === 'limit') return 50;
        if (param === 'maxResults') return 100;
        return undefined;
      });

      mockHotmartApiRequestTyped.mockResolvedValue({
        items: [],
        page_info: { total_results: 0 }
      });

      await getParticipantesVendasExecute.call(mockThis, [{ json: {} }]);
      expect(mockHotmartApiRequestTyped).toHaveBeenCalled();
    });
  });

  describe('GetResumoVendas - Linha 396', () => {
    it('deve processar lastQuarter para cobrir linha 396', async () => {
      (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string) => {
        if (param === 'returnAll') return false;
        if (param === 'quickPeriod') return 'lastQuarter'; // Linha 396
        if (param === 'filters') return {};
        if (param === 'limit') return 50;
        if (param === 'maxResults') return 100;
        return undefined;
      });

      mockHotmartApiRequestTyped.mockResolvedValue({
        items: [{ summary: 'data' }],
        page_info: { total_results: 1 }
      });

      await getResumoVendasExecute.call(mockThis, [{ json: {} }]);
      expect(mockHotmartApiRequestTyped).toHaveBeenCalled();
    });
  });
});