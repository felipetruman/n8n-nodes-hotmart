import type { IExecuteFunctions, INodeExecutionData, INodeProperties } from 'n8n-workflow';
import { hotmartApiRequestTyped } from '../../transport/requestTyped';
import type { SalesQueryParams, SalesHistoryItem } from '../../types';
import {
  returnAllOption,
  limitOption,
  maxResultsOption,
  transactionStatusOptions,
  paymentTypeOptions,
  commissionAsOptions,
} from '../common.descriptions';
import { formatOutput } from '../../helpers/outputFormatter';
import { buildQueryParams } from '../../helpers/queryBuilder';
import { calculatePeriodDates } from '../../helpers/dateUtils';

type SalesHistoryResponse = { items: SalesHistoryItem[]; page_info?: { next_page_token?: string } };

export const description: INodeProperties[] = [
  {
    ...returnAllOption,
    displayOptions: {
      show: {
        resource: ['sales'],
        operation: ['getHistoricoVendas'],
      },
    },
    default: false,
    description: 'Se ativado, retorna todas as vendas. Se desativado, retorna até o limite especificado',
    hint: 'Use com cuidado - históricos grandes podem demorar para processar',
  },
  {
    ...limitOption,
    displayOptions: {
      show: {
        resource: ['sales'],
        operation: ['getHistoricoVendas'],
        returnAll: [false],
      },
    },
    default: 50,
    description: 'Número máximo de vendas a retornar por página',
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
        operation: ['getHistoricoVendas'],
        returnAll: [false],
      },
    },
    default: 100,
    description: 'Número total máximo de vendas a retornar',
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
        description: 'Buscar vendas de todos os produtos (padrão)',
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
    description: 'Como você deseja filtrar as vendas por produto?',
    hint: 'Dica: "Todos os Produtos" é mais rápido para análises gerais',
    displayOptions: {
      show: {
        resource: ['sales'],
        operation: ['getHistoricoVendas'],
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
    description: 'Selecione o produto para filtrar as vendas. IMPORTANTE: O valor enviado será o ID numérico do produto.',
    placeholder: 'Digite para buscar...',
    hint: 'AI AGENTS: Este campo retorna o ID numérico (value) do produto, não o nome (name).',
    displayOptions: {
      show: {
        resource: ['sales'],
        operation: ['getHistoricoVendas'],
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
    placeholder: '1234567',
    description: 'ID numérico do produto (7 dígitos). Use apenas números, não o nome do produto.',
    hint: 'Digite apenas números. Exemplo: 1234567. Se você tem "Escola de Automação", use o ID numérico correspondente.',
    displayOptions: {
      show: {
        resource: ['sales'],
        operation: ['getHistoricoVendas'],
        productFilterMode: ['manual'],
      },
    },
    typeOptions: {
      validationRegex: '^[0-9]+$',
      validationMessage: 'Use apenas números. O ID do produto deve conter apenas dígitos (ex: 1234567)',
    },
  },
  
  // 2. STATUS DA TRANSAÇÃO - 3 níveis
  {
    displayName: 'Filtrar por Status da Transação',
    name: 'transactionStatusMode',
    type: 'options',
    options: [
      {
        name: 'Todos os Status',
        value: 'all',
        description: 'Histórico com qualquer status de transação (padrão)',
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
    hint: 'Analise vendas por status específico',
    displayOptions: {
      show: {
        resource: ['sales'],
        operation: ['getHistoricoVendas'],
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
    hint: 'Cada status tem uma descrição detalhada ao passar o mouse',
    displayOptions: {
      show: {
        resource: ['sales'],
        operation: ['getHistoricoVendas'],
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
        operation: ['getHistoricoVendas'],
        transactionStatusMode: ['manual'],
      },
    },
    typeOptions: {
      validationRegex: '^[A-Z_]+$',
      validationMessage: 'Use apenas letras maiúsculas e underscore (ex: APPROVED)',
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
        description: 'Histórico com qualquer forma de pagamento (padrão)',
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
    hint: 'Compare histórico por método de pagamento',
    displayOptions: {
      show: {
        resource: ['sales'],
        operation: ['getHistoricoVendas'],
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
    hint: 'CREDIT_CARD = Cartão, BILLET = Boleto, PIX = Pix',
    displayOptions: {
      show: {
        resource: ['sales'],
        operation: ['getHistoricoVendas'],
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
        operation: ['getHistoricoVendas'],
        paymentTypeMode: ['manual'],
      },
    },
    typeOptions: {
      validationRegex: '^[A-Z_]+$',
      validationMessage: 'Use apenas letras maiúsculas e underscore (ex: CREDIT_CARD)',
    },
  },
  
  // 3. COMISSIONADO COMO - 3 níveis
  {
    displayName: 'Filtrar por Comissionado Como',
    name: 'commissionAsMode',
    type: 'options',
    options: [
      {
        name: 'Todos os Papéis',
        value: 'all',
        description: 'Histórico com qualquer papel na venda (padrão)',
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
    description: 'Como você deseja filtrar por seu papel na venda?',
    hint: 'Veja histórico por papel: produtor, afiliado, co-produtor',
    displayOptions: {
      show: {
        resource: ['sales'],
        operation: ['getHistoricoVendas'],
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
    description: 'Selecione seu papel na venda para filtrar',
    placeholder: 'Escolha um papel...',
    hint: 'Filtra vendas onde você participou com esse papel',
    displayOptions: {
      show: {
        resource: ['sales'],
        operation: ['getHistoricoVendas'],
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
        operation: ['getHistoricoVendas'],
        commissionAsMode: ['manual'],
      },
    },
    typeOptions: {
      validationRegex: '^[A-Z_]+$',
      validationMessage: 'Use apenas letras maiúsculas e underscore (ex: PRODUCER)',
    },
  },
  
  // PERÍODO DE BUSCA - Campo principal antes dos filtros
  {
    displayName: 'Período de Busca',
    name: 'quickPeriod',
    type: 'options',
    options: [
      // 📅 PERÍODOS MAIS USADOS
      {
        name: '━━━ 📅 Períodos Mais Usados ━━━',
        value: '_divider_common',
        description: 'Períodos mais comuns para análises de vendas',
      },
      {
        name: 'Últimos 30 dias',
        value: 'last30Days',
        description: 'Vendas dos últimos 30 dias',
      },
      {
        name: 'Últimos 7 dias',
        value: 'last7Days',
        description: 'Vendas da última semana',
      },
      {
        name: 'Hoje',
        value: 'today',
        description: 'Vendas de hoje',
      },
      {
        name: 'Ontem',
        value: 'yesterday',
        description: 'Vendas de ontem',
      },
      {
        name: 'Mês Atual',
        value: 'currentMonth',
        description: 'Vendas do mês atual',
      },
      {
        name: 'Mês Passado',
        value: 'lastMonth',
        description: 'Vendas do mês anterior completo',
      },
      
      // 🛍️ PERÍODOS SAZONAIS DE VENDAS
      {
        name: '━━━ 🛍️ Datas Comerciais ━━━',
        value: '_divider_seasonal',
        description: 'Períodos importantes para vendas',
      },
      {
        name: 'Black Friday (Última)',
        value: 'lastBlackFriday',
        description: 'Vendas da última Black Friday (4ª sexta de novembro)',
      },
      {
        name: 'Cyber Monday (Última)',
        value: 'cyberMonday',
        description: 'Segunda-feira após Black Friday',
      },
      {
        name: 'Natal (Último)',
        value: 'lastChristmas',
        description: 'Vendas do período natalino (15 a 31 de dezembro)',
      },
      {
        name: 'Dia dos Namorados',
        value: 'valentinesDay',
        description: 'Vendas do Dia dos Namorados (5 a 12 de junho)',
      },
      {
        name: 'Dia das Mães',
        value: 'mothersDay',
        description: 'Vendas do Dia das Mães (semana antes até o dia)',
      },
      {
        name: 'Dia dos Pais',
        value: 'fathersDay',
        description: 'Vendas do Dia dos Pais (semana antes até o dia)',
      },
      {
        name: 'Páscoa',
        value: 'easter',
        description: 'Vendas da semana da Páscoa',
      },
      {
        name: 'Carnaval',
        value: 'carnival',
        description: 'Vendas do período de Carnaval',
      },
      
      // 📈 ANÁLISES DE VENDAS
      {
        name: '━━━ 📈 Análises de Vendas ━━━',
        value: '_divider_sales_analysis',
        description: 'Períodos para análise de desempenho',
      },
      {
        name: 'Comparar com Mês Anterior',
        value: 'previousPeriod',
        description: 'Mesmo período do mês passado para comparação',
      },
      {
        name: 'Comparar com Ano Anterior',
        value: 'samePeridLastYear',
        description: 'Mesmo período do ano passado',
      },
      
      // 📊 PERÍODOS RELATIVOS
      {
        name: '━━━ 📊 Períodos Relativos ━━━',
        value: '_divider_relative',
        description: 'Períodos baseados em dias, semanas e meses',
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
        name: 'Ano Atual',
        value: 'currentYear',
        description: 'Do início do ano até hoje',
      },
      {
        name: 'Ano Passado',
        value: 'lastYearComplete',
        description: 'Todo o ano anterior (1º jan a 31 dez)',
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
        description: 'Desde a primeira venda até hoje - ATENÇÃO: Pode demorar vários minutos dependendo do volume de dados.',
      },
    ],
    default: 'last30Days',
    noDataExpression: false,
    description: 'Selecione um período pré-definido para filtrar vendas',
    hint: 'Para datas específicas, use os campos de data nos Filtros',
    displayOptions: {
      show: {
        resource: ['sales'],
        operation: ['getHistoricoVendas'],
      },
    },
  },
  
  {
    displayName: 'Filtros',
    name: 'filters',
    type: 'collection',
    placeholder: 'Adicionar Filtro',
    default: {},
    description: 'Configure filtros para refinar sua busca de vendas',
    hint: 'Combine múltiplos filtros para resultados mais precisos',
    displayOptions: {
      show: {
        resource: ['sales'],
        operation: ['getHistoricoVendas'],
      },
    },
    options: [
      // Data Inicial
      {
        displayName: 'Data Inicial',
        name: 'startDate',
        type: 'dateTime',
        default: '',
        description: 'Data inicial do período',
        hint: 'Se não informada, a API retorna apenas os últimos 30 dias',
      },
      // 4. Data Final
      {
        displayName: 'Data Final',
        name: 'endDate',
        type: 'dateTime',
        default: '',
        description: 'Data final do período',
        hint: 'Se não informada, busca até a data atual',
      },
      // 4. Origem da Venda (SRC)
      {
        displayName: 'Origem da Venda (SRC)',
        name: 'salesSource',
        type: 'string',
        default: '',
        description: 'Código de rastreamento da origem da venda (parâmetro src). Exemplo: facebook_ads',
        hint: 'Use para rastrear vendas de campanhas específicas',
        placeholder: 'nome_da_campanha',
      },
      // 5. Código da Transação
      {
        displayName: 'Código da Transação',
        name: 'transaction',
        type: 'string',
        default: '',
        description: 'Código único da transação na Hotmart. Exemplo: HP12345678901234',
        hint: 'Útil para buscar uma venda específica',
        placeholder: 'HP12345678901234',
      },
      // 6. Nome do Comprador
      {
        displayName: 'Nome do Comprador',
        name: 'buyerName',
        type: 'string',
        default: '',
        description: 'Nome completo ou parcial do comprador',
        hint: 'A busca é case-insensitive',
        placeholder: 'João Silva',
      },
      // 7. E-mail do Comprador (corrigido)
      {
        displayName: 'E-mail do Comprador',
        name: 'buyerEmail',
        type: 'string',
        default: '',
        description: 'E-mail completo do comprador',
        hint: 'Digite o e-mail exato para resultados precisos',
        placeholder: 'cliente@exemplo.com',
        typeOptions: {
          validation: {
            email: true,
          },
        },
      },
      // 10. Código da Oferta
      {
        displayName: 'Código da Oferta',
        name: 'offerCode',
        type: 'string',
        default: '',
        description: 'Código da oferta/funil específico. Exemplo: offer_abc123',
        hint: 'Encontre no painel Hotmart > Produto > Ofertas',
        placeholder: 'offer_abc123',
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
      // Processar campos com padrão 3 níveis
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
      
      // Get quickPeriod do nível principal
      const quickPeriod = this.getNodeParameter('quickPeriod', i, 'last30Days') as string;
      
      const filters = this.getNodeParameter('filters', i, {}) as {
        dateRange?: string;
        startDate?: string;
        endDate?: string;
        salesSource?: string;
        transaction?: string;
        buyerName?: string;
        buyerEmail?: string;
        offerCode?: string;
      };
      
      // Processar período rápido se não for divider
      if (quickPeriod && !quickPeriod.startsWith('_divider_')) {
        // Tratamento especial para last30Days - usar comportamento padrão da API
        if (quickPeriod === 'last30Days') {
          // NÃO enviar parâmetros de data - deixar a API usar seu padrão de 30 dias
          delete filters.startDate;
          delete filters.endDate;
          
          this.logger.debug('Usando comportamento padrão da API para últimos 30 dias');
        } else {
          // Para outros períodos, calcular as datas
          const dateRange = calculatePeriodDates(quickPeriod);
          
          if (dateRange) {
            // Sobrescrever os campos de data com as datas calculadas
            filters.startDate = dateRange.startDate.toISOString();
            filters.endDate = dateRange.endDate.toISOString();
            
            // Log para debug
            this.logger.debug('Período rápido calculado para vendas:', {
              quickPeriod: quickPeriod,
              startDate: filters.startDate,
              endDate: filters.endDate,
            });
          } else {
            // Período não reconhecido
            this.logger.warn(`Período rápido não reconhecido: ${quickPeriod}`);
          }
        }
      }

      // Processar campos com padrão 3 níveis - PRODUTO
      const productFilterMode = this.getNodeParameter('productFilterMode', i, 'all') as string;
      let productId: string | undefined;
      if (productFilterMode === 'list') {
        productId = this.getNodeParameter('productId', i) as string;
      } else if (productFilterMode === 'manual') {
        productId = this.getNodeParameter('productIdManual', i) as string;
        if (productId && !/^\d+$/.test(productId)) {
          throw new Error(`ID do produto inválido: "${productId}". Deve conter apenas números.`);
        }
      }

      // Criar objeto de filtros limpo
      const cleanFilters = { ...filters } as any;
      
      // IMPORTANTE: Remover dateRange pois deve ser processado separadamente
      delete cleanFilters.dateRange;
      
      // Processar dateRange se existir
      if (filters && filters.dateRange) {
        try {
          const dateRangeData = JSON.parse(filters.dateRange);
          if (dateRangeData.start) {
            cleanFilters.startDate = dateRangeData.start;
          }
          if (dateRangeData.end) {
            cleanFilters.endDate = dateRangeData.end;
          }
        } catch (error) {
          // Se não conseguir fazer parse, ignora dateRange
          this.logger.warn('Erro ao processar dateRange:', error);
        }
      }
      
      // Adicionar campos de primeiro nível processados
      if (productId) {
        cleanFilters.productId = String(productId).trim();
      }
      if (transactionStatus) {
        cleanFilters.transactionStatus = String(transactionStatus).trim();
      }
      if (paymentType) {
        cleanFilters.paymentType = String(paymentType).trim();
      }
      if (commissionAs) {
        cleanFilters.commissionAs = String(commissionAs).trim();
      }

      // Mapeamento de campos e campos de data
      const fieldMapping = {
        productId: 'product_id',
        transactionStatus: 'transaction_status',
        startDate: 'start_date',
        endDate: 'end_date',
        buyerEmail: 'buyer_email',
        buyerName: 'buyer_name',
        salesSource: 'sales_source',
        paymentType: 'payment_type',
        offerCode: 'offer_code',
        commissionAs: 'commission_as',
      };

      const dateFields = ['startDate', 'endDate'];

      // Usar buildQueryParams para construir os parâmetros
      const queryParams = buildQueryParams(cleanFilters, fieldMapping, dateFields) as SalesQueryParams;

      // Campo que não precisa de mapeamento
      if (filters && filters.transaction) {
        queryParams.transaction = filters.transaction;
      }

      if (returnAll) {
        // SOLUÇÃO DIRETA: Implementação manual de paginação
        // Inicializar com valor máximo permitido pela API (500)
        queryParams.max_results = 500;

        // Resultados acumulados
        const allItems: SalesHistoryItem[] = [];
        let hasMorePages = true;

        // Loop manual de paginação
        while (hasMorePages) {
          // Log para depuração
          this.logger.debug(
            '\n[Paginação manual] Requisição com parâmetros:',
            queryParams
          );

          // Fazer requisição
          const response = await hotmartApiRequestTyped<SalesHistoryResponse>(
            this,
            'GET',
            '/payments/api/v1/sales/history',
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

        // Usar formatação de saída padronizada
        const executionData = formatOutput.call(this, allItems, i);

        allReturnData.push(...executionData);
      } else {
        const limit = this.getNodeParameter('limit', i, 50) as number;
        queryParams.max_results = limit;

        const response = await hotmartApiRequestTyped<SalesHistoryResponse>(
          this,
          'GET',
          '/payments/api/v1/sales/history',
          {},
          queryParams
        );

        // Processar resultados para o caso onde returnAll=false
        const items = response.items || [];

        // Usar formatação de saída padronizada
        const executionData = formatOutput.call(this, items, i);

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
