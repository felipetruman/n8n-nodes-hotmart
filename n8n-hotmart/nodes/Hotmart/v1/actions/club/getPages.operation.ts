import type {
  IExecuteFunctions,
  INodeExecutionData,
  INodeProperties,
  IDataObject,
} from 'n8n-workflow';
import { hotmartApiRequest } from '../../transport/request';

export const description: INodeProperties[] = [
  {
    displayName: 'Filtrar por Produto',
    name: 'productFilterMode',
    type: 'options',
    required: true,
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
    description: 'Como você deseja especificar o produto',
    displayOptions: {
      show: {
        resource: ['club'],
        operation: ['getPages'],
      },
    },
  },
  {
    displayName: 'Produto',
    name: 'product_id',
    type: 'options',
    placeholder: 'Selecione um produto da lista...',
    typeOptions: {
      loadOptionsMethod: 'getProducts',
    },
    required: true,
    default: '',
    description: 'Selecione o produto para listar as páginas',
    displayOptions: {
      show: {
        resource: ['club'],
        operation: ['getPages'],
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
    placeholder: '1234567',
    description: 'ID completo do produto',
    displayOptions: {
      show: {
        resource: ['club'],
        operation: ['getPages'],
        productFilterMode: ['manual'],
      },
    },
  },
  {
    displayName: 'ID do Módulo',
    name: 'module_id',
    type: 'string',
    required: true,
    default: '',
    placeholder: '2z7ramxejw',
    hint: 'Use a operação "Obter Módulos" para listar os IDs disponíveis',
    description: 'ID único do módulo de onde listar as páginas',
    displayOptions: {
      show: {
        resource: ['club'],
        operation: ['getPages'],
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
      const moduleId = this.getNodeParameter('module_id', i) as string;
      const productFilterMode = this.getNodeParameter('productFilterMode', i, 'all') as string;

      // Obter o product_id (obrigatório)
      const productId =
        productFilterMode === 'list'
          ? (this.getNodeParameter('product_id', i) as string)
          : (this.getNodeParameter('product_idManual', i) as string);

      const qs: { product_id: string } = {
        product_id: productId,
      };

      // Usando a API v2 conforme solicitado
      const response = await hotmartApiRequest.call(
        this,
        'GET',
        `/club/api/v2/modules/${moduleId}/pages`,
        {},
        qs
      );

      const executionData = this.helpers.constructExecutionMetaData(
        this.helpers.returnJsonArray((response as IDataObject[]) || []),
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
