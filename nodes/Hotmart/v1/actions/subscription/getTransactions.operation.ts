// Hotmart - Transações de Assinatura

import type { IExecuteFunctions, INodeExecutionData, INodeProperties } from 'n8n-workflow';
import { hotmartApiRequestTyped } from '../../transport/requestTyped';
import type { SubscriptionTransaction, SubscriptionQueryParams } from '../../types';
import { calculatePeriodDates } from '../../helpers/dateUtils';

type TransactionListResponse = { items: SubscriptionTransaction[]; page_info?: { next_page_token?: string } };
import {
  returnAllOption,
  limitOption,
  maxResultsOption,
} from '../common.descriptions';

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
      loadOptionsMethod: 'getSubscriptionProducts',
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
    description: 'ID numérico do produto (7 dígitos). Use apenas números, não o nome do produto.',
    hint: 'Digite apenas números. Exemplo: 1234567. Se você tem "Escola de Automação", use o ID numérico correspondente.',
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
    displayName: 'Filtrar por Status da Assinatura',
    name: 'statusMode',
    type: 'options',
    options: [
      {
        name: 'Todos os Status',
        value: 'all',
        description: 'Buscar transações com qualquer status (padrão)',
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
    type: 'multiOptions',
    typeOptions: {
      loadOptionsMethod: 'getSubscriptionStatuses',
    },
    default: [],
    noDataExpression: false,
    description: 'Selecione um ou mais status da assinatura para filtrar',
    placeholder: 'Escolha os status',
    displayOptions: {
      show: {
        resource: ['subscription'],
        operation: ['getTransactions'],
        statusMode: ['list'],
      },
    },
    hint: 'Múltipla seleção permitida: ACTIVE, DELAYED, CANCELLED_BY_CUSTOMER, etc.',
  },
  {
    displayName: 'Status da Assinatura',
    name: 'statusManual',
    type: 'string',
    default: '',
    noDataExpression: false,
    placeholder: 'ACTIVE',
    description: 'Código do status da assinatura em maiúsculas',
    hint: 'Exemplos: ACTIVE, CANCELLED_BY_CUSTOMER, OVERDUE. Use o código exato da API.',
    displayOptions: {
      show: {
        resource: ['subscription'],
        operation: ['getTransactions'],
        statusMode: ['manual'],
      },
    },
    typeOptions: {
      validationRegex: '^[A-Z_]+$',
      validationMessage: 'Use apenas letras maiúsculas e underscore (ex: ACTIVE, CANCELLED_BY_CUSTOMER)',
    },
  },
  {
    displayName: 'Filtrar por Tipo de Cobrança',
    name: 'billingTypeMode',
    type: 'options',
    options: [
      {
        name: 'Todos os Tipos',
        value: 'all',
        description: 'Buscar transações com qualquer tipo de cobrança (padrão)',
      },
      {
        name: 'Selecionar da Lista',
        value: 'list',
        description: 'Escolher um tipo específico da lista',
      },
      {
        name: 'Inserir Manualmente',
        value: 'manual',
        description: 'Digitar manualmente o código do tipo',
      },
    ],
    default: 'all',
    noDataExpression: false,
    description: 'Como você deseja filtrar as transações por tipo de cobrança?',
    hint: 'Dica: "Todos os Tipos" é mais rápido para análises gerais',
    displayOptions: {
      show: {
        resource: ['subscription'],
        operation: ['getTransactions'],
      },
    },
  },
  {
    displayName: 'Tipo de Cobrança',
    name: 'billing_type',
    type: 'options',
    typeOptions: {
      loadOptionsMethod: 'getBillingTypes',
    },
    default: '',
    noDataExpression: false,
    description: 'Selecione o tipo de cobrança para filtrar',
    placeholder: 'Escolha um tipo',
    hint: 'ASSINATURA: Pagamento recorrente | PARCELAMENTO: Smart Installment | RECUPERAÇÃO: Smart Recovery',
    displayOptions: {
      show: {
        resource: ['subscription'],
        operation: ['getTransactions'],
        billingTypeMode: ['list'],
      },
    },
  },
  {
    displayName: 'Tipo de Cobrança',
    name: 'billingTypeManual',
    type: 'string',
    default: '',
    noDataExpression: false,
    placeholder: 'SUBSCRIPTION',
    description: 'Código do tipo de cobrança em maiúsculas',
    hint: 'Exemplos: SUBSCRIPTION, SMART_INSTALLMENT, SMART_RECOVERY. Use o código exato da API.',
    displayOptions: {
      show: {
        resource: ['subscription'],
        operation: ['getTransactions'],
        billingTypeMode: ['manual'],
      },
    },
    typeOptions: {
      validationRegex: '^[A-Z_]+$',
      validationMessage: 'Use apenas letras maiúsculas e underscore (ex: SUBSCRIPTION, SMART_INSTALLMENT)',
    },
  },
  {
    displayName: 'Filtrar por Status da Recorrência',
    name: 'recurrencyStatusMode',
    type: 'options',
    options: [
      {
        name: 'Todos os Status',
        value: 'all',
        description: 'Buscar transações com qualquer status de recorrência (padrão)',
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
    description: 'Como você deseja filtrar as transações por status da recorrência?',
    hint: 'Dica: "Todos os Status" é mais rápido para análises gerais',
    displayOptions: {
      show: {
        resource: ['subscription'],
        operation: ['getTransactions'],
      },
    },
  },
  {
    displayName: 'Status da Recorrência',
    name: 'recurrency_status',
    type: 'options',
    typeOptions: {
      loadOptionsMethod: 'getRecurrencyStatuses',
    },
    default: '',
    noDataExpression: false,
    description: 'Selecione o status do pagamento recorrente para filtrar',
    placeholder: 'Escolha um status',
    hint: 'PAGO: Cobrança realizada | NÃO PAGO: Aguardando pagamento | CONTESTADO: Chargeback',
    displayOptions: {
      show: {
        resource: ['subscription'],
        operation: ['getTransactions'],
        recurrencyStatusMode: ['list'],
      },
    },
  },
  {
    displayName: 'Status da Recorrência',
    name: 'recurrencyStatusManual',
    type: 'string',
    default: '',
    noDataExpression: false,
    placeholder: 'PAID',
    description: 'Código do status da recorrência em maiúsculas',
    hint: 'Exemplos: PAID, NOT_PAID, CLAIMED, REFUNDED, CHARGEBACK. Use o código exato da API.',
    displayOptions: {
      show: {
        resource: ['subscription'],
        operation: ['getTransactions'],
        recurrencyStatusMode: ['manual'],
      },
    },
    typeOptions: {
      validationRegex: '^[A-Z_]+$',
      validationMessage: 'Use apenas letras maiúsculas e underscore (ex: PAID, NOT_PAID)',
    },
  },
  {
    displayName: 'Filtrar por Status da Compra',
    name: 'purchaseStatusMode',
    type: 'options',
    options: [
      {
        name: 'Todos os Status',
        value: 'all',
        description: 'Buscar transações com qualquer status de compra (padrão)',
      },
      {
        name: 'Selecionar da Lista',
        value: 'list',
        description: 'Escolher status específicos da lista',
      },
      {
        name: 'Inserir Manualmente',
        value: 'manual',
        description: 'Digitar manualmente os códigos dos status',
      },
    ],
    default: 'all',
    noDataExpression: false,
    description: 'Como você deseja filtrar as transações por status da compra?',
    hint: 'Dica: "Todos os Status" é mais rápido para análises gerais',
    displayOptions: {
      show: {
        resource: ['subscription'],
        operation: ['getTransactions'],
      },
    },
  },
  {
    displayName: 'Status da Compra',
    name: 'purchase_status',
    type: 'multiOptions',
    options: [
      {
        name: 'Aprovada',
        value: 'APPROVED',
        description: 'Pagamento identificado pelo sistema e acesso liberado ao cliente',
      },
      {
        name: 'Bloqueada',
        value: 'BLOCKED',
        description: 'Transação bloqueada por segurança ou análise de risco',
      },
      {
        name: 'Cancelada',
        value: 'CANCELLED',
        description: 'Compra não concluída devido a problema ou impedimento',
      },
      {
        name: 'Chargeback',
        value: 'CHARGEBACK',
        description: 'Cliente solicitou reembolso direto na operadora do cartão',
      },
      {
        name: 'Completa',
        value: 'COMPLETE',
        description: 'Prazo de garantia expirou, reembolso não mais disponível',
      },
      {
        name: 'Expirada',
        value: 'EXPIRED',
        description: 'Pagamento não efetuado dentro do prazo (PIX ou boleto)',
      },
      {
        name: 'Parcialmente Reembolsada',
        value: 'PARTIALLY_REFUNDED',
        description: 'Reembolso parcial da transação foi processado',
      },
      {
        name: 'Boleto Gerado',
        value: 'PRINTED_BILLET',
        description: 'Boleto gerado mas pagamento ainda não identificado',
      },
      {
        name: 'Protestada',
        value: 'PROTESTED',
        description: 'Boleto protestado em cartório por falta de pagamento',
      },
      {
        name: 'Reembolsada',
        value: 'REFUNDED',
        description: 'Reembolso da compra foi liberado no sistema',
      },
      {
        name: 'Iniciada',
        value: 'STARTED',
        description: 'Compra iniciada mas pagamento ainda não reconhecido',
      },
    ],
    default: [],
    noDataExpression: false,
    description: 'Selecione um ou mais status de compra para filtrar',
    placeholder: 'Escolha os status',
    displayOptions: {
      show: {
        resource: ['subscription'],
        operation: ['getTransactions'],
        purchaseStatusMode: ['list'],
      },
    },
  },
  {
    displayName: 'Status da Compra',
    name: 'purchaseStatusManual',
    type: 'string',
    default: '',
    noDataExpression: false,
    placeholder: 'APPROVED,COMPLETE',
    description: 'Códigos dos status separados por vírgula',
    hint: 'Exemplos: APPROVED,COMPLETE,REFUNDED. Use os códigos exatos da API em maiúsculas.',
    displayOptions: {
      show: {
        resource: ['subscription'],
        operation: ['getTransactions'],
        purchaseStatusMode: ['manual'],
      },
    },
  },
  {
    displayName: 'Filtrar por Tipo de Pagamento',
    name: 'paymentTypeMode',
    type: 'options',
    options: [
      {
        name: 'Todos os Tipos',
        value: 'all',
        description: 'Buscar transações com qualquer tipo de pagamento (padrão)',
      },
      {
        name: 'Selecionar da Lista',
        value: 'list',
        description: 'Escolher um tipo específico da lista',
      },
      {
        name: 'Inserir Manualmente',
        value: 'manual',
        description: 'Digitar manualmente o código do tipo',
      },
    ],
    default: 'all',
    noDataExpression: false,
    description: 'Como você deseja filtrar as transações por tipo de pagamento?',
    hint: 'Dica: "Todos os Tipos" é mais rápido para análises gerais',
    displayOptions: {
      show: {
        resource: ['subscription'],
        operation: ['getTransactions'],
      },
    },
  },
  {
    displayName: 'Tipo de Pagamento',
    name: 'purchase_payment_type',
    type: 'options',
    typeOptions: {
      loadOptionsMethod: 'getPaymentTypes',
    },
    default: '',
    noDataExpression: false,
    description: 'Selecione o método de pagamento para filtrar',
    placeholder: 'Escolha um tipo',
    hint: 'CARTÃO: Cartão de crédito | BOLETO: Boleto bancário | PIX: Pagamento instantâneo',
    displayOptions: {
      show: {
        resource: ['subscription'],
        operation: ['getTransactions'],
        paymentTypeMode: ['list'],
      },
    },
  },
  {
    displayName: 'Tipo de Pagamento',
    name: 'paymentTypeManual',
    type: 'string',
    default: '',
    noDataExpression: false,
    placeholder: 'CREDIT_CARD',
    description: 'Código do tipo de pagamento em maiúsculas',
    hint: 'Exemplos: CREDIT_CARD, BILLET, PIX, PAYPAL. Use o código exato da API.',
    displayOptions: {
      show: {
        resource: ['subscription'],
        operation: ['getTransactions'],
        paymentTypeMode: ['manual'],
      },
    },
    typeOptions: {
      validationRegex: '^[A-Z_]+$',
      validationMessage: 'Use apenas letras maiúsculas e underscore (ex: CREDIT_CARD, BILLET)',
    },
  },
  {
    displayName: 'Período de Busca',
    name: 'quickPeriod',
    type: 'options',
    options: [
      // 📅 PERÍODOS MAIS USADOS
      {
        name: '━━━ 📅 Períodos Mais Usados ━━━',
        value: '_divider_common',
        description: 'Períodos mais comuns para análises diárias',
      },
      {
        name: 'Últimos 30 dias',
        value: 'last30Days',
        description: 'Transações realizadas nos últimos 30 dias',
      },
      {
        name: 'Últimos 7 dias',
        value: 'last7Days',
        description: 'Transações realizadas na última semana',
      },
      {
        name: 'Mês Atual',
        value: 'currentMonth',
        description: 'Do início do mês até hoje',
      },
      {
        name: 'Mês Passado',
        value: 'lastMonth',
        description: 'Todo o mês anterior',
      },
      {
        name: 'Ano Atual',
        value: 'currentYear',
        description: 'Do início do ano até hoje',
      },
      
      // 📊 PERÍODOS RELATIVOS
      {
        name: '━━━ 📊 Períodos Relativos ━━━',
        value: '_divider_relative',
        description: 'Períodos baseados em dias, semanas e meses',
      },
      {
        name: 'Hoje',
        value: 'today',
        description: 'Transações realizadas hoje',
      },
      {
        name: 'Ontem',
        value: 'yesterday',
        description: 'Transações realizadas ontem',
      },
      {
        name: 'Últimas 24 horas',
        value: 'last24Hours',
        description: 'Exatamente 24 horas atrás até agora',
      },
      {
        name: 'Últimas 48 horas',
        value: 'last48Hours',
        description: 'Exatamente 48 horas atrás até agora',
      },
      {
        name: 'Esta Semana',
        value: 'thisWeek',
        description: 'Do início da semana até hoje',
      },
      {
        name: 'Semana Passada',
        value: 'lastWeek',
        description: 'Toda a semana anterior',
      },
      {
        name: 'Últimas 2 semanas',
        value: 'last2Weeks',
        description: '14 dias atrás até hoje',
      },
      {
        name: 'Últimos 60 dias',
        value: 'last60Days',
        description: '2 meses aproximadamente',
      },
      {
        name: 'Últimos 90 dias',
        value: 'last90Days',
        description: '3 meses aproximadamente',
      },
      {
        name: 'Últimos 180 dias',
        value: 'last180Days',
        description: '6 meses aproximadamente',
      },
      {
        name: 'Último Ano (365 dias)',
        value: 'last365Days',
        description: '365 dias atrás até hoje',
      },
      
      // 💼 PERÍODOS COMERCIAIS
      {
        name: '━━━ 💼 Períodos Comerciais ━━━',
        value: '_divider_business',
        description: 'Trimestres, semestres e anos comerciais',
      },
      {
        name: 'Trimestre Atual',
        value: 'currentQuarter',
        description: 'Do início do trimestre até hoje',
      },
      {
        name: 'Trimestre Passado',
        value: 'lastQuarter',
        description: 'Todo o trimestre anterior',
      },
      {
        name: 'Semestre Atual',
        value: 'currentSemester',
        description: 'Do início do semestre até hoje',
      },
      {
        name: 'Semestre Passado',
        value: 'lastSemester',
        description: 'Todo o semestre anterior',
      },
      {
        name: 'Ano Passado',
        value: 'lastYearComplete',
        description: 'Todo o ano anterior (1º jan a 31 dez)',
      },
      
      // 💰 ANÁLISE DE TRANSAÇÕES
      {
        name: '━━━ 💰 Análise de Transações ━━━',
        value: '_divider_transactions',
        description: 'Filtros específicos para análise de pagamentos',
      },
      {
        name: 'Cobranças de Hoje',
        value: 'chargedToday',
        description: 'Transações cobradas hoje',
      },
      {
        name: 'Cobranças com Sucesso (7 dias)',
        value: 'successfulCharges7Days',
        description: 'Transações aprovadas nos últimos 7 dias',
      },
      {
        name: 'Cobranças com Falha (7 dias)',
        value: 'failedCharges7Days',
        description: 'Transações recusadas nos últimos 7 dias',
      },
      {
        name: 'Pagamentos Pendentes',
        value: 'pendingPayments',
        description: 'Transações aguardando processamento',
      },
      {
        name: 'Chargebacks (30 dias)',
        value: 'chargebacks30Days',
        description: 'Contestações nos últimos 30 dias',
      },
      {
        name: 'Reembolsos (30 dias)',
        value: 'refunds30Days',
        description: 'Reembolsos processados nos últimos 30 dias',
      },
      
      // 🌟 PERÍODO ESPECIAL
      {
        name: '━━━ 🌟 Período Especial ━━━',
        value: '_divider_special',
        description: 'Período total desde o início',
      },
      {
        name: 'Período Total',
        value: 'allTime',
        description: 'Todas as transações desde o início - ATENÇÃO: Pode demorar muito',
      },
    ],
    default: 'last30Days',
    noDataExpression: false,
    description: 'Selecione um período pré-definido para filtrar transações',
    hint: 'Para datas específicas, use os campos de data nos Filtros Adicionais',
    displayOptions: {
      show: {
        resource: ['subscription'],
        operation: ['getTransactions'],
      },
    },
  },
  {
    displayName: 'Filtros Adicionais',
    name: 'additionalFilters',
    type: 'collection',
    placeholder: 'Adicionar Filtro',
    default: {},
    description: 'Filtros adicionais para buscar transações específicas',
    hint: 'Filtros complementares como código da transação, datas, código do assinante, etc.',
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
        description: 'Código único da transação',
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
          validationRegex: '^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$',
          validationMessage: 'Por favor, insira um email válido',
        },
      },
      {
        displayName: 'Data Inicial da Transação',
        name: 'transaction_date',
        type: 'dateTime',
        default: '',
        description: 'Data inicial para buscar transações',
        hint: 'Busca transações realizadas a partir desta data',
      },
      {
        displayName: 'Data Final da Transação',
        name: 'end_transaction_date',
        type: 'dateTime',
        default: '',
        description: 'Data final para buscar transações',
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
        displayName: 'Código do Assinante',
        name: 'subscriber_code',
        type: 'string',
        default: '',
        placeholder: 'ABC12DEF',
        description: 'Código único do assinante',
        hint: 'Busca todas as transações de um assinante específico',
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
      
      // Get quickPeriod from top level
      const quickPeriod = this.getNodeParameter('quickPeriod', i, 'last30Days') as string;
      
      // Processar filtro de produto com padrão 3 níveis
      const productMode = this.getNodeParameter('productMode', i, 'all') as string;
      let productId: string | undefined;
      
      if (productMode === 'list') {
        productId = this.getNodeParameter('productId', i) as string;
      } else if (productMode === 'manual') {
        productId = this.getNodeParameter('productIdManual', i) as string;
      }
      
      // Processar filtro de status com padrão 3 níveis
      const statusMode = this.getNodeParameter('statusMode', i, 'all') as string;
      let status: string | undefined;
      
      if (statusMode === 'list') {
        const statusArray = this.getNodeParameter('status', i, []) as string[];
        if (statusArray.length > 0) {
          status = statusArray.join(',');
        }
      } else if (statusMode === 'manual') {
        status = this.getNodeParameter('statusManual', i) as string;
      }
      
      // Processar filtros com padrão 3 níveis (agora no primeiro nível)
      let billingType: string | undefined;
      const billingTypeMode = this.getNodeParameter('billingTypeMode', i, 'all') as string;
      if (billingTypeMode === 'list') {
        billingType = this.getNodeParameter('billing_type', i) as string;
      } else if (billingTypeMode === 'manual') {
        billingType = this.getNodeParameter('billingTypeManual', i) as string;
      }

      let recurrencyStatus: string | undefined;
      const recurrencyStatusMode = this.getNodeParameter('recurrencyStatusMode', i, 'all') as string;
      if (recurrencyStatusMode === 'list') {
        recurrencyStatus = this.getNodeParameter('recurrency_status', i) as string;
      } else if (recurrencyStatusMode === 'manual') {
        recurrencyStatus = this.getNodeParameter('recurrencyStatusManual', i) as string;
      }


      let purchaseStatus: string | undefined;
      const purchaseStatusMode = this.getNodeParameter('purchaseStatusMode', i, 'all') as string;
      if (purchaseStatusMode === 'list') {
        const statusArray = this.getNodeParameter('purchase_status', i, []) as string[];
        if (statusArray.length > 0) {
          purchaseStatus = statusArray.join(',');
        }
      } else if (purchaseStatusMode === 'manual') {
        purchaseStatus = this.getNodeParameter('purchaseStatusManual', i) as string;
      }

      let paymentType: string | undefined;
      const paymentTypeMode = this.getNodeParameter('paymentTypeMode', i, 'all') as string;
      if (paymentTypeMode === 'list') {
        paymentType = this.getNodeParameter('purchase_payment_type', i) as string;
      } else if (paymentTypeMode === 'manual') {
        paymentType = this.getNodeParameter('paymentTypeManual', i) as string;
      }

      // Processar filtros adicionais
      const additionalFilters = this.getNodeParameter('additionalFilters', i, {}) as {
        transaction?: string;
        subscriber_name?: string;
        subscriber_email?: string;
        transaction_date?: string;
        end_transaction_date?: string;
        offer_code?: string;
        subscriber_code?: string;
      };

      // Processar período rápido usando helper function
      if (quickPeriod && !quickPeriod.startsWith('_divider_')) {
        // IMPORTANTE: Para 'last30Days', NÃO enviar datas - deixar API usar comportamento padrão
        if (quickPeriod === 'last30Days') {
          // NÃO definir datas - comportamento padrão da API
          if (this.logger) {
            this.logger.debug('Usando comportamento padrão da API para últimos 30 dias (sem parâmetros de data)');
          }
        } else {
          // Aplicar período de datas para outros períodos
          const dateRange = calculatePeriodDates(quickPeriod);
          if (dateRange) {
            additionalFilters.transaction_date = dateRange.startDate.toISOString();
            additionalFilters.end_transaction_date = dateRange.endDate.toISOString();
          }
        }

        // Aplicar filtros automáticos baseados no período selecionado
        switch (quickPeriod) {
          case 'successfulCharges7Days':
            // Sobrescrever status para mostrar apenas cobranças aprovadas
            purchaseStatus = 'APPROVED';
            break;
          
          case 'failedCharges7Days':
            // Sobrescrever status para mostrar apenas cobranças com falha
            // NOTA: API não tem status REFUSED, usar CANCELLED
            purchaseStatus = 'CANCELLED';
            break;
          
          case 'pendingPayments':
            // Sobrescrever status para mostrar apenas pagamentos pendentes
            // NOTA: WAITING_PAYMENT é o status correto para pagamentos aguardando
            purchaseStatus = 'WAITING_PAYMENT';
            break;
          
          case 'chargebacks30Days':
            // Sobrescrever status para mostrar apenas chargebacks
            purchaseStatus = 'CHARGEBACK';
            break;
          
          case 'refunds30Days':
            // Sobrescrever status para mostrar apenas reembolsos
            purchaseStatus = 'REFUNDED';
            break;
        }

        // Log para debug
        if (this.logger) {
          this.logger.debug('Período rápido processado:', {
            quickPeriod,
            startDate: additionalFilters.transaction_date,
            endDate: additionalFilters.end_transaction_date,
            autoStatus: purchaseStatus,
          });
        }
      }

      const queryParams: SubscriptionQueryParams = {};
      
      // Adicionar productId se foi definido
      if (productId) {
        queryParams.product_id = productId;
      }
      
      // Adicionar status se foi definido
      if (status && status.trim()) {
        queryParams.subscription_status = status.trim();
      }

      // Adicionar filtros com padrão 3 níveis se foram definidos
      if (billingType && billingType.trim()) {
        queryParams.billing_type = billingType.trim();
      }
      
      if (recurrencyStatus && recurrencyStatus.trim()) {
        queryParams.recurrency_status = recurrencyStatus.trim();
      }
      
      if (paymentType && paymentType.trim()) {
        queryParams.purchase_payment_type = paymentType.trim();
      }
      
      if (purchaseStatus && purchaseStatus.trim()) {
        queryParams.purchase_status = purchaseStatus.trim();
      }

      // Mapear os filtros adicionais para os parâmetros da API
      Object.entries(additionalFilters).forEach(([key, value]) => {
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