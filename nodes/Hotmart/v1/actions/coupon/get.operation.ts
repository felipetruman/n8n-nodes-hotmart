import type { IExecuteFunctions, INodeExecutionData, INodeProperties } from 'n8n-workflow';
import { hotmartApiRequest } from '../../transport/request';
import { hotmartApiRequestTyped } from '../../transport/requestTyped';
import { returnAllOption, limitOption, maxResultsOption } from '../common.descriptions';
import type { CouponQueryParams, CouponItem, CouponListResponse } from '../../types';
import { buildQueryParams } from '../../helpers/queryBuilder';

export const description: INodeProperties[] = [
  {
    ...returnAllOption,
    displayOptions: {
      show: {
        resource: ['coupon'],
        operation: ['get'],
      },
    },
  },
  {
    ...limitOption,
    displayOptions: {
      show: {
        resource: ['coupon'],
        operation: ['get'],
        returnAll: [false],
      },
    },
  },
  {
    ...maxResultsOption,
    displayOptions: {
      show: {
        resource: ['coupon'],
        operation: ['get'],
      },
    },
  },
  
  // === CAMPO COM PADRÃO 3 NÍVEIS (PRIMEIRO NÍVEL) ===
  
  // PRODUTO - 3 níveis
  {
    displayName: 'Filtrar por Produto',
    name: 'productFilterMode',
    type: 'options',
    options: [
      {
        name: 'Selecionar da Lista',
        value: 'list',
        description: 'Escolher um produto específico da lista',
      },
      {
        name: 'Inserir ID do Produto',
        value: 'manual',
        description: 'Digitar manualmente o ID do produto',
      },
    ],
    default: 'list',
    noDataExpression: false,
    description: 'Como você deseja filtrar os cupons por produto?',
    hint: 'Veja cupons de um produto específico ou de todos',
    displayOptions: {
      show: {
        resource: ['coupon'],
        operation: ['get'],
      },
    },
  },
  {
    displayName: 'Produto',
    name: 'product_id',
    type: 'options',
    typeOptions: {
      loadOptionsMethod: 'getProducts',
    },
    default: '',
    noDataExpression: false,
    description: 'Selecione o produto para listar seus cupons',
    placeholder: 'Escolha um produto...',
    hint: 'Veja todos os cupons ativos e inativos do produto',
    displayOptions: {
      show: {
        resource: ['coupon'],
        operation: ['get'],
        productFilterMode: ['list'],
      },
    },
  },
  {
    displayName: 'ID do Produto',
    name: 'product_idManual',
    type: 'string',
    default: '',
    noDataExpression: false,
    placeholder: 'prod_1234567890',
    description: 'ID completo do produto. Formato: prod_[10 caracteres]',
    hint: 'Use o ID exato como aparece na Hotmart',
    displayOptions: {
      show: {
        resource: ['coupon'],
        operation: ['get'],
        productFilterMode: ['manual'],
      },
    },
    typeOptions: {
      validationRegex: '^prod_[a-zA-Z0-9]{10}$',
      validationMessage: 'Formato inválido. Use: prod_XXXXXXXXXX (10 caracteres após prod_)',
    },
  },
  {
    displayName: 'Filtros',
    name: 'filters',
    type: 'collection',
    placeholder: 'Adicionar Filtro',
    default: {},
    description: 'Filtros opcionais para refinar a busca de cupons',
    displayOptions: {
      show: {
        resource: ['coupon'],
        operation: ['get'],
      },
    },
    options: [
      {
        displayName: 'Código do Cupom',
        name: 'code',
        type: 'string',
        default: '',
        placeholder: 'Ex: PROMO2024, DESCONTO20',
        description: 'Buscar cupom por código exato. Útil para verificar se um cupom específico existe',
        hint: 'Digite o código exato do cupom. A busca é sensível a maiúsculas/minúsculas',
      },
    ],
  },
];

export const execute = async function (
  this: IExecuteFunctions,
  items: INodeExecutionData[]
): Promise<INodeExecutionData[][]> {
  const returnData: INodeExecutionData[] = [];

  // Se não houver itens de entrada (comum quando usado via AI/MCP), cria um item vazio
  const itemsToProcess = items.length === 0 ? [{ json: {} }] : items;

  for (let i = 0; i < itemsToProcess.length; i++) {
    try {
      const returnAll = this.getNodeParameter('returnAll', i, false) as boolean;
      const maxResults = this.getNodeParameter('maxResults', i, 50) as number;
      // Processar campo com padrão 3 níveis
      const productFilterMode = this.getNodeParameter('productFilterMode', i, 'all') as string;
      let productId: string | undefined;
      
      if (productFilterMode === 'list') {
        productId = this.getNodeParameter('product_id', i) as string;
      } else if (productFilterMode === 'manual') {
        productId = this.getNodeParameter('product_idManual', i) as string;
        if (productId && !/^prod_[a-zA-Z0-9]{10}$/.test(productId)) {
          throw new Error(`ID do produto inválido: "${productId}". Use formato: prod_XXXXXXXXXX`);
        }
      }
      const filters = this.getNodeParameter('filters', i, {}) as {
        code?: string;
      };

      // Usar a utility - campo já está com nome correto
      const qs = buildQueryParams(filters) as CouponQueryParams;

      let responseData;

      if (returnAll) {
        // Implementação manual da paginação para a API de cupons
        const allItems: CouponItem[] = [];
        let nextPageToken: string | undefined = undefined;

        do {
          const currentQs: CouponQueryParams = {
            ...qs,
            max_results: maxResults,
            ...(nextPageToken && { page_token: nextPageToken }),
          };

          const endpoint = productId 
            ? `/products/api/v1/coupon/product/${productId}`
            : '/products/api/v1/coupon';
            
          const pageResponse = await hotmartApiRequestTyped<CouponListResponse>(
            this,
            'GET',
            endpoint,
            {},
            currentQs
          );

          if (pageResponse.items && Array.isArray(pageResponse.items)) {
            allItems.push(...pageResponse.items);
          }

          nextPageToken = pageResponse.page_info?.next_page_token;

          if (nextPageToken) {
            await new Promise((resolve) => {
              Promise.resolve().then(resolve);
            });
          }
        } while (nextPageToken);

        responseData = { items: allItems };
      } else {
        const limit = this.getNodeParameter('limit', i, 50) as number;
        qs.max_results = limit;
        const endpoint = productId 
          ? `/products/api/v1/coupon/product/${productId}`
          : '/products/api/v1/coupon';
          
        responseData = await hotmartApiRequest.call(
          this,
          'GET',
          endpoint,
          {},
          qs
        );
      }

      // Adicionar informações visuais amigáveis para cada cupom
      const responseWithItems = responseData as { items?: CouponItem[] };
      if (responseWithItems && responseWithItems.items && Array.isArray(responseWithItems.items)) {
        responseWithItems.items.forEach((item: CouponItem) => {
          if (item.discount) {
            item.discount_percentage = `${(item.discount * 100).toFixed(0)}%`;
          }
          if (item.coupon_code && item.discount) {
            item.coupon_info = `${item.coupon_code} - ${(item.discount * 100).toFixed(0)}% (${item.status || 'unknown'})`;
          }
        });
      }

      const executionData = this.helpers.constructExecutionMetaData(
        this.helpers.returnJsonArray(responseWithItems.items || []),
        { itemData: { item: i } }
      );

      returnData.push(...executionData);
    } catch (error) {
      if (this.continueOnFail()) {
        returnData.push({ json: { error: (error as Error).message }, pairedItem: { item: i } });
        continue;
      }
      throw error;
    }
  }

  return [returnData];
};
