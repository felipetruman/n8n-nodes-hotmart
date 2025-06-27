import { execute } from '../../../../n8n-hotmart/nodes/Hotmart/v1/actions/sales/getHistoricoVendas.operation';
import { createMockExecuteFunctions } from '../../../helpers/testHelpers';
import * as requestTyped from '../../../../n8n-hotmart/nodes/Hotmart/v1/transport/requestTyped';
import { IExecuteFunctions } from 'n8n-workflow';

// Mock dos módulos
jest.mock('../../../../n8n-hotmart/nodes/Hotmart/v1/transport/requestTyped');

describe('Sales getHistoricoVendas - Coverage Tests', () => {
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

  describe('Manual Transaction Status (linha 492)', () => {
    it('should validate transaction status format in manual mode', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            returnAll: false,
            transactionStatusMode: 'manual',
            transactionStatusManual: 'invalid-format', // lowercase com hífen
            productFilterMode: 'all',
            paymentTypeMode: 'all',
            commissionAsMode: 'all',
            filters: {},
            limit: 10,
            maxResults: 10
          };
          return params[param] !== undefined ? params[param] : '';
        });

      await expect(
        execute.call(mockThis, mockThis.getInputData())
      ).rejects.toThrow(
        'Status da transação inválido: "invalid-format". Use apenas letras maiúsculas e underscore'
      );
    });
  });

  describe('Manual Payment Type (linhas 503-505)', () => {
    it('should handle manual payment type selection', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            returnAll: false,
            paymentTypeMode: 'manual',
            paymentTypeManual: 'BOLETO',
            transactionStatusMode: 'all',
            productFilterMode: 'all',
            commissionAsMode: 'all',
            filters: {},
            limit: 10,
            maxResults: 10
          };
          return params[param] !== undefined ? params[param] : '';
        });

      const mockResponse = {
        items: [{ transaction: { id: '1' }, payment: { type: 'BOLETO' } }],
        page_info: { total_results: 1 }
      };

      mockHotmartApiRequestTyped.mockResolvedValueOnce(mockResponse);

      await execute.call(mockThis, mockThis.getInputData());

      expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
        expect.anything(),
        'GET',
        '/payments/api/v1/sales/history',
        {},
        expect.objectContaining({
          payment_type: 'BOLETO',
          max_results: 10,
        })
      );
    });

    it('should validate payment type format', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            returnAll: false,
            paymentTypeMode: 'manual',
            paymentTypeManual: 'boleto-bancario', // formato inválido
            transactionStatusMode: 'all',
            productFilterMode: 'all',
            commissionAsMode: 'all',
            filters: {},
            limit: 10,
            maxResults: 10
          };
          return params[param] !== undefined ? params[param] : '';
        });

      await expect(
        execute.call(mockThis, mockThis.getInputData())
      ).rejects.toThrow(
        'Tipo de pagamento inválido: "boleto-bancario". Use apenas letras maiúsculas e underscore'
      );
    });
  });

  describe('Manual Commission As (linhas 516-518)', () => {
    it('should handle manual commission as selection', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            returnAll: false,
            commissionAsMode: 'manual',
            commissionAsManual: 'AFFILIATE',
            transactionStatusMode: 'all',
            productFilterMode: 'all',
            paymentTypeMode: 'all',
            filters: {},
            limit: 10,
            maxResults: 10
          };
          return params[param] !== undefined ? params[param] : '';
        });

      const mockResponse = {
        items: [{ transaction: { id: '1' } }],
        page_info: { total_results: 1 }
      };

      mockHotmartApiRequestTyped.mockResolvedValueOnce(mockResponse);

      await execute.call(mockThis, mockThis.getInputData());

      expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
        expect.anything(),
        'GET',
        '/payments/api/v1/sales/history',
        {},
        expect.objectContaining({
          commission_as: 'AFFILIATE',
          max_results: 10,
        })
      );
    });
  });

  describe('Quick Period Calculation (linhas 550-565)', () => {
    it('should calculate dates for lastWeek period', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            returnAll: false,
            quickPeriod: 'lastWeek',
            productFilterMode: 'all',
            transactionStatusMode: 'all',
            paymentTypeMode: 'all',
            commissionAsMode: 'all',
            filters: {},
            limit: 10,
            maxResults: 10
          };
          return params[param] !== undefined ? params[param] : '';
        });

      const mockResponse = {
        items: [{ transaction: { id: '1' } }],
        page_info: { total_results: 1 }
      };

      mockHotmartApiRequestTyped.mockResolvedValueOnce(mockResponse);

      await execute.call(mockThis, mockThis.getInputData());

      // Verificar que as datas foram calculadas
      expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
        expect.anything(),
        'GET',
        '/payments/api/v1/sales/history',
        {},
        expect.objectContaining({
          start_date: expect.any(Number),
          end_date: expect.any(Number),
          max_results: 10,
        })
      );

      // Verificar log de debug
      expect(mockThis.logger.debug).toHaveBeenCalledWith(
        'Período rápido calculado para vendas:',
        expect.objectContaining({
          quickPeriod: 'lastWeek',
        })
      );
    });

    it('should handle unrecognized quick period', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            returnAll: false,
            quickPeriod: 'invalidPeriod',
            productFilterMode: 'all',
            transactionStatusMode: 'all',
            paymentTypeMode: 'all',
            commissionAsMode: 'all',
            filters: {},
            limit: 10,
            maxResults: 10
          };
          return params[param] !== undefined ? params[param] : '';
        });

      const mockResponse = {
        items: [{ transaction: { id: '1' } }],
        page_info: { total_results: 1 }
      };

      mockHotmartApiRequestTyped.mockResolvedValueOnce(mockResponse);

      await execute.call(mockThis, mockThis.getInputData());

      // Deve logar warning para período não reconhecido
      expect(mockThis.logger.warn).toHaveBeenCalledWith(
        'Período rápido não reconhecido: invalidPeriod'
      );
    });
  });

  describe('Manual Product ID (linhas 590-600)', () => {
    it('should handle manual product ID', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            returnAll: false,
            productFilterMode: 'manual',
            productIdManual: '9876543',
            transactionStatusMode: 'all',
            paymentTypeMode: 'all',
            commissionAsMode: 'all',
            filters: {},
            limit: 10,
            maxResults: 10
          };
          return params[param] !== undefined ? params[param] : '';
        });

      const mockResponse = {
        items: [{ transaction: { id: '1' }, product: { id: 9876543 } }],
        page_info: { total_results: 1 }
      };

      mockHotmartApiRequestTyped.mockResolvedValueOnce(mockResponse);

      await execute.call(mockThis, mockThis.getInputData());

      expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
        expect.anything(),
        'GET',
        '/payments/api/v1/sales/history',
        {},
        expect.objectContaining({
          product_id: '9876543',
          max_results: 10,
        })
      );
    });

    it('should validate product ID format', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            returnAll: false,
            productFilterMode: 'manual',
            productIdManual: 'PROD-123', // deve ser apenas números
            transactionStatusMode: 'all',
            paymentTypeMode: 'all',
            commissionAsMode: 'all',
            filters: {},
            limit: 10,
            maxResults: 10
          };
          return params[param] !== undefined ? params[param] : '';
        });

      await expect(
        execute.call(mockThis, mockThis.getInputData())
      ).rejects.toThrow(
        'ID do produto inválido: "PROD-123". Deve conter apenas números.'
      );
    });
  });
});