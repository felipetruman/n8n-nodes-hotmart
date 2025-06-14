import type { IExecuteFunctions, INodeExecutionData, INodeProperties } from 'n8n-workflow';
import { hotmartApiRequest } from '../../transport/request';
import {
  returnAllOption, limitOption, maxResultsOption,
  createQuickPeriodOption
} from '../common.descriptions';
import { getAllItems } from '../../helpers/pagination'; // Importar helper
import { buildQueryParams } from '../../helpers/queryBuilder';
import { calculatePeriodDates } from '../../helpers/dateUtils';
import type { SubscriptionQueryParams, SubscriptionSummary, ApiResponse } from '../../types';

export const description: INodeProperties[] = [
  {
    ...returnAllOption,
    default: false,
    description: 'Se deve retornar todos os sumários ou apenas um conjunto limitado',
    hint: 'O sumário apresenta dados consolidados de assinaturas por produto/plano',
    displayOptions: {
      show: {
        resource: ['subscription'],
        operation: ['getSummary'],
      },
    },
  },
  {
    ...limitOption,
    default: 50,
    description: 'Quantos sumários retornar por vez. Máximo: 500',
    typeOptions: {
      minValue: 1,
      maxValue: 500,
    },
    displayOptions: {
      show: {
        resource: ['subscription'],
        operation: ['getSummary'],
        returnAll: [false],
      },
    },
  },
  {
    ...maxResultsOption,
    default: 100,
    description: 'Número máximo de itens por página. Máximo: 500',
    typeOptions: {
      minValue: 1,
      maxValue: 500,
    },
    displayOptions: {
      show: {
        resource: ['subscription'],
        operation: ['getSummary'],
        returnAll: [false],
      },
    },
  },
  {
    displayName: 'Filtrar por Produto',
    name: 'productMode',
    type: 'options',
    options: [
      {
        name: 'Todos os Produtos',
        value: 'all',
        description: 'Buscar sumário de todos os produtos (padrão)',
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
    description: 'Como você deseja filtrar o sumário por produto?',
    hint: 'Dica: "Todos os Produtos" é mais rápido para análises gerais',
    displayOptions: {
      show: {
        resource: ['subscription'],
        operation: ['getSummary'],
      },
    },
  },
  {
    displayName: 'Produto',
    name: 'productId',
    type: 'options',
    typeOptions: {
      loadOptionsMethod: 'getSubscriptionProducts',
    },
    default: '',
    required: false,
    noDataExpression: false,
    description: 'Selecione o produto para filtrar o sumário. IMPORTANTE: O valor enviado será o ID numérico do produto.',
    placeholder: 'Digite para buscar...',
    displayOptions: {
      show: {
        resource: ['subscription'],
        operation: ['getSummary'],
        productMode: ['list'],
      },
    },
    hint: 'AI AGENTS: Este campo retorna o ID numérico (value) do produto, não o nome (name).',
  },
  {
    displayName: 'ID do Produto',
    name: 'productIdManual',
    type: 'string',
    default: '',
    noDataExpression: false,
    placeholder: '1234567',
    description: 'ID numérico do produto (7 dígitos). Use apenas números, não o nome do produto.',
    hint: 'Digite apenas números. Exemplo: 1234567. Se você tem "Escola de Automação", use o ID numérico correspondente.',
    displayOptions: {
      show: {
        resource: ['subscription'],
        operation: ['getSummary'],
        productMode: ['manual'],
      },
    },
    typeOptions: {
      validationRegex: '^[0-9]+$',
      validationMessage: 'Use apenas números. O ID do produto deve conter apenas dígitos (ex: 1234567)',
    },
  },
  {
    ...createQuickPeriodOption('subscription'),
    displayOptions: {
      show: {
        resource: ['subscription'],
        operation: ['getSummary'],
      },
    },
  },
  {
    displayName: 'Filtros do Sumário',
    name: 'filters',
    type: 'collection',
    placeholder: 'Adicionar Filtro',
    default: {},
    description: 'Filtros para refinar o sumário de assinaturas',
    hint: 'O sumário agrupa dados por produto e plano, mostrando totais e estatísticas',
    displayOptions: {
      show: {
        resource: ['subscription'],
        operation: ['getSummary'],
      },
    },
    options: [
      {
        displayName: 'Código do Assinante',
        name: 'subscriberCode',
        type: 'string',
        default: '',
        placeholder: 'ABC12DEF',
        description: 'Código único do assinante para sumário individual',
        hint: 'Retorna sumário específico de um assinante',
      },
      {
        displayName: 'Data de Início',
        name: 'accessionDate',
        type: 'dateTime',
        default: '',
        description: 'Data inicial para filtrar assinaturas criadas',
        hint: 'Considera assinaturas criadas a partir desta data',
      },
      {
        displayName: 'Data Final',
        name: 'endAccessionDate',
        type: 'dateTime',
        default: '',
        description: 'Data final para filtrar assinaturas',
        hint: 'Considera assinaturas criadas até esta data',
      },
      {
        displayName: 'Data da Próxima Cobrança',
        name: 'dateNextCharge',
        type: 'dateTime',
        default: '',
        description: 'Filtrar por data da próxima cobrança',
        hint: 'Útil para identificar cobranças futuras',
      },
    ],
  },
];

export const execute = async function (
  this: IExecuteFunctions,
  items: INodeExecutionData[]
): Promise<INodeExecutionData[][]> {
  const allReturnData: INodeExecutionData[] = []; // Renomeado para clareza

  // Se não houver itens de entrada (comum quando usado via AI/MCP), cria um item vazio
  const itemsToProcess = items.length === 0 ? [{ json: {} }] : items;

  for (let i = 0; i < itemsToProcess.length; i++) {
    try {
      const returnAll = this.getNodeParameter('returnAll', i, false) as boolean;
      
      // Processar filtro de produto com padrão 3 níveis
      const productMode = this.getNodeParameter('productMode', i, 'all') as string;
      let productId: string | undefined;
      
      if (productMode === 'list') {
        productId = this.getNodeParameter('productId', i) as string;
      } else if (productMode === 'manual') {
        productId = this.getNodeParameter('productIdManual', i) as string;
      }
      // Se productMode === 'all', productId fica undefined
      
      // Get quickPeriod from top level
      const quickPeriod = this.getNodeParameter('quickPeriod', i, 'last30Days') as string;
      
      const filters = this.getNodeParameter('filters', i, {}) as {
        subscriberCode?: string;
        accessionDate?: string;
        endAccessionDate?: string;
        dateNextCharge?: string;
      };

      // Processar período rápido usando helper function
      if (quickPeriod && !quickPeriod.startsWith('_divider_')) {
        // IMPORTANTE: Para 'last30Days', NÃO enviar datas - deixar API usar comportamento padrão
        if (quickPeriod === 'last30Days') {
          // NÃO definir datas - comportamento padrão da API
          this.logger?.debug('Usando comportamento padrão da API para últimos 30 dias (sem parâmetros de data)');
        } else if (quickPeriod === 'renewalPeriod' || quickPeriod === 'renewal30Days') {
          // Para períodos de renovação, usamos accession_date com período padrão
          // pois a API não suporta bem o filtro por date_next_charge com datas futuras
          // Alternativa: mostrar todas as assinaturas ativas (últimos 90 dias)
          const dateRange = calculatePeriodDates('last90Days');
          if (dateRange) {
            filters.accessionDate = dateRange.startDate.toISOString();
            filters.endAccessionDate = dateRange.endDate.toISOString();
          }
        } else if (quickPeriod === 'recentCancellations') {
          // Para sumário, não temos campos específicos de cancelamento
          // Usamos período de criação como aproximação
          const dateRange = calculatePeriodDates(quickPeriod);
          if (dateRange) {
            filters.accessionDate = dateRange.startDate.toISOString();
            filters.endAccessionDate = dateRange.endDate.toISOString();
          }
        } else {
          // Outros períodos usam data de criação (accession_date)
          const dateRange = calculatePeriodDates(quickPeriod);
          
          if (dateRange) {
            // Sobrescrever os campos de data com as datas calculadas
            filters.accessionDate = dateRange.startDate.toISOString();
            filters.endAccessionDate = dateRange.endDate.toISOString();
            
            // Log para debug
            this.logger?.debug('Período rápido calculado:', {
              quickPeriod: quickPeriod,
              startDate: filters.accessionDate,
              endDate: filters.endAccessionDate,
            });
          }
        }
      }

      // Usar a utility para construir os query parameters
      const mapping = {
        subscriberCode: 'subscriber_code',
        accessionDate: 'accession_date',
        endAccessionDate: 'end_accession_date',
        dateNextCharge: 'date_next_charge',
      };

      const dateFields = ['accessionDate', 'endAccessionDate', 'dateNextCharge'];
      
      const qs = buildQueryParams(filters, mapping, dateFields) as SubscriptionQueryParams;
      
      // Adicionar productId se foi definido
      if (productId) {
        qs.product_id = parseInt(productId, 10);
      }

      let responseData;

      if (returnAll) {
        // Usar o helper de paginação para buscar TODAS as páginas
        const maxResults = this.getNodeParameter('maxResults', i, 50) as number;
        const allItems = await getAllItems.call(this, {
          maxResults,
          resource: 'subscription',
          operation: 'getSummary', // O helper usa isso para encontrar o endpoint
          query: qs,
          // endpoint: '/payments/api/v1/subscriptions/summary', // Removido - O helper determina isso
        });
        responseData = { items: allItems }; // Helper retorna array direto
      } else {
        const limit = this.getNodeParameter('limit', i, 50) as number;
        qs.max_results = limit;
        responseData = await hotmartApiRequest.call(
          this,
          'GET',
          '/payments/api/v1/subscriptions/summary',
          {},
          qs
        );
      }

      const executionData = this.helpers.constructExecutionMetaData(
        this.helpers.returnJsonArray((responseData as ApiResponse<SubscriptionSummary>).items || []),
        { itemData: { item: i } }
      );

      allReturnData.push(...executionData); // Renomeado
    } catch (error) {
      if (this.continueOnFail()) {
        allReturnData.push({ json: { error: (error as Error).message }, pairedItem: { item: i } }); // Renomeado
        continue;
      }
      throw error;
    }
  }

  return [allReturnData]; // Renomeado
};
