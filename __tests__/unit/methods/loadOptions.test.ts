import { getProducts, getEventProducts, getCouponsByProduct, getSubscriptionProducts } from '../../../n8n-hotmart/nodes/Hotmart/v1/methods/loadOptions';
import { ILoadOptionsFunctions } from 'n8n-workflow';

describe('LoadOptions Methods', () => {
  let mockThis: ILoadOptionsFunctions;

  beforeEach(() => {
    mockThis = {
      helpers: {
        httpRequestWithAuthentication: {
          call: jest.fn(),
        },
      },
      logger: {
        error: jest.fn(),
        debug: jest.fn(),
        info: jest.fn(),
        warn: jest.fn(),
      },
      getCurrentNodeParameter: jest.fn(),
    } as unknown as ILoadOptionsFunctions;
  });

  describe('getProducts', () => {
    it('deve retornar produtos com sucesso', async () => {
      const mockResponse = {
        items: [
          { id: 'prod1', name: 'Produto 1' },
          { id: 'prod2', name: 'Produto 2' },
        ],
      };

      (mockThis.helpers.httpRequestWithAuthentication.call as jest.Mock).mockResolvedValue(mockResponse);

      const result = await getProducts.call(mockThis);

      expect(result).toHaveLength(2);
      expect(result[0]).toEqual({
        name: 'prod1 - Produto 1 (Status Desconhecido)',
        value: 'prod1',
      });
      expect(result[1]).toEqual({
        name: 'prod2 - Produto 2 (Status Desconhecido)',
        value: 'prod2',
      });
    });

    it('deve tratar erro e retornar opção de erro', async () => {
      (mockThis.helpers.httpRequestWithAuthentication.call as jest.Mock).mockRejectedValue(
        new Error('API Error')
      );

      const result = await getProducts.call(mockThis);

      expect(result).toHaveLength(1);
      expect(result[0]).toEqual({
        name: '[ERRO N/A] API Error',
        value: 'erro',
      });
      expect(mockThis.logger.error).toHaveBeenCalledWith(
        'Erro ao buscar produtos Hotmart',
        expect.objectContaining({
          error: 'API Error',
          statusCode: 'N/A',
          endpoint: 'https://developers.hotmart.com/products/api/v1/products'
        })
      );
    });

    it('deve tratar resposta sem items', async () => {
      (mockThis.helpers.httpRequestWithAuthentication.call as jest.Mock).mockResolvedValue({});

      const result = await getProducts.call(mockThis);

      expect(result).toHaveLength(1);
      expect(result[0]).toEqual({
        name: '[INFO] Nenhum produto encontrado',
        value: '',
      });
    });

    it('deve tratar resposta com items não array', async () => {
      (mockThis.helpers.httpRequestWithAuthentication.call as jest.Mock).mockResolvedValue({
        items: 'not-an-array',
      });

      const result = await getProducts.call(mockThis);

      expect(result).toHaveLength(1);
      expect(result[0]).toEqual({
        name: '[INFO] Nenhum produto encontrado',
        value: '',
      });
    });
  });

  describe('getEventProducts', () => {
    it('deve retornar eventos com sucesso', async () => {
      const mockResponse = {
        items: [
          { id: 'event1', name: 'Evento 1' },
          { id: 'event2', name: 'Evento 2' },
        ],
      };

      (mockThis.helpers.httpRequestWithAuthentication.call as jest.Mock).mockResolvedValue(mockResponse);

      const result = await getEventProducts.call(mockThis);

      expect(result).toHaveLength(2);
      expect(result[0]).toEqual({
        name: 'event1 - Evento 1 (Status Desconhecido)',
        value: 'event1',
      });

      expect(mockThis.helpers.httpRequestWithAuthentication.call).toHaveBeenCalledWith(
        mockThis,
        'hotmartOAuth2Api',
        {
          method: 'GET',
          url: 'https://developers.hotmart.com/products/api/v1/products',
          qs: { max_results: 100, format: 'ETICKET' },
        }
      );
    });

    it('deve retornar mensagem quando não há eventos', async () => {
      (mockThis.helpers.httpRequestWithAuthentication.call as jest.Mock).mockResolvedValue({
        items: [],
      });

      const result = await getEventProducts.call(mockThis);

      expect(result).toHaveLength(1);
      expect(result[0]).toEqual({
        name: 'Nenhum evento (ETICKET) encontrado',
        value: '',
      });
    });

    it('deve tratar erro e adicionar mensagem de evento não encontrado', async () => {
      (mockThis.helpers.httpRequestWithAuthentication.call as jest.Mock).mockRejectedValue(
        new Error('API Error')
      );

      const result = await getEventProducts.call(mockThis);

      expect(result).toHaveLength(2);
      expect(result[0]).toEqual({
        name: '[ERRO] Não foi possível buscar eventos',
        value: 'erro',
      });
      expect(result[1]).toEqual({
        name: 'Nenhum evento (ETICKET) encontrado',
        value: '',
      });
    });
  });

  describe('getCouponsByProduct', () => {
    it('deve retornar cupons para um produto específico', async () => {
      (mockThis.getCurrentNodeParameter as jest.Mock).mockReturnValue('product123');

      const mockResponse = {
        items: [
          {
            id: 'coupon1',
            coupon_code: 'DESC10',
            discount: 0.1,
            status: 'ACTIVE',
          },
          {
            id: 'coupon2',
            coupon_code: 'DESC20',
            discount: 0.2,
            status: 'INACTIVE',
          },
        ],
      };

      (mockThis.helpers.httpRequestWithAuthentication.call as jest.Mock).mockResolvedValue(mockResponse);

      const result = await getCouponsByProduct.call(mockThis);

      expect(result).toHaveLength(2);
      expect(result[0]).toEqual({
        name: 'DESC10 - 10% (ACTIVE)',
        value: 'coupon1',
        description: 'ID: coupon1',
      });
      expect(result[1]).toEqual({
        name: 'DESC20 - 20% (INACTIVE)',
        value: 'coupon2',
        description: 'ID: coupon2',
      });
    });

    it('deve retornar mensagem quando produto não está selecionado', async () => {
      (mockThis.getCurrentNodeParameter as jest.Mock).mockReturnValue('');

      const result = await getCouponsByProduct.call(mockThis);

      expect(result).toHaveLength(1);
      expect(result[0]).toEqual({
        name: 'Selecione um produto primeiro',
        value: '',
      });
    });

    it('deve retornar mensagem quando não há cupons', async () => {
      (mockThis.getCurrentNodeParameter as jest.Mock).mockReturnValue('product123');

      (mockThis.helpers.httpRequestWithAuthentication.call as jest.Mock).mockResolvedValue({
        items: [],
      });

      const result = await getCouponsByProduct.call(mockThis);

      expect(result).toHaveLength(1);
      expect(result[0]).toEqual({
        name: 'Nenhum cupom encontrado para este produto',
        value: '',
      });
    });

    it('deve tratar cupons sem desconto', async () => {
      (mockThis.getCurrentNodeParameter as jest.Mock).mockReturnValue('product123');

      const mockResponse = {
        items: [
          {
            id: 'coupon1',
            coupon_code: 'FREE',
            status: 'ACTIVE',
          },
        ],
      };

      (mockThis.helpers.httpRequestWithAuthentication.call as jest.Mock).mockResolvedValue(mockResponse);

      const result = await getCouponsByProduct.call(mockThis);

      expect(result).toHaveLength(1);
      expect(result[0]).toEqual({
        name: 'FREE -  (ACTIVE)',
        value: 'coupon1',
        description: 'ID: coupon1',
      });
    });

    it('deve tratar erro na API', async () => {
      (mockThis.getCurrentNodeParameter as jest.Mock).mockReturnValue('product123');

      (mockThis.helpers.httpRequestWithAuthentication.call as jest.Mock).mockRejectedValue(
        new Error('API Error')
      );

      const result = await getCouponsByProduct.call(mockThis);

      expect(result).toHaveLength(1);
      expect(result[0]).toEqual({
        name: '[ERRO] Não foi possível buscar cupons',
        value: 'erro',
      });
      expect(mockThis.logger.error).toHaveBeenCalled();
    });

    it('deve retornar mensagem padrão quando não há items na resposta', async () => {
      (mockThis.getCurrentNodeParameter as jest.Mock).mockReturnValue('product123');

      (mockThis.helpers.httpRequestWithAuthentication.call as jest.Mock).mockResolvedValue({});

      const result = await getCouponsByProduct.call(mockThis);

      expect(result).toHaveLength(1);
      expect(result[0]).toEqual({
        name: 'Nenhum cupom encontrado',
        value: '',
      });
    });

    it('deve tratar cupons sem status definido', async () => {
      (mockThis.getCurrentNodeParameter as jest.Mock).mockReturnValue('product123');

      const mockResponse = {
        items: [
          {
            id: 'coupon1',
            coupon_code: 'NOSTATUS',
            discount: 0.15,
            // status não definido
          },
          {
            id: 'coupon2',
            coupon_code: 'NULLSTATUS',
            discount: 0.25,
            status: null,
          },
        ],
      };

      (mockThis.helpers.httpRequestWithAuthentication.call as jest.Mock).mockResolvedValue(mockResponse);

      const result = await getCouponsByProduct.call(mockThis);

      expect(result).toHaveLength(2);
      expect(result[0]).toEqual({
        name: 'NOSTATUS - 15% (unknown)',
        value: 'coupon1',
        description: 'ID: coupon1',
      });
      expect(result[1]).toEqual({
        name: 'NULLSTATUS - 25% (unknown)',
        value: 'coupon2',
        description: 'ID: coupon2',
      });
    });

    it('deve processar produtos de assinatura com status desconhecido', async () => {
      mockThis.getNodeParameter = jest.fn().mockReturnValue('');
      
      const mockResponse = {
        items: [
          {
            id: 'prod123',
            name: 'Produto Teste',
            is_subscription: true,
            status: 'WEIRD_STATUS' // Status não mapeado
          },
          {
            id: 'prod456',
            name: 'Outro Produto',
            is_subscription: true,
            // Sem status
          }
        ]
      };

      (mockThis.helpers.httpRequestWithAuthentication.call as jest.Mock).mockResolvedValue(mockResponse);

      const result = await getSubscriptionProducts.call(mockThis);

      expect(result).toContainEqual({
        name: 'prod123 - Produto Teste (WEIRD_STATUS)',
        value: 'prod123'
      });
      expect(result).toContainEqual({
        name: 'prod456 - Outro Produto (Status Desconhecido)',
        value: 'prod456'
      });
    });

    it('deve logar erro ao buscar produtos', async () => {
      mockThis.getNodeParameter = jest.fn().mockReturnValue('');
      mockThis.logger = {
        error: jest.fn(),
        debug: jest.fn(),
        warn: jest.fn(),
        info: jest.fn()
      };
      
      const error = new Error('API Error');
      (error as any).response = {
        status: 500,
        data: { message: 'Internal Server Error' }
      };
      
      (mockThis.helpers.httpRequestWithAuthentication.call as jest.Mock).mockRejectedValue(error);

      const result = await getSubscriptionProducts.call(mockThis);
      
      // A função retorna uma mensagem de erro ao invés de lançar
      expect(result).toEqual([{
        name: '[ERRO 500] Internal Server Error',
        value: 'erro'
      }]);
      
      expect(mockThis.logger.error).toHaveBeenCalledWith(
        'Erro ao buscar produtos de assinatura Hotmart',
        expect.objectContaining({
          error: 'Internal Server Error',
          statusCode: 500
        })
      );
    });
  });
});