import type { IExecuteFunctions, INodeExecutionData, INodeProperties } from 'n8n-workflow';
import {
  returnAllOption,
  limitOption,
  maxResultsOption,
  customResponseField,
} from '../common.descriptions';
import type { CouponQueryParams, CouponItem } from '../../types';
import { buildQueryParams, addCustomResponseToQuery } from '../../helpers/queryBuilder';
import { handlePagination } from '../../helpers/paginationHandler';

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
    placeholder: '1234567',
    description: 'ID completo do produto',
    hint: 'Use o ID exato como aparece na Hotmart',
    displayOptions: {
      show: {
        resource: ['coupon'],
        operation: ['get'],
        productFilterMode: ['manual'],
      },
    },
    typeOptions: {
      validationRegex: '^[0-9]+$',
      validationMessage: 'Formato inválido. Use apenas números (ex: 1234567)',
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
        placeholder: 'PROMO2024, DESCONTO20',
        description:
          'Buscar cupom por código exato. Útil para verificar se um cupom específico existe',
        hint: 'Digite o código exato do cupom. A busca é sensível a maiúsculas/minúsculas',
      },
      customResponseField,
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
      // Processar campo com padrão 3 níveis
      const productFilterMode = this.getNodeParameter('productFilterMode', i, 'all') as string;
      let productId: string | undefined;

      if (productFilterMode === 'list') {
        productId = this.getNodeParameter('product_id', i) as string;
      } else if (productFilterMode === 'manual') {
        productId = this.getNodeParameter('product_idManual', i) as string;
      }
      const filters = this.getNodeParameter('filters', i, {}) as {
        code?: string;
        customResponse?: string;
      };

      // Usar a utility - campo já está com nome correto
      const qs = buildQueryParams(filters) as CouponQueryParams;

      // Usar a função genérica de paginação
      const limit = this.getNodeParameter('limit', i, 50) as number | string;
      const maxResultsParam = this.getNodeParameter('maxResults', i, 100) as number | string;

      // Endpoint dinâmico baseado no productId
      const endpoint = productId
        ? `/products/api/v1/coupon/product/${productId}`
        : '/products/api/v1/coupon';

      // Adicionar Custom Response se especificado
      addCustomResponseToQuery(qs, filters?.customResponse, this.logger);

      const executionData = await handlePagination<CouponItem>({
        executeFn: this,
        itemIndex: i,
        apiUrl: endpoint,
        queryParams: qs,
        returnAll,
        limit,
        maxResults: maxResultsParam,
        // Função para formatar cupons
        formatItem: (item: CouponItem) => {
          const formatted = { ...item };
          if (formatted.discount) {
            formatted.discount_percentage = `${(formatted.discount * 100).toFixed(0)}%`;
          }
          if (formatted.coupon_code && formatted.discount) {
            formatted.coupon_info = `${formatted.coupon_code} - ${(formatted.discount * 100).toFixed(0)}% (${formatted.status || 'unknown'})`;
          }
          return formatted;
        },
      });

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
