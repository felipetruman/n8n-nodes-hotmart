import { getProducts, getSubscriptionProducts, getEventProducts, getCouponsByProduct } from '../../../n8n-hotmart/nodes/Hotmart/v1/methods/loadOptions';

describe('loadOptions Error Coverage', () => {
  describe('getProducts - error handling', () => {
    it('deve retornar erro quando não houver logger e falhar a requisição', async function() {
      const mockThis = {
        logger: undefined, // Sem logger para testar branch
        helpers: {
          httpRequestWithAuthentication: jest.fn().mockRejectedValue(new Error('Network error'))
        }
      };

      const result = await getProducts.call(mockThis as any);
      
      expect(result).toHaveLength(1);
      expect(result[0].name).toContain('[ERRO N/A] Network error');
      expect(result[0].value).toBe('erro');
    });

    it('deve processar erro com response data', async function() {
      const mockThis = {
        logger: { 
          error: jest.fn(),
          info: jest.fn()
        },
        helpers: {
          httpRequestWithAuthentication: jest.fn().mockRejectedValue({
            response: {
              data: { message: 'API Error' },
              status: 400
            }
          })
        }
      };

      const result = await getProducts.call(mockThis as any);
      
      expect(result).toHaveLength(1);
      expect(result[0].name).toBe('[ERRO 400] API Error');
      expect(mockThis.logger.error).toHaveBeenCalledWith(
        'Erro ao buscar produtos Hotmart',
        expect.objectContaining({
          error: 'API Error',
          statusCode: 400
        })
      );
    });

    it('deve adicionar mensagem quando não houver produtos (resposta vazia)', async function() {
      const mockThis = {
        logger: { info: jest.fn() },
        helpers: {
          httpRequestWithAuthentication: jest.fn().mockResolvedValue({})
        }
      };

      const result = await getProducts.call(mockThis as any);
      
      expect(result).toHaveLength(1);
      expect(result[0].name).toBe('[INFO] Nenhum produto encontrado');
      expect(result[0].value).toBe('');
    });

    it('deve adicionar mensagem quando items não for array', async function() {
      const mockThis = {
        logger: { info: jest.fn() },
        helpers: {
          httpRequestWithAuthentication: jest.fn().mockResolvedValue({
            items: null
          })
        }
      };

      const result = await getProducts.call(mockThis as any);
      
      expect(result).toHaveLength(1);
      expect(result[0].name).toBe('[INFO] Nenhum produto encontrado');
    });
  });

  describe('getSubscriptionProducts - error branches', () => {
    it('deve processar erro sem logger', async function() {
      const mockThis = {
        logger: undefined,
        helpers: {
          httpRequestWithAuthentication: jest.fn().mockRejectedValue({
            message: 'Connection failed'
          })
        }
      };

      const result = await getSubscriptionProducts.call(mockThis as any);
      
      expect(result).toHaveLength(1);
      expect(result[0].name).toContain('Connection failed');
    });

    it('deve processar produtos sem is_subscription', async function() {
      const mockThis = {
        logger: { info: jest.fn() },
        helpers: {
          httpRequestWithAuthentication: jest.fn().mockResolvedValue({
            items: [
              { id: '123', name: 'Produto Normal', is_subscription: false },
              { id: '456', name: 'Outro Produto' } // sem is_subscription
            ]
          })
        }
      };

      const result = await getSubscriptionProducts.call(mockThis as any);
      
      expect(result).toHaveLength(1);
      expect(result[0].name).toBe('[INFO] Nenhum produto de assinatura encontrado');
    });
  });

  describe('getEventProducts - edge cases', () => {
    it('deve adicionar mensagem quando já houver erro', async function() {
      const mockThis = {
        logger: { error: jest.fn() },
        helpers: {
          httpRequestWithAuthentication: jest.fn().mockRejectedValue(new Error('API Down'))
        }
      };

      const result = await getEventProducts.call(mockThis as any);
      
      expect(result).toHaveLength(2);
      expect(result[0].name).toBe('[ERRO] Não foi possível buscar eventos');
      expect(result[1].name).toBe('Nenhum evento (ETICKET) encontrado');
    });
  });

  describe('getCouponsByProduct - branch coverage', () => {
    it('deve retornar array vazio quando nenhum cupom for encontrado', async function() {
      const mockThis = {
        logger: { error: jest.fn() },
        getCurrentNodeParameter: jest.fn().mockReturnValue('123'),
        helpers: {
          httpRequestWithAuthentication: jest.fn().mockResolvedValue({
            items: null
          })
        }
      };

      const result = await getCouponsByProduct.call(mockThis as any);
      
      expect(result).toHaveLength(1);
      expect(result[0].name).toBe('Nenhum cupom encontrado');
    });

    it('deve processar cupom sem discount', async function() {
      const mockThis = {
        logger: { error: jest.fn() },
        getCurrentNodeParameter: jest.fn().mockReturnValue('123'),
        helpers: {
          httpRequestWithAuthentication: jest.fn().mockResolvedValue({
            items: [{
              id: '456',
              coupon_code: 'TEST',
              discount: null,
              status: null
            }]
          })
        }
      };

      const result = await getCouponsByProduct.call(mockThis as any);
      
      expect(result).toHaveLength(1);
      expect(result[0].name).toBe('TEST -  (unknown)');
    });
  });
});
