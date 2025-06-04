import type { IExecuteFunctions, INodeExecutionData, INodeProperties } from 'n8n-workflow';
import { hotmartApiRequest } from '../../transport/request';
import type { SalesQueryParams, SalesSummaryResponse, ApiResponse } from '../../types';
import {
  returnAllOption,
  limitOption,
  maxResultsOption,
  transactionStatusOptions,
  paymentTypeOptions,
} from '../common.descriptions';
import { convertToTimestamp } from '../../helpers/dateUtils';
import { getAllItems } from '../../helpers/pagination';

export const description: INodeProperties[] = [
  // === CAMPOS COM PADRÃO 3 NÍVEIS (PRIMEIRO NÍVEL) ===
  
  // 1. PRODUTO - 3 níveis
  {
    displayName: 'Filtrar por Produto',
    name: 'productFilterMode',
    type: 'options',
    options: [
      {
        name: 'Todos os Produtos',
        value: 'all',
        description: 'Buscar resumo de vendas de todos os produtos (padrão)',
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
    description: 'Como você deseja filtrar o resumo de vendas por produto?',
    hint: 'Dica: "Todos os Produtos" fornece uma visão geral do negócio',
    displayOptions: {
      show: {
        resource: ['sales'],
        operation: ['getResumoVendas'],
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
    description: 'Selecione o produto para analisar as vendas',
    placeholder: 'Escolha um produto...',
    hint: 'Analise performance de produtos individuais',
    displayOptions: {
      show: {
        resource: ['sales'],
        operation: ['getResumoVendas'],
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
        resource: ['sales'],
        operation: ['getResumoVendas'],
        productFilterMode: ['manual'],
      },
    },
    typeOptions: {
      validationRegex: '^prod_[a-zA-Z0-9]{10}$',
      validationMessage: 'Formato inválido. Use: prod_XXXXXXXXXX (10 caracteres após prod_)',
    },
  },
  
  // 2. TIPO DE PAGAMENTO - 3 níveis
  {
    displayName: 'Filtrar por Tipo de Pagamento',
    name: 'paymentTypeMode',
    type: 'options',
    options: [
      {
        name: 'Todos os Tipos',
        value: 'all',
        description: 'Resumo de vendas com qualquer forma de pagamento (padrão)',
      },
      {
        name: 'Selecionar da Lista',
        value: 'list',
        description: 'Escolher um tipo de pagamento específico',
      },
      {
        name: 'Inserir Manualmente',
        value: 'manual',
        description: 'Digitar manualmente o código do tipo de pagamento',
      },
    ],
    default: 'all',
    noDataExpression: false,
    description: 'Como você deseja filtrar por tipo de pagamento?',
    hint: 'Compare conversão entre cartão, boleto e PIX',
    displayOptions: {
      show: {
        resource: ['sales'],
        operation: ['getResumoVendas'],
      },
    },
  },
  {
    displayName: 'Tipo de Pagamento',
    name: 'paymentType',
    type: 'options',
    options: paymentTypeOptions,
    default: '',
    noDataExpression: false,
    description: 'Selecione o tipo de pagamento para filtrar',
    placeholder: 'Escolha um tipo...',
    hint: 'Métricas segmentadas por forma de pagamento',
    displayOptions: {
      show: {
        resource: ['sales'],
        operation: ['getResumoVendas'],
        paymentTypeMode: ['list'],
      },
    },
  },
  {
    displayName: 'Código do Tipo de Pagamento',
    name: 'paymentTypeManual',
    type: 'string',
    default: '',
    noDataExpression: false,
    placeholder: 'CREDIT_CARD',
    description: 'Código do tipo de pagamento em maiúsculas',
    hint: 'Exemplos: CREDIT_CARD, BILLET, PIX, PAYPAL',
    displayOptions: {
      show: {
        resource: ['sales'],
        operation: ['getResumoVendas'],
        paymentTypeMode: ['manual'],
      },
    },
    typeOptions: {
      validationRegex: '^[A-Z_]+$',
      validationMessage: 'Use apenas letras maiúsculas e underscore (ex: CREDIT_CARD)',
    },
  },
  
  // 3. STATUS DA TRANSAÇÃO - 3 níveis
  {
    displayName: 'Filtrar por Status da Transação',
    name: 'transactionStatusMode',
    type: 'options',
    options: [
      {
        name: 'Todos os Status',
        value: 'all',
        description: 'Resumo com qualquer status de transação (padrão)',
      },
      {
        name: 'Selecionar da Lista',
        value: 'list',
        description: 'Escolher um status específico da lista',
      },
      {
        name: 'Inserir Manualmente',
        value: 'manual',
        description: 'Digitar manualmente o código do status',
      },
    ],
    default: 'all',
    noDataExpression: false,
    description: 'Como você deseja filtrar por status da transação?',
    hint: 'Analise taxa de cancelamento e aprovação',
    displayOptions: {
      show: {
        resource: ['sales'],
        operation: ['getResumoVendas'],
      },
    },
  },
  {
    displayName: 'Status da Transação',
    name: 'transactionStatus',
    type: 'options',
    options: transactionStatusOptions,
    default: '',
    noDataExpression: false,
    description: 'Selecione o status da transação para filtrar',
    placeholder: 'Escolha um status...',
    hint: 'Métricas por status de venda',
    displayOptions: {
      show: {
        resource: ['sales'],
        operation: ['getResumoVendas'],
        transactionStatusMode: ['list'],
      },
    },
  },
  {
    displayName: 'Status da Transação Manual',
    name: 'transactionStatusManual',
    type: 'string',
    default: '',
    noDataExpression: false,
    placeholder: 'APPROVED',
    description: 'Código do status da transação em maiúsculas',
    hint: 'Exemplos: APPROVED, COMPLETE, CANCELLED, REFUNDED',
    displayOptions: {
      show: {
        resource: ['sales'],
        operation: ['getResumoVendas'],
        transactionStatusMode: ['manual'],
      },
    },
    typeOptions: {
      validationRegex: '^[A-Z_]+$',
      validationMessage: 'Use apenas letras maiúsculas e underscore (ex: APPROVED)',
    },
  },
  
  // === CAMPOS DE CONFIGURAÇÃO ===
  
  {
    ...returnAllOption,
    displayOptions: {
      show: {
        resource: ['sales'],
        operation: ['getResumoVendas'],
      },
    },
    default: false,
    description: 'Se ativado, retorna todos os resumos. Se desativado, retorna até o limite especificado',
    hint: 'Obtenha métricas consolidadas de vendas',
  },
  {
    ...limitOption,
    displayOptions: {
      show: {
        resource: ['sales'],
        operation: ['getResumoVendas'],
        returnAll: [false],
      },
    },
    default: 50,
    description: 'Número máximo de resumos a retornar por página',
    hint: 'Máximo permitido pela API: 500 resultados por página',
    typeOptions: {
      minValue: 1,
      maxValue: 500,
    },
  },
  {
    ...maxResultsOption,
    displayOptions: {
      show: {
        resource: ['sales'],
        operation: ['getResumoVendas'],
      },
    },
    default: 100,
    description: 'Número total máximo de resumos a retornar',
    hint: 'Para análises completas, ative "Retornar Todos"',
    typeOptions: {
      minValue: 1,
    },
  },
  {
    displayName: 'Filtros',
    name: 'filters',
    type: 'collection',
    placeholder: 'Adicionar Filtro',
    default: {},
    description: 'Configure filtros para obter métricas consolidadas de vendas',
    hint: 'Ideal para relatórios e dashboards de performance',
    displayOptions: {
      show: {
        resource: ['sales'],
        operation: ['getResumoVendas'],
      },
    },
    options: [
      // 1. Data Inicial
      {
        displayName: 'Data Inicial',
        name: 'startDate',
        type: 'dateTime',
        default: '',
        description: 'Data inicial para análise de métricas. Formato: YYYY-MM-DD',
        hint: 'Defina períodos para comparação de resultados',
      },
      // 3. Data Final
      {
        displayName: 'Data Final',
        name: 'endDate',
        type: 'dateTime',
        default: '',
        description: 'Data final para análise de métricas. Formato: YYYY-MM-DD',
        hint: 'Compare diferentes períodos de vendas',
      },
      // 4. Origem da Venda (SRC)
      {
        displayName: 'Origem da Venda (SRC)',
        name: 'salesSource',
        type: 'string',
        default: '',
        description: 'Métricas por origem de tráfego (parâmetro src). Exemplo: google_ads',
        hint: 'Avalie ROI de campanhas específicas',
        placeholder: 'nome_da_campanha',
      },
      // 5. Nome do Afiliado
      {
        displayName: 'Nome do Afiliado',
        name: 'affiliateName',
        type: 'string',
        default: '',
        description: 'Resumo de vendas de um afiliado específico',
        hint: 'Acompanhe performance individual de parceiros',
        placeholder: 'Nome do Afiliado',
      },
      // 6. Código da Oferta
      {
        displayName: 'Código da Oferta',
        name: 'offerCode',
        type: 'string',
        default: '',
        description: 'Resumo de vendas por oferta/funil. Exemplo: offer_abc123',
        hint: 'Compare performance entre diferentes ofertas',
        placeholder: 'offer_abc123',
      },
      // 8. Código da Transação
      {
        displayName: 'Código da Transação',
        name: 'transaction',
        type: 'string',
        default: '',
        description: 'Resumo de uma transação específica. Exemplo: HP12345678901234',
        hint: 'Dados consolidados de uma venda',
        placeholder: 'HP12345678901234',
      },
    ],
  },
];

export const execute = async function (
  this: IExecuteFunctions,
  items: INodeExecutionData[]
): Promise<INodeExecutionData[][]> {
  const allReturnData: INodeExecutionData[] = [];

  // Se não houver itens de entrada (comum quando usado via AI/MCP), cria um item vazio
  const itemsToProcess = items.length === 0 ? [{ json: {} }] : items;

  for (let i = 0; i < itemsToProcess.length; i++) {
    try {
      const returnAll = this.getNodeParameter('returnAll', i, false) as boolean;
      const maxResults = this.getNodeParameter('maxResults', i, 50) as number;
      
      // Processar campos com padrão 3 níveis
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
      
      const paymentTypeMode = this.getNodeParameter('paymentTypeMode', i, 'all') as string;
      let paymentType: string | undefined;
      if (paymentTypeMode === 'list') {
        paymentType = this.getNodeParameter('paymentType', i) as string;
      } else if (paymentTypeMode === 'manual') {
        paymentType = this.getNodeParameter('paymentTypeManual', i) as string;
        if (paymentType && !/^[A-Z_]+$/.test(paymentType)) {
          throw new Error(`Tipo de pagamento inválido: "${paymentType}". Use apenas letras maiúsculas e underscore`);
        }
      }
      
      const transactionStatusMode = this.getNodeParameter('transactionStatusMode', i, 'all') as string;
      let transactionStatus: string | undefined;
      if (transactionStatusMode === 'list') {
        transactionStatus = this.getNodeParameter('transactionStatus', i) as string;
      } else if (transactionStatusMode === 'manual') {
        transactionStatus = this.getNodeParameter('transactionStatusManual', i) as string;
        if (transactionStatus && !/^[A-Z_]+$/.test(transactionStatus)) {
          throw new Error(`Status da transação inválido: "${transactionStatus}". Use apenas letras maiúsculas e underscore`);
        }
      }
      
      const filters = this.getNodeParameter('filters', i, {}) as {
        startDate?: string;
        endDate?: string;
        transaction?: string;
        salesSource?: string;
        affiliateName?: string;
        offerCode?: string;
      };

      const queryParams: SalesQueryParams = {};

      if (productId && productId.trim()) {
        queryParams.product_id = productId.trim();
      }
      if (paymentType && paymentType.trim()) {
        queryParams.payment_type = paymentType.trim();
      }
      if (transactionStatus && transactionStatus.trim()) {
        queryParams.transaction_status = transactionStatus.trim();
      }
      if (filters.startDate) {
        queryParams.start_date = convertToTimestamp(filters.startDate);
      }
      if (filters.endDate) {
        queryParams.end_date = convertToTimestamp(filters.endDate);
      }
      if (filters.transaction) {
        queryParams.transaction = filters.transaction;
      }
      if (filters.salesSource) {
        queryParams.sales_source = filters.salesSource;
      }
      if (filters.affiliateName) {
        queryParams.affiliate_name = filters.affiliateName;
      }
      if (filters.offerCode) {
        queryParams.offer_code = filters.offerCode;
      }

      let responseData;

      if (returnAll) {
        // Usar o helper de paginação para buscar TODAS as páginas
        const items = await getAllItems.call(this, {
          maxResults,
          resource: 'sales',
          operation: 'getSummary',
          query: queryParams,
        });
        responseData = { items };
      } else {
        const limit = this.getNodeParameter('limit', i, 50) as number;
        queryParams.max_results = limit;
        responseData = await hotmartApiRequest.call(
          this,
          'GET',
          '/payments/api/v1/sales/summary',
          {},
          queryParams
        );
      }

      const executionData = this.helpers.constructExecutionMetaData(
        this.helpers.returnJsonArray((responseData as ApiResponse<SalesSummaryResponse>).items || []),
        { itemData: { item: i } }
      );

      allReturnData.push(...executionData);
    } catch (error) {
      if (this.continueOnFail()) {
        allReturnData.push({ json: { error: (error as Error).message }, pairedItem: { item: i } });
        continue;
      }
      throw error;
    }
  }

  return [allReturnData];
};
