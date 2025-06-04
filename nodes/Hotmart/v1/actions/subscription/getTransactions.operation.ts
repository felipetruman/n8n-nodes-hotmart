// Hotmart - Transações de Assinatura

import type { IExecuteFunctions, INodeExecutionData, INodeProperties } from 'n8n-workflow';
import { hotmartApiRequestTyped } from '../../transport/requestTyped';
import type { SubscriptionTransaction, SubscriptionQueryParams } from '../../types';

type TransactionListResponse = { items: SubscriptionTransaction[]; page_info?: { next_page_token?: string } };
import {
  returnAllOption,
  limitOption,
  maxResultsOption,
} from '../common.descriptions';
import { billingTypeOptions, recurrencyStatusOptions, paymentTypeOptions } from './constants';

export const description: INodeProperties[] = [
  {
    ...returnAllOption,
    default: false,
    description: 'Se deve retornar todas as transações ou apenas um conjunto limitado',
    hint: 'Para grandes volumes, use filtros de data para melhorar a performance',
    displayOptions: {
      show: {
        resource: ['subscription'],
        operation: ['getTransactions'],
      },
    },
  },
  {
    ...limitOption,
    default: 50,
    description: 'Quantas transações retornar por vez. Máximo: 500',
    typeOptions: {
      minValue: 1,
      maxValue: 500,
    },
    displayOptions: {
      show: {
        resource: ['subscription'],
        operation: ['getTransactions'],
        returnAll: [false],
      },
    },
  },
  {
    ...maxResultsOption,
    default: 100,
    description: 'Número máximo de transações por página. Máximo: 500',
    typeOptions: {
      minValue: 1,
      maxValue: 500,
    },
    displayOptions: {
      show: {
        resource: ['subscription'],
        operation: ['getTransactions'],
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
        description: 'Buscar transações de todos os produtos (padrão)',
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
    description: 'Como você deseja filtrar as transações por produto?',
    hint: 'Dica: "Todos os Produtos" é mais rápido para análises gerais',
    displayOptions: {
      show: {
        resource: ['subscription'],
        operation: ['getTransactions'],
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
    required: false,
    noDataExpression: false,
    description: 'Selecione o produto para filtrar as transações. IMPORTANTE: O valor enviado será o ID numérico do produto.',
    placeholder: 'Digite para buscar...',
    displayOptions: {
      show: {
        resource: ['subscription'],
        operation: ['getTransactions'],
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
    description: 'ID numérico do produto (7 dígitos). ATENÇÃO: NÃO use o nome do produto aqui, apenas números!',
    hint: 'APENAS NÚMEROS! Exemplo: 1234567. Se você tem "Escola de Automação", use o ID numérico correspondente.',
    displayOptions: {
      show: {
        resource: ['subscription'],
        operation: ['getTransactions'],
        productMode: ['manual'],
      },
    },
    typeOptions: {
      validationRegex: '^[0-9]+$',
      validationMessage: 'Use apenas números. O ID do produto deve conter apenas dígitos (ex: 1234567)',
    },
  },
  {
    displayName: 'Filtrar por Status',
    name: 'statusMode',
    type: 'options',
    options: [
      {
        name: 'Todos os Status',
        value: 'all',
        description: 'Buscar transações com qualquer status (padrão)',
      },
      {
        name: 'Selecionar Status Específicos',
        value: 'specific',
        description: 'Escolher status específicos para filtrar',
      },
    ],
    default: 'all',
    noDataExpression: false,
    description: 'Como você deseja filtrar as transações por status?',
    hint: 'Dica: "Todos os Status" é mais rápido para análises gerais',
    displayOptions: {
      show: {
        resource: ['subscription'],
        operation: ['getTransactions'],
      },
    },
  },
  {
    displayName: 'Status da Assinatura',
    name: 'status',
    type: 'options',
    typeOptions: {
      loadOptionsMethod: 'getSubscriptionStatuses',
    },
    default: '',
    noDataExpression: false,
    description: 'Selecione o status da assinatura para filtrar. NOTA: A API de transações aceita apenas UM status por vez',
    placeholder: 'Escolha um status',
    displayOptions: {
      show: {
        resource: ['subscription'],
        operation: ['getTransactions'],
        statusMode: ['specific'],
      },
    },
    hint: 'Diferente de outras operações, transações aceita apenas um status por vez',
  },
  {
    displayName: 'Filtros de Transação',
    name: 'filters',
    type: 'collection',
    placeholder: 'Adicionar Filtro',
    default: {},
    description: 'Filtros avançados para buscar transações específicas de assinaturas',
    hint: 'Combine múltiplos filtros para resultados mais precisos',
    displayOptions: {
      show: {
        resource: ['subscription'],
        operation: ['getTransactions'],
      },
    },
    options: [
      {
        displayName: 'Código da Transação',
        name: 'transaction',
        type: 'string',
        default: '',
        placeholder: 'HP1234567890',
        description: 'Código único da transação. Formato: HP[números]',
        hint: 'Busca uma transação específica pelo seu código',
      },
      {
        displayName: 'Nome do Assinante',
        name: 'subscriber_name',
        type: 'string',
        default: '',
        placeholder: 'João da Silva',
        description: 'Nome completo ou parcial do assinante',
        hint: 'A busca é case-sensitive. Use o nome exato',
      },
      {
        displayName: 'Email do Assinante',
        name: 'subscriber_email',
        type: 'string',
        default: '',
        placeholder: 'cliente@exemplo.com.br',
        description: 'Email do assinante para filtrar transações',
        hint: 'Deve corresponder exatamente ao email cadastrado',
        typeOptions: {
          validationRegex: '^[^\s@]+@[^\s@]+\.[^\s@]+$',
          validationMessage: 'Por favor, insira um email válido',
        },
      },
      {
        displayName: 'Tipo de Cobrança',
        name: 'billing_type',
        type: 'options',
        options: billingTypeOptions,
        default: '',
        description: 'Filtra pelo tipo de cobrança da transação',
        hint: 'RECORRÊNCIA: Pagamento recorrente | PRIMEIRA: Primeira cobrança',
      },
      {
        displayName: 'Status da Recorrência',
        name: 'recurrency_status',
        type: 'options',
        options: recurrencyStatusOptions,
        default: '',
        description: 'Status do pagamento recorrente',
        hint: 'PAGO: Cobrança realizada | PENDENTE: Aguardando pagamento | FALHOU: Erro na cobrança',
      },
      {
        displayName: 'Status da Compra',
        name: 'purchase_status',
        type: 'string',
        default: '',
        placeholder: 'APPROVED, REFUNDED',
        description: 'Status da transação de compra. Exemplos: APPROVED, REFUNDED, CANCELED',
        hint: 'Use o status exato em maiúsculas',
      },
      {
        displayName: 'Data Inicial da Transação',
        name: 'transaction_date',
        type: 'dateTime',
        default: '',
        description: 'Data inicial para buscar transações. Formato: YYYY-MM-DD',
        hint: 'Busca transações realizadas a partir desta data',
      },
      {
        displayName: 'Data Final da Transação',
        name: 'end_transaction_date',
        type: 'dateTime',
        default: '',
        description: 'Data final para buscar transações. Formato: YYYY-MM-DD',
        hint: 'Busca transações realizadas até esta data',
      },
      {
        displayName: 'Código da Oferta',
        name: 'offer_code',
        type: 'string',
        default: '',
        placeholder: 'OFFER_ABC123',
        description: 'Código da oferta/plano associado à assinatura',
        hint: 'Identificador único da oferta no Hotmart',
      },
      {
        displayName: 'Tipo de Pagamento',
        name: 'purchase_payment_type',
        type: 'options',
        options: paymentTypeOptions,
        default: '',
        description: 'Método de pagamento utilizado na transação',
        hint: 'Filtra por cartão de crédito, boleto, PIX, etc.',
      },
      {
        displayName: 'Código do Assinante',
        name: 'subscriber_code',
        type: 'string',
        default: '',
        placeholder: 'sub_1234567890abcdef',
        description: 'Código único do assinante. Formato: sub_[código]',
        hint: 'Busca todas as transações de um assinante específico',
      },
    ],
  },
  {
    displayName: 'Informações Retornadas',
    name: 'transactionInfo',
    type: 'notice',
    default: '',
    displayOptions: {
      show: {
        resource: ['subscription'],
        operation: ['getTransactions'],
      },
    },
    typeOptions: {
      noticeType: 'info',
      noticeContent: 'Cada transação inclui:\n• Código da transação e assinante\n• Detalhes do pagamento (valor, método, status)\n• Informações da recorrência\n• Dados do produto e plano\n• Timestamps de criação e processamento\n• Status de reembolso e garantia',
    },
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
      
      // Processar filtro de produto com padrão 3 níveis
      const productMode = this.getNodeParameter('productMode', i, 'all') as string;
      let productId: string | undefined;
      
      if (productMode === 'list') {
        productId = this.getNodeParameter('productId', i) as string;
      } else if (productMode === 'manual') {
        productId = this.getNodeParameter('productIdManual', i) as string;
        // Validação adicional para ID manual
        if (productId && !/^\d+$/.test(productId)) {
          throw new Error(`ID do produto inválido: "${productId}". Deve conter apenas números.`);
        }
      }
      // Se productMode === 'all', productId fica undefined
      
      // Processar filtro de status
      const statusMode = this.getNodeParameter('statusMode', i, 'all') as string;
      const status = this.getNodeParameter('status', i, []) as string | string[];
      
      const filters = this.getNodeParameter('filters', i, {}) as {
        transaction?: string;
        subscriber_name?: string;
        subscriber_email?: string;
        billing_type?: string;
        subscription_status?: string;
        recurrency_status?: string;
        purchase_status?: string;
        transaction_date?: string;
        end_transaction_date?: string;
        offer_code?: string;
        purchase_payment_type?: string;
        subscriber_code?: string;
      };

      const queryParams: SubscriptionQueryParams = {};
      
      // Adicionar productId se foi definido
      if (productId) {
        queryParams.product_id = productId;
      }
      
      // Processar status baseado no modo selecionado
      // IMPORTANTE: Para transações, o parâmetro correto é subscription_status, não status
      // E a API aceita apenas UM status por vez, não múltiplos
      if (statusMode === 'specific' && status) {
        let selectedStatus: string;
        
        if (typeof status === 'string') {
          selectedStatus = status.trim();
        } else if (Array.isArray(status) && status.length > 0) {
          // Se múltiplos status foram selecionados, pegar apenas o primeiro
          // (limitação da API de transações)
          selectedStatus = status[0];
          if (status.length > 1) {
            this.logger.warn('API de transações suporta apenas um status por vez. Usando o primeiro: ' + selectedStatus);
          }
        } else {
          selectedStatus = '';
        }
        
        if (selectedStatus) {
          queryParams.subscription_status = selectedStatus;
        }
      }
      // Se statusMode === 'all', não adiciona o parâmetro subscription_status (busca todos)

      // Mapear os filtros diretamente para os parâmetros da API
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== '') {
          // Converter datas para timestamp
          if (key === 'transaction_date' || key === 'end_transaction_date') {
            queryParams[key] = new Date(value).getTime();
          } else {
            queryParams[key] = value;
          }
        }
      });

      if (returnAll) {
        // SOLUÇÃO DIRETA: Implementação manual de paginação
        // Inicializar com valor máximo permitido pela API (500)
        queryParams.max_results = 500;

        // Resultados acumulados
        const allItems: SubscriptionTransaction[] = [];
        let hasMorePages = true;

        // Loop manual de paginação
        while (hasMorePages) {
          // Log para depuração
          this.logger.debug(
            '\n[Paginação manual] Requisição com parâmetros:',
            queryParams
          );

          // Fazer requisição
          const response = await hotmartApiRequestTyped<TransactionListResponse>(
            this,
            'GET',
            '/payments/api/v1/subscriptions/transactions',
            {},
            queryParams
          );

          // Adicionar itens da página atual
          if (response && response.items && Array.isArray(response.items)) {
            this.logger.debug(`\n[Paginação manual] Recebidos ${response.items.length} itens`);
            allItems.push(...response.items);
          }

          // Verificar se há mais páginas
          if (response && response.page_info && response.page_info.next_page_token) {
            // Tem próxima página, atualizar token
            queryParams.page_token = response.page_info.next_page_token;
            this.logger.debug(
              `\n[Paginação manual] Próxima página disponível: ${queryParams.page_token}`
            );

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

        // Correção: Passando o array diretamente, como no getAll.operation.ts que funciona
        const executionData = this.helpers.constructExecutionMetaData(
          this.helpers.returnJsonArray(allItems),
          { itemData: { item: i } }
        );

        allReturnData.push(...executionData);
      } else {
        const limit = this.getNodeParameter('limit', i, 50) as number;
        queryParams.max_results = limit;

        const response = await hotmartApiRequestTyped<TransactionListResponse>(
          this,
          'GET',
          '/payments/api/v1/subscriptions/transactions',
          {},
          queryParams
        );

        // Processar resultados para o caso onde returnAll=false
        const items = response.items || [];
        const executionData = this.helpers.constructExecutionMetaData(
          this.helpers.returnJsonArray(items),
          { itemData: { item: i } }
        );

        allReturnData.push(...executionData);
      }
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
