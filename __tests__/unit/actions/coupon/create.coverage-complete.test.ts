import { execute } from '../../../../n8n-hotmart/nodes/Hotmart/v1/actions/coupon/create.operation';
import { createMockExecuteFunctions } from '../../../helpers/testHelpers';
import { hotmartApiRequest } from '../../../../n8n-hotmart/nodes/Hotmart/v1/transport/request';
import { IExecuteFunctions } from 'n8n-workflow';

// Mock do módulo de requisição
jest.mock('../../../../n8n-hotmart/nodes/Hotmart/v1/transport/request');

describe('Coupon create - Complete Coverage Tests', () => {
  let mockThis: IExecuteFunctions;
  const mockHotmartApiRequest = hotmartApiRequest as jest.MockedFunction<typeof hotmartApiRequest>;

  beforeEach(() => {
    jest.clearAllMocks();
    mockThis = createMockExecuteFunctions();
    mockThis.getInputData = jest.fn().mockReturnValue([{ json: {} }]);
    
    // Mock logger
    mockThis.logger = {
      debug: jest.fn(),
      error: jest.fn(),
      info: jest.fn(),
      warn: jest.fn(),
    };
  });

  describe('Validation edge cases', () => {
    it('should throw error when product ID manual is empty', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            productFilterMode: 'manual',
            product_idManual: '', // Empty ID
            code: 'TESTE123',
            discount: 20,
            options: {}
          };
          return params[param] !== undefined ? params[param] : '';
        });

      await expect(execute.call(mockThis, mockThis.getInputData())).rejects.toThrow(
        'ID do produto inválido: "". Use apenas números (ex: 1234567)'
      );
    });

    it('should throw error when product ID contains non-numeric characters', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            productFilterMode: 'manual',
            product_idManual: '123ABC', // Invalid ID
            code: 'TESTE123',
            discount: 20,
            options: {}
          };
          return params[param] !== undefined ? params[param] : '';
        });

      await expect(execute.call(mockThis, mockThis.getInputData())).rejects.toThrow(
        'ID do produto inválido: "123ABC". Use apenas números (ex: 1234567)'
      );
    });

    it('should throw error when coupon code is empty', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            productFilterMode: 'list',
            product_id: '1234567',
            code: '', // Empty code
            discount: 20,
            options: {}
          };
          return params[param] !== undefined ? params[param] : '';
        });

      await expect(execute.call(mockThis, mockThis.getInputData())).rejects.toThrow(
        'Código do cupom é obrigatório'
      );
    });

    it('should throw error when coupon code contains only spaces', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            productFilterMode: 'list',
            product_id: '1234567',
            code: '   ', // Only spaces
            discount: 20,
            options: {}
          };
          return params[param] !== undefined ? params[param] : '';
        });

      await expect(execute.call(mockThis, mockThis.getInputData())).rejects.toThrow(
        'Código do cupom é obrigatório'
      );
    });

    it('should throw error when coupon code contains special characters', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            productFilterMode: 'list',
            product_id: '1234567',
            code: 'TESTE@123', // Invalid characters
            discount: 20,
            options: {}
          };
          return params[param] !== undefined ? params[param] : '';
        });

      await expect(execute.call(mockThis, mockThis.getInputData())).rejects.toThrow(
        'Código do cupom inválido: "TESTE@123". Use apenas letras, números, hífen e underscore'
      );
    });

    it('should adjust 100% discount to 99% and log warning', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            productFilterMode: 'list',
            product_id: '1234567',
            code: 'TOTAL100',
            discount: 100, // 100% discount
            options: {}
          };
          return params[param] !== undefined ? params[param] : '';
        });

      mockHotmartApiRequest.mockResolvedValueOnce({ success: true });

      await execute.call(mockThis, mockThis.getInputData());

      // A lógica atual usa a condição > 99 primeiro, então 100% cai nesse caso
      expect(mockThis.logger?.warn).toHaveBeenCalledWith(
        'Desconto ajustado de 100 para 99% (valor máximo)'
      );

      expect(mockHotmartApiRequest).toHaveBeenCalledWith(
        'POST',
        '/products/api/v1/product/1234567/coupon',
        expect.objectContaining({
          discount: 0.99 // 99% as decimal
        })
      );
    });
  });

  describe('Logger edge cases', () => {
    it('should handle logger undefined when discount > 99', async () => {
      (mockThis as any).logger = undefined;

      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string, index: number) => {
          const params: Record<string, any> = {
            productFilterMode: 'list',
            product_id: '1234567',
            code: 'BIGDISCOUNT',
            discount: 150, // Greater than 99%
            options: {}
          };
          // Return original value for 'discount' to test the warning message
          if (param === 'discount' && index === 0) {
            return 150;
          }
          return params[param] !== undefined ? params[param] : '';
        });

      mockHotmartApiRequest.mockResolvedValueOnce({ success: true });

      await execute.call(mockThis, mockThis.getInputData());

      // Should not throw error, and discount should be adjusted to 99%
      expect(mockHotmartApiRequest).toHaveBeenCalledWith(
        'POST',
        '/products/api/v1/product/1234567/coupon',
        expect.objectContaining({
          discount: 0.99 // 99% as decimal
        })
      );
    });
    it('should handle case when logger is undefined', async () => {
      (mockThis as any).logger = undefined;

      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            productFilterMode: 'list',
            product_id: '1234567',
            code: 'TESTE123',
            discount: 0.5, // Will be adjusted to 1%
            options: {}
          };
          return params[param] !== undefined ? params[param] : '';
        });

      mockHotmartApiRequest.mockResolvedValueOnce({ success: true });

      await execute.call(mockThis, mockThis.getInputData());

      // Should not throw error
      expect(mockHotmartApiRequest).toHaveBeenCalledWith(
        'POST',
        '/products/api/v1/product/1234567/coupon',
        expect.objectContaining({
          discount: 0.01 // 1% as decimal
        })
      );
    });
  });

  describe('Error handling edge cases', () => {
    it('should handle error message being undefined', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            productFilterMode: 'list',
            product_id: '1234567',
            code: 'TESTE123',
            discount: 20,
            options: {}
          };
          return params[param] !== undefined ? params[param] : '';
        });

      const error = new Error();
      error.message = undefined as any;
      mockHotmartApiRequest.mockRejectedValueOnce(error);

      await expect(execute.call(mockThis, mockThis.getInputData())).rejects.toThrow();
    });

    it('should handle continueOnFail for Bad request errors', async () => {
      mockThis.continueOnFail = jest.fn().mockReturnValue(true);
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            productFilterMode: 'list',
            product_id: '1234567',
            code: 'EXISTING_CODE',
            discount: 20,
            options: {}
          };
          return params[param] !== undefined ? params[param] : '';
        });

      mockHotmartApiRequest.mockRejectedValueOnce(new Error('Bad request: Coupon already exists'));

      const result = await execute.call(mockThis, mockThis.getInputData());

      expect(result[0]).toHaveLength(1);
      expect(result[0][0].json.error).toContain('Erro ao criar cupom');
      expect(result[0][0].json.error).toContain('Verifique se');
    });

    it('should handle continueOnFail for general errors', async () => {
      mockThis.continueOnFail = jest.fn().mockReturnValue(true);
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            productFilterMode: 'list',
            product_id: '1234567',
            code: 'TESTE123',
            discount: 20,
            options: {}
          };
          return params[param] !== undefined ? params[param] : '';
        });

      mockHotmartApiRequest.mockRejectedValueOnce(new Error('Network error'));

      const result = await execute.call(mockThis, mockThis.getInputData());

      expect(result[0]).toHaveLength(1);
      expect(result[0][0].json.error).toBe('Network error');
    });

    it('should throw custom error for Bad request when continueOnFail is false', async () => {
      mockThis.continueOnFail = jest.fn().mockReturnValue(false);
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            productFilterMode: 'list',
            product_id: '1234567',
            code: 'EXISTING_CODE',
            discount: 20,
            options: {}
          };
          return params[param] !== undefined ? params[param] : '';
        });

      mockHotmartApiRequest.mockRejectedValueOnce(new Error('Bad request: Coupon already exists'));

      await expect(execute.call(mockThis, mockThis.getInputData())).rejects.toThrow(
        'Erro ao criar cupom'
      );
    });
  });

  describe('Discount adjustments', () => {
    it('should specifically handle 100% discount case', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string, index: number) => {
          const params: Record<string, any> = {
            productFilterMode: 'list',
            product_id: '1234567',
            code: 'FULL100',
            discount: 100, // Exactly 100%
            options: {}
          };
          // Return original value for 'discount' to test the warning message
          if (param === 'discount' && index === 0) {
            return 100;
          }
          return params[param] !== undefined ? params[param] : '';
        });

      // Mock para simular que o desconto não é > 99 mas === 100
      // Precisamos testar o branch específico do else if (discountPercentage === 100)
      let capturedDiscountValue = 0;
      mockHotmartApiRequest.mockImplementation(async (method: string, endpoint: string, body: any) => {
        capturedDiscountValue = body.discount;
        // Vamos verificar se o valor foi ajustado antes de chegar aqui
        return { success: true };
      });

      await execute.call(mockThis, mockThis.getInputData());

      // Como 100 > 99, ele cai no primeiro if, não no else if
      // Vamos verificar se o desconto foi ajustado para 99%
      expect(capturedDiscountValue).toBe(0.99);
    });
    it('should adjust discount less than 1% to 1%', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string, index: number) => {
          const params: Record<string, any> = {
            productFilterMode: 'list',
            product_id: '1234567',
            code: 'MINIMAL',
            discount: 0.5, // Less than 1%
            options: {}
          };
          // Return original value for 'discount' to test the warning message
          if (param === 'discount' && index === 0) {
            return 0.5;
          }
          return params[param] !== undefined ? params[param] : '';
        });

      mockHotmartApiRequest.mockResolvedValueOnce({ success: true });

      await execute.call(mockThis, mockThis.getInputData());

      expect(mockThis.logger?.warn).toHaveBeenCalledWith(
        'Desconto ajustado de 0.5 para 1% (valor mínimo)'
      );

      expect(mockHotmartApiRequest).toHaveBeenCalledWith(
        'POST',
        '/products/api/v1/product/1234567/coupon',
        expect.objectContaining({
          discount: 0.01 // 1% as decimal
        })
      );
    });

    it('should adjust discount greater than 99% to 99%', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string, index: number) => {
          const params: Record<string, any> = {
            productFilterMode: 'list',
            product_id: '1234567',
            code: 'MAXIMAL',
            discount: 150, // Greater than 99%
            options: {}
          };
          // Return original value for 'discount' to test the warning message
          if (param === 'discount' && index === 0) {
            return 150;
          }
          return params[param] !== undefined ? params[param] : '';
        });

      mockHotmartApiRequest.mockResolvedValueOnce({ success: true });

      await execute.call(mockThis, mockThis.getInputData());

      expect(mockThis.logger?.warn).toHaveBeenCalledWith(
        'Desconto ajustado de 150 para 99% (valor máximo)'
      );

      expect(mockHotmartApiRequest).toHaveBeenCalledWith(
        'POST',
        '/products/api/v1/product/1234567/coupon',
        expect.objectContaining({
          discount: 0.99 // 99% as decimal
        })
      );
    });
  });
});