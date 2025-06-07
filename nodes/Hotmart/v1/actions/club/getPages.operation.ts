import type { IExecuteFunctions, INodeExecutionData, INodeProperties, IDataObject } from 'n8n-workflow';
import { hotmartApiRequest } from '../../transport/request';

export const description: INodeProperties[] = [
  {
    displayName: 'Notice',
    name: 'notice',
    type: 'notice',
    default: '',
    description: 'Esta operação lista todas as páginas (aulas/conteúdos) dentro de um módulo específico. Páginas são os conteúdos individuais dentro de cada módulo.',
    displayOptions: {
      show: {
        resource: ['club'],
        operation: ['getPages'],
      },
    },
    typeOptions: {
      noticeType: 'info',
    },
  },
  // === CAMPO COM PADRÃO 3 NÍVEIS (PRIMEIRO NÍVEL) ===
  
  // SUBDOMÍNIO - Apenas entrada manual (não há endpoint para listar subdomínios)
  {
    displayName: 'Subdomínio',
    name: 'subdomain',
    type: 'string',
    required: true,
    default: '',
    noDataExpression: false,
    placeholder: 'meuclub',
    description: 'Subdomínio do Club (sem .club.hotmart.com)',
    hint: 'Digite apenas o subdomínio. Não há endpoint na API para listar subdomínios disponíveis.',
    displayOptions: {
      show: {
        resource: ['club'],
        operation: ['getPages'],
      },
    },
  },
  {
    displayName: 'Filtrar por Produto',
    name: 'productFilterMode',
    type: 'options',
    options: [
      {
        name: 'Todos os Produtos',
        value: 'all',
        description: 'Buscar páginas de todos os produtos',
      },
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
    default: 'all',
    description: 'Como você deseja filtrar por produto',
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
    typeOptions: {
      loadOptionsMethod: 'getProducts',
    },
    required: false,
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
    placeholder: 'prod_1234567890',
    description: 'ID completo do produto. Formato: prod_[10 caracteres]',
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
    placeholder: 'mod_xxxxxxxxxxxxx',
    hint: 'Use a operação "Obter Módulos" para listar os IDs disponíveis. O ID geralmente começa com "mod_"',
    description: 'ID único do módulo de onde listar as páginas',
    displayOptions: {
      show: {
        resource: ['club'],
        operation: ['getPages'],
      },
    },
  },
  {
    displayName: 'Info',
    name: 'info',
    type: 'notice',
    default: '',
    description: 'Retorna informações das páginas incluindo: ID da página, título, tipo de conteúdo (vídeo, texto, quiz, etc), duração (para vídeos), ordem de exibição e configurações de acesso.',
    displayOptions: {
      show: {
        resource: ['club'],
        operation: ['getPages'],
      },
    },
    typeOptions: {
      noticeType: 'info',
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
      // Obter subdomínio diretamente (sem padrão 3 níveis - não há endpoint para listar)
      const subdomain = this.getNodeParameter('subdomain', i) as string;
      if (!subdomain || subdomain.trim() === '') {
        throw new Error('Subdomínio é obrigatório');
      }
      const moduleId = this.getNodeParameter('module_id', i) as string;
      const productFilterMode = this.getNodeParameter('productFilterMode', i, 'all') as string;

      const qs: { subdomain: string; product_id?: string } = {
        subdomain: subdomain,
      };
      
      // Adicionar product_id se não for "all"
      if (productFilterMode !== 'all') {
        const productId = productFilterMode === 'list' 
          ? this.getNodeParameter('product_id', i) as string
          : this.getNodeParameter('product_idManual', i) as string;
        qs.product_id = productId;
      }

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
