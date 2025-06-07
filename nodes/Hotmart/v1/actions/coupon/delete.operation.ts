import type { IExecuteFunctions, INodeExecutionData, INodeProperties, IDataObject } from 'n8n-workflow';
import { hotmartApiRequest } from '../../transport/request';

export const description: INodeProperties[] = [
  {
    displayName: 'Notice',
    name: 'notice',
    type: 'notice',
    default: '',
    description: '⚠️ **Atenção**: Esta ação é irreversível! O cupom será permanentemente excluído e não poderá mais ser usado por seus clientes. Cupons já aplicados em vendas anteriores não serão afetados.',
    displayOptions: {
      show: {
        resource: ['coupon'],
        operation: ['delete'],
      },
    },
    typeOptions: {
      noticeType: 'danger',
    },
  },
  // === CAMPOS COM PADRÃO 3 NÍVEIS (PRIMEIRO NÍVEL) ===
  
  // 1. PRODUTO - 3 níveis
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
    required: true,
    noDataExpression: false,
    description: 'Como você deseja identificar o produto?',
    hint: 'Necessário para localizar os cupons do produto',
    displayOptions: {
      show: {
        resource: ['coupon'],
        operation: ['delete'],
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
    required: true,
    default: '',
    noDataExpression: false,
    description: 'Selecione o produto ao qual o cupom está vinculado',
    placeholder: 'Escolha um produto...',
    hint: 'Primeiro selecione o produto para listar seus cupons',
    displayOptions: {
      show: {
        resource: ['coupon'],
        operation: ['delete'],
        productFilterMode: ['list'],
      },
    },
  },
  {
    displayName: 'ID do Produto',
    name: 'product_idManual',
    type: 'string',
    required: true,
    default: '',
    noDataExpression: false,
    placeholder: 'prod_1234567890',
    description: 'ID completo do produto. Formato: prod_[10 caracteres]',
    hint: 'Use o ID exato como aparece na Hotmart',
    displayOptions: {
      show: {
        resource: ['coupon'],
        operation: ['delete'],
        productFilterMode: ['manual'],
      },
    },
    typeOptions: {
      validationRegex: '^prod_[a-zA-Z0-9]{10}$',
      validationMessage: 'Formato inválido. Use: prod_XXXXXXXXXX (10 caracteres após prod_)',
    },
  },
  
  // 2. CUPOM - 3 níveis
  {
    displayName: 'Filtrar por Cupom',
    name: 'couponFilterMode',
    type: 'options',
    options: [
      {
        name: 'Selecionar da Lista',
        value: 'list',
        description: 'Escolher um cupom específico da lista',
      },
      {
        name: 'Inserir ID do Cupom',
        value: 'manual',
        description: 'Digitar manualmente o ID do cupom',
      },
    ],
    default: 'list',
    required: true,
    noDataExpression: false,
    description: 'Como você deseja identificar o cupom?',
    hint: 'Selecione o cupom que deseja excluir permanentemente',
    displayOptions: {
      show: {
        resource: ['coupon'],
        operation: ['delete'],
      },
    },
  },
  {
    displayName: 'Cupom',
    name: 'coupon_id',
    type: 'options',
    typeOptions: {
      loadOptionsMethod: 'getCouponsByProduct',
      loadOptionsDependsOn: ['product_id', 'product_idManual'],
    },
    required: true,
    default: '',
    noDataExpression: false,
    description: 'Escolha o cupom que deseja excluir permanentemente',
    placeholder: 'Escolha um cupom...',
    hint: 'Esta lista mostra todos os cupons ativos do produto selecionado',
    displayOptions: {
      show: {
        resource: ['coupon'],
        operation: ['delete'],
        couponFilterMode: ['list'],
      },
    },
  },
  {
    displayName: 'ID do Cupom',
    name: 'coupon_idManual',
    type: 'string',
    required: true,
    default: '',
    noDataExpression: false,
    placeholder: 'Ex: abc123def456',
    description: 'ID único do cupom a ser excluído',
    hint: '⚠️ Verifique o ID antes de excluir. Esta ação não pode ser desfeita!',
    displayOptions: {
      show: {
        resource: ['coupon'],
        operation: ['delete'],
        couponFilterMode: ['manual'],
      },
    },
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
      // Processar campos com padrão 3 níveis
      const productFilterMode = this.getNodeParameter('productFilterMode', i) as string;
      let productId: string;
      
      if (productFilterMode === 'list') {
        productId = this.getNodeParameter('product_id', i) as string;
      } else {
        productId = this.getNodeParameter('product_idManual', i) as string;
        if (!productId || !/^prod_[a-zA-Z0-9]{10}$/.test(productId)) {
          throw new Error(`ID do produto inválido: "${productId}". Use formato: prod_XXXXXXXXXX`);
        }
      }
      
      const couponFilterMode = this.getNodeParameter('couponFilterMode', i) as string;
      let couponId: string;
      
      if (couponFilterMode === 'list') {
        couponId = this.getNodeParameter('coupon_id', i) as string;
      } else {
        couponId = this.getNodeParameter('coupon_idManual', i) as string;
        if (!couponId || couponId.trim() === '') {
          throw new Error('ID do cupom é obrigatório');
        }
      }

      const response = await hotmartApiRequest.call(
        this,
        'DELETE',
        `/products/api/v1/coupon/${couponId}`
      );

      const executionData = this.helpers.constructExecutionMetaData(
        this.helpers.returnJsonArray([(response as IDataObject) || {}]),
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
