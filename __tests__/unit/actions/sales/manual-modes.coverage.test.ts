import { execute as executeHistorico } from '../../../../n8n-hotmart/nodes/Hotmart/v1/actions/sales/getHistoricoVendas.operation';
import { execute as executeResumo } from '../../../../n8n-hotmart/nodes/Hotmart/v1/actions/sales/getResumoVendas.operation';
import { execute as executeComissoes } from '../../../../n8n-hotmart/nodes/Hotmart/v1/actions/sales/getComissoesVendas.operation';
import { createMockExecuteFunctions } from '../../../helpers/testHelpers';
import * as requestTyped from '../../../../n8n-hotmart/nodes/Hotmart/v1/transport/requestTyped';
import { IExecuteFunctions } from 'n8n-workflow';

// Mock dos módulos
jest.mock('../../../../n8n-hotmart/nodes/Hotmart/v1/transport/requestTyped');

describe('Sales Operations - Manual Modes Coverage', () => {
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

  describe('getHistoricoVendas - Manual Modes', () => {
    it('should handle all manual modes simultaneously', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            returnAll: false,
            transactionStatusMode: 'manual',
            transactionStatusManual: 'APPROVED',
            paymentTypeMode: 'manual',
            paymentTypeManual: 'CREDIT_CARD',
            commissionAsMode: 'manual',
            commissionAsManual: 'AFFILIATE',
            productFilterMode: 'manual',
            productIdManual: '123456',
            quickPeriod: 'lastWeek',
            filters: {},
            limit: 10,
            maxResults: 10
          };
          return params[param] !== undefined ? params[param] : '';
        });

      const mockResponse = {
        items: [{ 
          transaction: { id: '1', status: 'APPROVED' },
          payment: { type: 'CREDIT_CARD' },
          commission: { as: 'AFFILIATE' },
          product: { id: 123456 }
        }],
        page_info: { total_results: 1 }
      };

      mockHotmartApiRequestTyped.mockResolvedValueOnce(mockResponse);

      const result = await executeHistorico.call(mockThis, mockThis.getInputData());

      expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
        expect.anything(),
        'GET',
        '/payments/api/v1/sales/history',
        {},
        expect.objectContaining({
          transaction_status: 'APPROVED',
          payment_type: 'CREDIT_CARD',
          commission_as: 'AFFILIATE',
          product_id: '123456',
          max_results: 10,
          start_date: expect.any(Number),
          end_date: expect.any(Number)
        })
      );

      expect(result[0].length).toBe(2); // 1 item + metadata
    });
  });

  describe('getResumoVendas - Manual Modes', () => {
    it('should handle all manual modes for summary', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            transactionStatusMode: 'manual',
            transactionStatusManual: 'COMPLETE',
            productFilterMode: 'manual',
            productIdManual: '789012',
            paymentTypeMode: 'manual',
            paymentTypeManual: 'PIX',
            quickPeriod: 'today',
            filters: {}
          };
          return params[param] !== undefined ? params[param] : '';
        });

      // Mock vazio para summary
      const mockResponse = {};

      mockHotmartApiRequestTyped.mockResolvedValueOnce(mockResponse);

      const result = await executeResumo.call(mockThis, mockThis.getInputData());

      expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
        expect.anything(),
        'GET',
        '/payments/api/v1/sales/summary',
        {},
        expect.objectContaining({
          transaction_status: 'COMPLETE',
          product_id: '789012',
          payment_type: 'PIX',
          start_date: expect.any(Number),
          end_date: expect.any(Number),
          max_results: 50
        })
      );

      expect(result[0].length).toBe(1); // apenas metadata (resposta vazia)
    });

    it('should handle invalid product ID in summary', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            transactionStatusMode: 'all',
            productFilterMode: 'manual',
            productIdManual: 'INVALID-ID',
            paymentTypeMode: 'all',
            filters: {}
          };
          return params[param] !== undefined ? params[param] : '';
        });

      const mockResponse = {};
      mockHotmartApiRequestTyped.mockResolvedValueOnce(mockResponse);

      await executeResumo.call(mockThis, mockThis.getInputData());

      // Como não há validação no código, o valor inválido é passado como string
      expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
        expect.anything(),
        'GET',
        '/payments/api/v1/sales/summary',
        {},
        expect.objectContaining({
          product_id: 'INVALID-ID'
        })
      );
    });
  });

  describe('getComissoesVendas - Manual Modes', () => {
    it('should handle commission status manual mode', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            returnAll: false,
            commissionStatusMode: 'manual',
            commissionStatusManual: 'PENDING',
            productFilterMode: 'all',
            commissionAsMode: 'all',
            quickPeriod: 'thisMonth',
            filters: {},
            limit: 10,
            maxResults: 10
          };
          return params[param] !== undefined ? params[param] : '';
        });

      const mockResponse = {
        items: [{ commission: { status: 'PENDING', value: 100 } }],
        page_info: { total_results: 1 }
      };

      mockHotmartApiRequestTyped.mockResolvedValueOnce(mockResponse);

      await executeComissoes.call(mockThis, mockThis.getInputData());

      expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
        mockThis,
        'GET',
        '/payments/api/v1/sales/commissions',
        {},
        {
          max_results: 10
        }
      );
    });

    it('should handle last30Days without sending dates', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            returnAll: false,
            commissionStatusMode: 'all',
            productFilterMode: 'all',
            commissionAsMode: 'all',
            quickPeriod: 'last30Days',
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

      await executeComissoes.call(mockThis, mockThis.getInputData());

      // Para last30Days, não deve enviar start_date e end_date
      const lastCall = mockHotmartApiRequestTyped.mock.calls[0];
      const queryParams = lastCall[4];
      
      expect(queryParams).not.toHaveProperty('start_date');
      expect(queryParams).not.toHaveProperty('end_date');
      expect(queryParams.max_results).toBe(10);
    });

    it('should handle invalid commission as format', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            returnAll: false,
            commissionStatusMode: 'all',
            productFilterMode: 'all',
            commissionAsMode: 'manual',
            commissionAsManual: 'invalid-format',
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

      await executeComissoes.call(mockThis, mockThis.getInputData());

      // Como não há validação no código, o valor inválido é passado como string
      expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
        expect.anything(),
        'GET',
        '/payments/api/v1/sales/commissions',
        {},
        expect.objectContaining({
          commission_as: 'invalid-format'
        })
      );
    });
  });

  describe('Quick Period Edge Cases', () => {
    it('should handle unrecognized quick period in getHistoricoVendas', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            returnAll: false,
            transactionStatusMode: 'all',
            paymentTypeMode: 'all',
            commissionAsMode: 'all',
            productFilterMode: 'all',
            quickPeriod: 'unknownPeriod',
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

      await executeHistorico.call(mockThis, mockThis.getInputData());

      expect(mockThis.logger.warn).toHaveBeenCalledWith(
        'Período rápido não reconhecido: unknownPeriod'
      );
    });
  });
});