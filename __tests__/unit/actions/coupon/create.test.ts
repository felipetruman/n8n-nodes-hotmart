import { execute } from '../../../../nodes/Hotmart/v1/actions/coupon/create.operation';
import { createMockExecuteFunctions } from '../../../helpers/testHelpers';
import * as request from '../../../../nodes/Hotmart/v1/transport/request';
import { IExecuteFunctions, INodeExecutionData } from 'n8n-workflow';

// Mock dos módulos
jest.mock('../../../../nodes/Hotmart/v1/transport/request');

// Mock do console.log
global.console.log = jest.fn();

describe('Coupon - Create Operation', () => {
  let mockThis: IExecuteFunctions;
  let mockHotmartApiRequest: jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
    mockThis = createMockExecuteFunctions();
    mockThis.getNode = jest.fn().mockReturnValue({ name: 'Hotmart' });
    mockThis.continueOnFail = jest.fn().mockReturnValue(false);
    
    // Mock logger
    mockThis.logger = {
      debug: jest.fn(),
      warn: jest.fn(),
      error: jest.fn(),
      info: jest.fn(),
    };
    
    // Mock hotmartApiRequest
    mockHotmartApiRequest = request.hotmartApiRequest as jest.Mock;
  });

  describe('execute', () => {
    const testItems: INodeExecutionData[] = [{ json: {} }];

    it('should create a percentage coupon', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string, index: number, defaultValue?: any) => {
          if (param === 'productFilterMode') return 'list';
          if (param === 'product_id') return 'prod_1234567890';
          if (param === 'code') return 'DISCOUNT10';
          if (param === 'discount') return 10;
          if (param === 'options') return {};
          return defaultValue;
        });

      const mockResponse = {
        code: 'DISCOUNT10',
        discount_type: 'PERCENTAGE',
        discount_value: 10,
        expiration_date: 1735689599000
      };

      mockHotmartApiRequest.mockResolvedValueOnce(mockResponse);

      const result = await execute.call(mockThis, testItems);

      expect(mockHotmartApiRequest).toHaveBeenCalledTimes(1);
      expect(mockHotmartApiRequest).toHaveBeenCalledWith(
        'POST',
        '/products/api/v1/product/prod_1234567890/coupon',
        {
          code: 'DISCOUNT10',
          discount: 0.1,
          offer_ids: []
        }
      );

      expect(result).toEqual([[
        { json: mockResponse, pairedItem: { item: 0 } }
      ]]);
    });

    it('should create a fixed amount coupon with options', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string, index: number, defaultValue?: any) => {
          if (param === 'productFilterMode') return 'manual';
          if (param === 'product_idManual') return 'prod_abcdefghij';
          if (param === 'code') return 'FIXED50';
          if (param === 'discount') return 50;
          if (param === 'options') return {};
          return defaultValue;
        });

      const mockResponse = {
        code: 'FIXED50',
        discount_type: 'FIXED',
        discount_value: 50
      };

      mockHotmartApiRequest.mockResolvedValueOnce(mockResponse);

      await execute.call(mockThis, testItems);

      expect(mockHotmartApiRequest).toHaveBeenCalledWith(
        'POST',
        '/products/api/v1/product/prod_abcdefghij/coupon',
        {
          code: 'FIXED50',
          discount: 0.5,
          offer_ids: []
        }
      );
    });

    it('should handle errors with continueOnFail=true', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string, index: number, defaultValue?: any) => {
          if (param === 'productFilterMode') return 'list';
          if (param === 'product_id') return 'prod_1234567890';
          if (param === 'code') return 'DISCOUNT10';
          if (param === 'discount') return 10;
          if (param === 'options') return {};
          return defaultValue;
        });
      mockThis.continueOnFail = jest.fn().mockReturnValue(true);

      const error = new Error('API Error');
      mockHotmartApiRequest.mockRejectedValueOnce(error);

      const result = await execute.call(mockThis, testItems);

      expect(result).toEqual([[
        {
          json: { error: 'API Error' },
          pairedItem: { item: 0 }
        }
      ]]);
    });

    it('should throw error with continueOnFail=false', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string, index: number, defaultValue?: any) => {
          if (param === 'productFilterMode') return 'list';
          if (param === 'product_id') return 'prod_1234567890';
          if (param === 'code') return 'DISCOUNT10';
          if (param === 'discount') return 10;
          if (param === 'options') return {};
          return defaultValue;
        });
      mockThis.continueOnFail = jest.fn().mockReturnValue(false);

      const error = new Error('API Error');
      mockHotmartApiRequest.mockRejectedValueOnce(error);

      await expect(execute.call(mockThis, testItems)).rejects.toThrow('API Error');
    });

    it('should create coupon with all optional fields', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string, index: number, defaultValue?: any) => {
          if (param === 'productFilterMode') return 'manual';
          if (param === 'product_idManual') return 'prod_xyz0123456';
          if (param === 'code') return 'SPECIAL20';
          if (param === 'discount') return 20;
          if (param === 'options') return { 
            start_date: '2024-01-01T00:00:00',
            end_date: '2024-12-31T23:59:59',
            affiliate: 'affiliate@example.com',
            offer_ids: 'offer1, offer2, offer3'
          };
          return defaultValue;
        });

      const mockResponse = {
        code: 'SPECIAL20',
        discount_type: 'PERCENTAGE',
        discount_value: 20
      };

      mockHotmartApiRequest.mockResolvedValueOnce(mockResponse);

      const result = await execute.call(mockThis, testItems);

      expect(mockHotmartApiRequest).toHaveBeenCalledWith(
        'POST',
        '/products/api/v1/product/prod_xyz0123456/coupon',
        {
          code: 'SPECIAL20',
          discount: 0.2,
          start_date: 1704067200000, // 2024-01-01T00:00:00 em timestamp
          end_date: 1735689599000, // 2024-12-31T23:59:59 em timestamp
          affiliate: 'affiliate@example.com',
          offer_ids: ['offer1', 'offer2', 'offer3']
        }
      );

      expect(result).toEqual([[
        { json: mockResponse, pairedItem: { item: 0 } }
      ]]);
    });

    it('should handle empty items array', async () => {
      const emptyItems: INodeExecutionData[] = [];
      
      (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string, index: number, defaultValue?: any) => {
        if (param === 'productFilterMode') return 'list';
        if (param === 'product_id') return 'prod_empty12345';
        if (param === 'code') return 'EMPTY_TEST';
        if (param === 'discount') return 10;
        if (param === 'options') return {};
        return defaultValue;
      });

      const mockResponse = {
        code: 'EMPTY_TEST',
        discount_type: 'PERCENTAGE',
        discount_value: 10
      };

      mockHotmartApiRequest.mockResolvedValueOnce(mockResponse);

      const result = await execute.call(mockThis, emptyItems);

      expect(mockHotmartApiRequest).toHaveBeenCalledWith(
        'POST',
        '/products/api/v1/product/prod_empty12345/coupon',
        {
          code: 'EMPTY_TEST',
          discount: 0.1,
          offer_ids: []
        }
      );

      expect(result).toEqual([[
        { json: mockResponse, pairedItem: { item: 0 } }
      ]]);
    });

    it('should handle empty offer_ids string', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string, index: number, defaultValue?: any) => {
          if (param === 'productFilterMode') return 'manual';
          if (param === 'product_idManual') return 'prod_9999999999';
          if (param === 'code') return 'EMPTY_OFFERS';
          if (param === 'discount') return 15;
          if (param === 'options') return { 
            offer_ids: '   ' // empty/whitespace string
          };
          return defaultValue;
        });

      const mockResponse = {
        code: 'EMPTY_OFFERS',
        discount_type: 'PERCENTAGE',
        discount_value: 15
      };

      mockHotmartApiRequest.mockResolvedValueOnce(mockResponse);

      await execute.call(mockThis, testItems);

      expect(mockHotmartApiRequest).toHaveBeenCalledWith(
        'POST',
        '/products/api/v1/product/prod_9999999999/coupon',
        {
          code: 'EMPTY_OFFERS',
          discount: 0.15,
          offer_ids: []
        }
      );
    });

    it('should handle just some optional fields', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string, index: number, defaultValue?: any) => {
          if (param === 'productFilterMode') return 'list';
          if (param === 'product_id') return 'prod_5555555555';
          if (param === 'code') return 'PARTIAL';
          if (param === 'discount') return 25;
          if (param === 'options') return { 
            start_date: '2024-06-01T00:00:00',
            // no end_date
            affiliate: 'partner@test.com',
            // no offer_ids
          };
          return defaultValue;
        });

      const mockResponse = {
        code: 'PARTIAL',
        discount_type: 'PERCENTAGE',
        discount_value: 25
      };

      mockHotmartApiRequest.mockResolvedValueOnce(mockResponse);

      await execute.call(mockThis, testItems);

      expect(mockHotmartApiRequest).toHaveBeenCalledWith(
        'POST',
        '/products/api/v1/product/prod_5555555555/coupon',
        {
          code: 'PARTIAL',
          discount: 0.25,
          start_date: 1717200000000, // 2024-06-01T00:00:00 em timestamp
          affiliate: 'partner@test.com',
          offer_ids: []
        }
      );
    });

    it('should handle undefined response', async () => {
      const items: INodeExecutionData[] = [{ json: {} }];
      
      (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string, index: number, defaultValue?: any) => {
        if (param === 'productFilterMode') return 'list';
        if (param === 'product_id') return 'prod_undefine12';
        if (param === 'code') return 'UNDEFINED_TEST';
        if (param === 'discount') return 15;
        if (param === 'options') return {};
        return defaultValue;
      });

      // Mock retorna undefined
      mockHotmartApiRequest.mockResolvedValueOnce(undefined);

      const result = await execute.call(mockThis, items);

      expect(result).toEqual([[
        { json: {}, pairedItem: { item: 0 } }
      ]]);
    });

    describe('Discount Validation', () => {
      it('should adjust discount from 100% to 99%', async () => {
        mockThis.getNodeParameter = jest.fn()
          .mockImplementation((param: string, index: number, defaultValue?: any) => {
            if (param === 'productFilterMode') return 'manual';
            if (param === 'product_idManual') return 'prod_1234567890';
            if (param === 'code') return 'MAX_DISCOUNT';
            if (param === 'discount') return 100; // 100% não permitido
            if (param === 'options') return {};
            return defaultValue;
          });

        const mockResponse = {
          code: 'MAX_DISCOUNT',
          discount_type: 'PERCENTAGE',
          discount_value: 99
        };

        mockHotmartApiRequest.mockResolvedValueOnce(mockResponse);

        await execute.call(mockThis, testItems);

        expect(mockHotmartApiRequest).toHaveBeenCalledWith(
          'POST',
          '/products/api/v1/product/prod_1234567890/coupon',
          {
            code: 'MAX_DISCOUNT',
            discount: 0.99, // Ajustado de 1.0 para 0.99
            offer_ids: []
          }
        );
      });

      it('should adjust discount below 1% to 1%', async () => {
        mockThis.getNodeParameter = jest.fn()
          .mockImplementation((param: string, index: number, defaultValue?: any) => {
            if (param === 'productFilterMode') return 'manual';
            if (param === 'product_idManual') return 'prod_1234567890';
            if (param === 'code') return 'MIN_DISCOUNT';
            if (param === 'discount') return 0; // 0% não permitido
            if (param === 'options') return {};
            return defaultValue;
          });

        const mockResponse = {
          code: 'MIN_DISCOUNT',
          discount_type: 'PERCENTAGE',
          discount_value: 1
        };

        mockHotmartApiRequest.mockResolvedValueOnce(mockResponse);

        await execute.call(mockThis, testItems);

        expect(mockHotmartApiRequest).toHaveBeenCalledWith(
          'POST',
          '/products/api/v1/product/prod_1234567890/coupon',
          {
            code: 'MIN_DISCOUNT',
            discount: 0.01, // Ajustado de 0 para 0.01
            offer_ids: []
          }
        );
      });

      it('should validate coupon code format', async () => {
        mockThis.getNodeParameter = jest.fn()
          .mockImplementation((param: string, index: number, defaultValue?: any) => {
            if (param === 'productFilterMode') return 'manual';
            if (param === 'product_idManual') return 'prod_1234567890';
            if (param === 'code') return 'INVALID@CODE!'; // Código com caracteres inválidos
            if (param === 'discount') return 10;
            if (param === 'options') return {};
            return defaultValue;
          });

        await expect(execute.call(mockThis, testItems)).rejects.toThrow(
          'Código do cupom inválido: "INVALID@CODE!". Use apenas letras, números, hífen e underscore'
        );
      });

      it('should validate coupon code length', async () => {
        mockThis.getNodeParameter = jest.fn()
          .mockImplementation((param: string, index: number, defaultValue?: any) => {
            if (param === 'productFilterMode') return 'manual';
            if (param === 'product_idManual') return 'prod_1234567890';
            if (param === 'code') return 'THIS_IS_A_VERY_LONG_COUPON_CODE_THAT_EXCEEDS_25_CHARS';
            if (param === 'discount') return 10;
            if (param === 'options') return {};
            return defaultValue;
          });

        await expect(execute.call(mockThis, testItems)).rejects.toThrow(
          /Código do cupom muito longo.*Máximo 25 caracteres/
        );
      });

      it('should handle bad request error with helpful message', async () => {
        mockThis.getNodeParameter = jest.fn()
          .mockImplementation((param: string, index: number, defaultValue?: any) => {
            if (param === 'productFilterMode') return 'manual';
            if (param === 'product_idManual') return 'prod_1234567890';
            if (param === 'code') return 'BADREQUEST';
            if (param === 'discount') return 50;
            if (param === 'options') return {};
            return defaultValue;
          });

        const error = new Error('Bad request - please check your parameters');
        mockHotmartApiRequest.mockRejectedValueOnce(error);

        await expect(execute.call(mockThis, testItems)).rejects.toThrow(
          /Erro ao criar cupom.*Verifique se.*O código do cupom já não existe/
        );
      });
    });
  });
});