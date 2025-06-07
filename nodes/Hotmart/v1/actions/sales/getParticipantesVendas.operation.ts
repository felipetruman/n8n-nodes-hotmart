import type { IExecuteFunctions, INodeExecutionData, INodeProperties } from 'n8n-workflow';
import { hotmartApiRequest } from '../../transport/request';
import type { SalesQueryParams, SalesParticipantItem, ApiResponse } from '../../types';
import {
  returnAllOption,
  limitOption,
  maxResultsOption,
  transactionStatusOptions,
  commissionAsOptions,
} from '../common.descriptions';
import { getAllItems } from '../../helpers/pagination';
import { convertToTimestamp } from '../../helpers/dateUtils';

export const description: INodeProperties[] = [
  {
    ...returnAllOption,
    displayOptions: {
      show: {
        resource: ['sales'],
        operation: ['getParticipantesVendas'],
      },
    },
    default: false,
    description: 'Se ativado, retorna todos os participantes. Se desativado, retorna até o limite especificado',
    hint: 'Ideal para mapear toda a cadeia de vendas e afiliados',
  },
  {
    ...limitOption,
    displayOptions: {
      show: {
        resource: ['sales'],
        operation: ['getParticipantesVendas'],
        returnAll: [false],
      },
    },
    default: 50,
    description: 'Número máximo de participantes a retornar por página',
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
        operation: ['getParticipantesVendas'],
      },
    },
    default: 100,
    description: 'Número total máximo de participantes a retornar',
    hint: 'Para mais resultados, ative "Retornar Todos"',
    typeOptions: {
      minValue: 1,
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
        name: 'Todos os Produtos',
        value: 'all',
        description: 'Participantes de vendas de todos os produtos (padrão)',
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
    description: 'Como você deseja filtrar participantes por produto?',
    hint: 'Identifique todos os afiliados de um produto',
    displayOptions: {
      show: {
        resource: ['sales'],
        operation: ['getParticipantesVendas'],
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
    description: 'Selecione o produto para ver participantes das vendas',
    placeholder: 'Escolha um produto...',
    hint: 'Ver todos os afiliados de um produto específico',
    displayOptions: {
      show: {
        resource: ['sales'],
        operation: ['getParticipantesVendas'],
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
        operation: ['getParticipantesVendas'],
        productFilterMode: ['manual'],
      },
    },
    typeOptions: {
      validationRegex: '^prod_[a-zA-Z0-9]{10}$',
      validationMessage: 'Formato inválido. Use: prod_XXXXXXXXXX (10 caracteres após prod_)',
    },
  },
  
  // 2. COMISSIONADO COMO - 3 níveis
  {
    displayName: 'Filtrar por Comissionado Como',
    name: 'commissionAsMode',
    type: 'options',
    options: [
      {
        name: 'Todos os Papéis',
        value: 'all',
        description: 'Participantes com qualquer papel na venda (padrão)',
      },
      {
        name: 'Selecionar da Lista',
        value: 'list',
        description: 'Escolher um papel específico da lista',
      },
      {
        name: 'Inserir Manualmente',
        value: 'manual',
        description: 'Digitar manualmente o código do papel',
      },
    ],
    default: 'all',
    noDataExpression: false,
    description: 'Como você deseja filtrar por papel na venda?',
    hint: 'Veja apenas vendas onde você foi produtor, afiliado ou co-produtor',
    displayOptions: {
      show: {
        resource: ['sales'],
        operation: ['getParticipantesVendas'],
      },
    },
  },
  {
    displayName: 'Comissionado como',
    name: 'commissionAs',
    type: 'options',
    options: commissionAsOptions,
    default: '',
    noDataExpression: false,
    description: 'Selecione o papel na venda para filtrar participantes',
    placeholder: 'Escolha um papel...',
    hint: 'Filtra participantes por papel específico',
    displayOptions: {
      show: {
        resource: ['sales'],
        operation: ['getParticipantesVendas'],
        commissionAsMode: ['list'],
      },
    },
  },
  {
    displayName: 'Código do Papel na Venda',
    name: 'commissionAsManual',
    type: 'string',
    default: '',
    noDataExpression: false,
    placeholder: 'PRODUCER',
    description: 'Código do papel na venda em maiúsculas',
    hint: 'Exemplos: PRODUCER, AFFILIATE, CO_PRODUCER',
    displayOptions: {
      show: {
        resource: ['sales'],
        operation: ['getParticipantesVendas'],
        commissionAsMode: ['manual'],
      },
    },
    typeOptions: {
      validationRegex: '^[A-Z_]+$',
      validationMessage: 'Use apenas letras maiúsculas e underscore (ex: PRODUCER)',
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
        description: 'Participantes com qualquer status de transação (padrão)',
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
    hint: 'Vendas aprovadas, completas ou canceladas',
    displayOptions: {
      show: {
        resource: ['sales'],
        operation: ['getParticipantesVendas'],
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
    hint: 'Status das vendas dos participantes',
    displayOptions: {
      show: {
        resource: ['sales'],
        operation: ['getParticipantesVendas'],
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
        operation: ['getParticipantesVendas'],
        transactionStatusMode: ['manual'],
      },
    },
    typeOptions: {
      validationRegex: '^[A-Z_]+$',
      validationMessage: 'Use apenas letras maiúsculas e underscore (ex: APPROVED)',
    },
  },
  
  {
    displayName: 'Filtros',
    name: 'filters',
    type: 'collection',
    placeholder: 'Adicionar Filtro',
    default: {},
    description: 'Configure filtros para identificar quem participou de cada venda',
    hint: 'Veja produtores, afiliados e co-produtores de cada transação',
    displayOptions: {
      show: {
        resource: ['sales'],
        operation: ['getParticipantesVendas'],
      },
    },
    options: [
      // 1. Data Inicial
      {
        displayName: 'Data Inicial',
        name: 'startDate',
        type: 'dateTime',
        default: '',
        description: 'Data inicial do período de análise (formato: YYYY-MM-DD)',
        hint: 'Analise performance de afiliados por período',
      },
      // 3. Data Final
      {
        displayName: 'Data Final',
        name: 'endDate',
        type: 'dateTime',
        default: '',
        description: 'Data final do período de análise (formato: YYYY-MM-DD)',
        hint: 'Compare períodos para identificar melhores afiliados',
      },
      // 4. E-mail do Comprador
      {
        displayName: 'E-mail do Comprador',
        name: 'buyerEmail',
        type: 'string',
        default: '',
        description: 'E-mail do comprador para rastrear suas compras',
        hint: 'Veja todos os produtos que um cliente comprou',
        placeholder: 'cliente@exemplo.com',
        typeOptions: {
          validation: {
            email: true,
          },
        },
      },
      // 5. Origem da Venda (SRC)
      {
        displayName: 'Origem da Venda (SRC)',
        name: 'salesSource',
        type: 'string',
        default: '',
        description: 'Código de rastreamento da campanha (parâmetro src). Exemplo: facebook_ads',
        hint: 'Identifique afiliados por campanha específica',
        placeholder: 'nome_da_campanha',
      },
      // 6. Código da Transação
      {
        displayName: 'Código da Transação',
        name: 'transaction',
        type: 'string',
        default: '',
        description: 'Ver todos os participantes de uma venda específica. Exemplo: HP12345678901234',
        hint: 'Veja quem ganhou comissão nesta venda',
        placeholder: 'HP12345678901234',
      },
      // 7. Nome do Comprador
      {
        displayName: 'Nome do Comprador',
        name: 'buyerName',
        type: 'string',
        default: '',
        description: 'Nome completo ou parcial do comprador',
        hint: 'Rastreie vendas por nome do cliente',
        placeholder: 'João Silva',
      },
      // 8. Nome do Afiliado
      {
        displayName: 'Nome do Afiliado',
        name: 'affiliateName',
        type: 'string',
        default: '',
        description: 'Nome do afiliado para ver todas as suas vendas',
        hint: 'Analise performance individual de afiliados',
        placeholder: 'Nome do Afiliado',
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
      
      const commissionAsMode = this.getNodeParameter('commissionAsMode', i, 'all') as string;
      let commissionAs: string | undefined;
      if (commissionAsMode === 'list') {
        commissionAs = this.getNodeParameter('commissionAs', i) as string;
      } else if (commissionAsMode === 'manual') {
        commissionAs = this.getNodeParameter('commissionAsManual', i) as string;
        if (commissionAs && !/^[A-Z_]+$/.test(commissionAs)) {
          throw new Error(`Comissionado como inválido: "${commissionAs}". Use apenas letras maiúsculas e underscore`);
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
        buyerName?: string;
        affiliateName?: string;
        buyerEmail?: string;
        salesSource?: string;
      };

      const queryParams: SalesQueryParams = {};

      // Adicionar campos de primeiro nível processados
      if (productId && productId.trim()) {
        queryParams.product_id = productId.trim();
      }
      if (commissionAs && commissionAs.trim()) {
        queryParams.commission_as = commissionAs.trim();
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
      if (filters.buyerName) {
        queryParams.buyer_name = filters.buyerName;
      }
      if (filters.affiliateName) {
        queryParams.affiliate_name = filters.affiliateName;
      }
      if (filters.buyerEmail) {
        queryParams.buyer_email = filters.buyerEmail;
      }
      if (filters.salesSource) {
        queryParams.sales_source = filters.salesSource;
      }

      let responseData;

      if (returnAll) {
        // Usar o helper de paginação para buscar TODAS as páginas
        const items = await getAllItems.call(this, {
          maxResults,
          resource: 'sales',
          operation: 'getParticipants',
          query: queryParams,
        });
        responseData = { items };
      } else {
        const limit = this.getNodeParameter('limit', i, 50) as number;
        queryParams.max_results = limit;
        responseData = await hotmartApiRequest.call(
          this,
          'GET',
          '/payments/api/v1/sales/users',
          {},
          queryParams
        );
      }

      const executionData = this.helpers.constructExecutionMetaData(
        this.helpers.returnJsonArray((responseData as ApiResponse<SalesParticipantItem>).items || []),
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
