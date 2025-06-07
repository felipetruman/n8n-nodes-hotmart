import type { IExecuteFunctions, INodeExecutionData, INodeProperties } from 'n8n-workflow';
import { hotmartApiRequestTyped } from '../../transport/requestTyped';
import type { ProductQueryParams, ProductItem } from '../../types';
import {
  returnAllOption,
  limitOption,
  maxResultsOption,
  productStatusOptions,
  productFormatOptions,
} from '../common.descriptions';
import { buildQueryParams } from '../../helpers/queryBuilder';

// Mapeamento de status para português
const statusMap: Record<string, string> = {
  'ACTIVE': 'Ativo',
  'CHANGES_PENDING_ON_PRODUCT': 'Alterações Pendentes',
  'DELETED': 'Excluído',
  'DRAFT': 'Rascunho',
  'IN_REVIEW': 'Em Análise',
  'NOT_APPROVED': 'Não Aprovado',
  'PAUSED': 'Pausado',
  'PUBLISHED': 'Publicado'
};

type ProductListResponse = { items: ProductItem[]; page_info?: { next_page_token?: string } };

export const description: INodeProperties[] = [
  {
    ...returnAllOption,
    default: true, // MUDANDO PARA TRUE POR PADRÃO
    description: '⚡ Retornar TODOS os produtos da conta. Desative para limitar resultados.',
    hint: '🔄 Com esta opção ativada, o sistema buscará TODOS os produtos automaticamente, mesmo que sejam centenas!',
    displayOptions: {
      show: {
        resource: ['product'],
        operation: ['getAll'],
      },
    },
  },
  {
    ...limitOption,
    default: 50,
    description: 'Quantos produtos retornar por página. Máximo permitido pela API: 500.',
    hint: 'Use valores menores (50-100) para respostas mais rápidas.',
    placeholder: '50',
    displayOptions: {
      show: {
        resource: ['product'],
        operation: ['getAll'],
        returnAll: [false],
      },
    },
  },
  {
    ...maxResultsOption,
    displayOptions: {
      show: {
        resource: ['product'],
        operation: ['getAll'],
        returnAll: [false],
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
        name: 'Todos os Produtos',
        value: 'all',
        description: 'Buscar todos os produtos disponíveis (padrão)',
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
    noDataExpression: false,
    description: 'Como você deseja filtrar os produtos?',
    hint: 'Busque todos os produtos ou filtre por um específico',
    displayOptions: {
      show: {
        resource: ['product'],
        operation: ['getAll'],
      },
    },
  },
  {
    displayName: 'Produto',
    name: 'productId',
    type: 'options',
    typeOptions: {
      loadOptionsMethod: 'getProducts',
    },
    default: '',
    noDataExpression: false,
    description: 'Selecione o produto específico',
    placeholder: 'Escolha um produto...',
    hint: 'Buscar informações de um produto específico',
    displayOptions: {
      show: {
        resource: ['product'],
        operation: ['getAll'],
        productFilterMode: ['list'],
      },
    },
  },
  {
    displayName: 'ID do Produto',
    name: 'productIdManual',
    type: 'string',
    default: '',
    noDataExpression: false,
    placeholder: 'prod_1234567890',
    description: 'ID completo do produto. Formato: prod_[10 caracteres]',
    hint: 'Use o ID exato como aparece na Hotmart',
    displayOptions: {
      show: {
        resource: ['product'],
        operation: ['getAll'],
        productFilterMode: ['manual'],
      },
    },
    typeOptions: {
      validationRegex: '^prod_[a-zA-Z0-9]{10}$',
      validationMessage: 'Formato inválido. Use: prod_XXXXXXXXXX (10 caracteres após prod_)',
    },
  },
  
  // STATUS - 3 níveis
  {
    displayName: 'Filtrar por Status',
    name: 'statusMode',
    type: 'options',
    options: [
      {
        name: 'Todos os Status',
        value: 'all',
        description: 'Buscar produtos com qualquer status (padrão)',
      },
      {
        name: 'Selecionar da Lista',
        value: 'list',
        description: 'Escolher um status específico',
      },
      {
        name: 'Inserir Manualmente',
        value: 'manual',
        description: 'Digitar manualmente o status',
      },
    ],
    default: 'all',
    noDataExpression: false,
    description: 'Como você deseja filtrar por status?',
    hint: 'Filtre produtos ativos, inativos, em revisão, etc',
    displayOptions: {
      show: {
        resource: ['product'],
        operation: ['getAll'],
      },
    },
  },
  {
    displayName: 'Status',
    name: 'status',
    type: 'options',
    options: productStatusOptions,
    default: '',
    noDataExpression: false,
    description: 'Selecione o status do produto',
    placeholder: 'Escolha um status...',
    hint: 'Filtre por situação do produto',
    displayOptions: {
      show: {
        resource: ['product'],
        operation: ['getAll'],
        statusMode: ['list'],
      },
    },
  },
  {
    displayName: 'Status Manual',
    name: 'statusManual',
    type: 'string',
    default: '',
    noDataExpression: false,
    placeholder: 'ACTIVE',
    description: 'Código do status em maiúsculas',
    hint: 'Exemplos: DRAFT, ACTIVE, PAUSED, NOT_APPROVED, IN_REVIEW, DELETED',
    displayOptions: {
      show: {
        resource: ['product'],
        operation: ['getAll'],
        statusMode: ['manual'],
      },
    },
    typeOptions: {
      validationRegex: '^[A-Z_]+$',
      validationMessage: 'Use apenas letras maiúsculas e underscore (ex: ACTIVE)',
    },
  },
  
  // FORMATO - 3 níveis
  {
    displayName: 'Filtrar por Formato',
    name: 'formatMode',
    type: 'options',
    options: [
      {
        name: 'Todos os Formatos',
        value: 'all',
        description: 'Buscar produtos de qualquer formato (padrão)',
      },
      {
        name: 'Selecionar da Lista',
        value: 'list',
        description: 'Escolher um formato específico',
      },
      {
        name: 'Inserir Manualmente',
        value: 'manual',
        description: 'Digitar manualmente o formato',
      },
    ],
    default: 'all',
    noDataExpression: false,
    description: 'Como você deseja filtrar por formato?',
    hint: 'Filtre por tipo de conteúdo digital',
    displayOptions: {
      show: {
        resource: ['product'],
        operation: ['getAll'],
      },
    },
  },
  {
    displayName: 'Formato',
    name: 'format',
    type: 'options',
    options: productFormatOptions,
    default: '',
    noDataExpression: false,
    description: 'Selecione o formato do produto',
    placeholder: 'Escolha um formato...',
    hint: 'Tipo de conteúdo digital',
    displayOptions: {
      show: {
        resource: ['product'],
        operation: ['getAll'],
        formatMode: ['list'],
      },
    },
  },
  {
    displayName: 'Formato Manual',
    name: 'formatManual',
    type: 'string',
    default: '',
    noDataExpression: false,
    placeholder: 'EBOOK',
    description: 'Código do formato em maiúsculas',
    hint: 'Exemplos: EBOOK, ONLINE_COURSE, VIDEOS, SOFTWARE',
    displayOptions: {
      show: {
        resource: ['product'],
        operation: ['getAll'],
        formatMode: ['manual'],
      },
    },
    typeOptions: {
      validationRegex: '^[A-Z_]+$',
      validationMessage: 'Use apenas letras maiúsculas e underscore (ex: ONLINE_COURSE)',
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
      const returnAll = this.getNodeParameter('returnAll', i, false) as boolean;
      
      // Processar campo com padrão 3 níveis
      const productFilterMode = this.getNodeParameter('productFilterMode', i, 'all') as string;
      let productId: string | undefined;
      
      if (productFilterMode === 'list') {
        productId = this.getNodeParameter('productId', i) as string;
      } else if (productFilterMode === 'manual') {
        productId = this.getNodeParameter('productIdManual', i) as string;
        if (productId && !/^prod_[a-zA-Z0-9]{10}$/.test(productId)) {
          throw new Error(`ID do produto inválido: "${productId}". Use formato: prod_XXXXXXXXXX`);
        }
      }
      
      // Processar STATUS com padrão 3 níveis
      const statusMode = this.getNodeParameter('statusMode', i, 'all') as string;
      let status: string | undefined;
      if (statusMode === 'list') {
        status = this.getNodeParameter('status', i) as string;
      } else if (statusMode === 'manual') {
        status = this.getNodeParameter('statusManual', i) as string;
        if (status && !/^[A-Z_]+$/.test(status)) {
          throw new Error(`Status inválido: "${status}". Use apenas letras maiúsculas e underscore`);
        }
      }
      
      // Processar FORMATO com padrão 3 níveis
      const formatMode = this.getNodeParameter('formatMode', i, 'all') as string;
      let format: string | undefined;
      if (formatMode === 'list') {
        format = this.getNodeParameter('format', i) as string;
      } else if (formatMode === 'manual') {
        format = this.getNodeParameter('formatManual', i) as string;
        if (format && !/^[A-Z_]+$/.test(format)) {
          throw new Error(`Formato inválido: "${format}". Use apenas letras maiúsculas e underscore`);
        }
      }

      // Preparar filtros para a utility
      const processedFilters: any = {};
      
      // Adicionar filtros se especificados
      if (productId) {
        processedFilters.id = productId;
      }
      if (status) {
        processedFilters.status = status;
      }
      if (format) {
        processedFilters.format = format;
      }
      
      // Usar a utility - campos já estão com os nomes corretos (id, status, format)
      const qs = buildQueryParams(processedFilters) as ProductQueryParams;

      if (returnAll) {
        // SOLUÇÃO DIRETA: Implementação manual de paginação
        // Inicializar com valor máximo permitido pela API (500)
        qs.max_results = 500;

        // Resultados acumulados
        const allItems: ProductItem[] = [];
        let hasMorePages = true;

        // Loop manual de paginação
        while (hasMorePages) {
          // Log para depuração
          this.logger.debug(
            '\n[Paginação manual] Requisição com parâmetros:',
            qs
          );

          // Fazer requisição
          const response = await hotmartApiRequestTyped<ProductListResponse>(
            this,
            'GET',
            '/products/api/v1/products',
            {},
            qs
          );

          // Adicionar itens da página atual
          if (response && response.items && Array.isArray(response.items)) {
            this.logger.debug(`\n[Paginação manual] Recebidos ${response.items.length} itens`);
            allItems.push(...response.items);
          }

          // Verificar se há mais páginas
          if (response && response.page_info && response.page_info.next_page_token) {
            // Tem próxima página, atualizar token
            qs.page_token = response.page_info.next_page_token;
            this.logger.debug(`\n[Paginação manual] Próxima página disponível: ${qs.page_token}`);

            // Pequeno delay para evitar problemas de rate limit
            await new Promise((resolve) => {
              Promise.resolve().then(resolve);
            });
          } else {
            // Não tem mais páginas
            hasMorePages = false;
            this.logger.debug('\n[Paginação manual] Fim da paginação');
          }
        }

        this.logger.debug(`\n[Paginação manual] Total de itens: ${allItems.length}`);

        // Formatar produtos para mostrar ID primeiro e status
        const formattedItems = allItems.map(item => {
          const statusLabel = statusMap[item.status] || item.status;
          return {
            ...item,
            name: `${item.id} - ${item.name} (${statusLabel})`,
            original_name: item.name,
            status_label: statusLabel
          };
        });

        // Correção: Passando o array diretamente, como no getAll.operation.ts que funciona
        const executionData = this.helpers.constructExecutionMetaData(
          this.helpers.returnJsonArray(formattedItems),
          { itemData: { item: i } }
        );

        returnData.push(...executionData);
      } else {
        const limit = this.getNodeParameter('limit', i, 50) as number;
        qs.max_results = limit || 50;

        const response = await hotmartApiRequestTyped<{
          items: ProductItem[];
          page_info?: { next_page_token?: string };
        }>(
          this,
          'GET',
          '/products/api/v1/products',
          {},
          qs
        );

        // Processar resultados para o caso onde returnAll=false
        const items = response.items || [];
        
        // Formatar produtos para mostrar ID primeiro e status
        const formattedItems = items.map(item => {
          const statusLabel = statusMap[item.status] || item.status;
          return {
            ...item,
            name: `${item.id} - ${item.name} (${statusLabel})`,
            original_name: item.name,
            status_label: statusLabel
          };
        });
        
        const executionData = this.helpers.constructExecutionMetaData(
          this.helpers.returnJsonArray(formattedItems),
          { itemData: { item: i } }
        );

        returnData.push(...executionData);
      }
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
