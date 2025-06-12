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
import { convertToTimestamp, calculatePeriodDates } from '../../helpers/dateUtils';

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
    placeholder: '1234567',
    description: 'ID completo do produto',
    hint: 'Use o ID exato como aparece na Hotmart',
    displayOptions: {
      show: {
        resource: ['sales'],
        operation: ['getParticipantesVendas'],
        productFilterMode: ['manual'],
      },
    },
    typeOptions: {
      validationRegex: "^[0-9]+$",
      validationMessage: "Formato inválido. Use apenas números (ex: 1234567)",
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
        operation: ['getParticipantesVendas'],
      },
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
      // Data Inicial
      {
        displayName: 'Data Inicial',
        name: 'startDate',
        type: 'dateTime',
        default: '',
        description: 'Data inicial do período',
        hint: 'Se não informada, a API retorna apenas os últimos 30 dias',
      },
      // Data Final
      {
        displayName: 'Data Final',
        name: 'endDate',
        type: 'dateTime',
        default: '',
        description: 'Data final do período',
        hint: 'Se não informada, busca até a data atual',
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
      }
      
      const commissionAsMode = this.getNodeParameter('commissionAsMode', i, 'all') as string;
      let commissionAs: string | undefined;
      if (commissionAsMode === 'list') {
        commissionAs = this.getNodeParameter('commissionAs', i) as string;
      } else if (commissionAsMode === 'manual') {
        commissionAs = this.getNodeParameter('commissionAsManual', i) as string;
      }
      
      const transactionStatusMode = this.getNodeParameter('transactionStatusMode', i, 'all') as string;
      let transactionStatus: string | undefined;
      if (transactionStatusMode === 'list') {
        transactionStatus = this.getNodeParameter('transactionStatus', i) as string;
      } else if (transactionStatusMode === 'manual') {
        transactionStatus = this.getNodeParameter('transactionStatusManual', i) as string;
      }
      
      // Get quickPeriod do nível principal
      const quickPeriod = this.getNodeParameter('quickPeriod', i, 'last30Days') as string;
      
      const filters = this.getNodeParameter('filters', i, {}) as {
        startDate?: string;
        endDate?: string;
        transaction?: string;
        buyerName?: string;
        affiliateName?: string;
        buyerEmail?: string;
        salesSource?: string;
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

      const queryParams: SalesQueryParams = {};

      // Adicionar campos de primeiro nível processados
      if (productId) {
        queryParams.product_id = String(productId).trim();
      }
      if (commissionAs) {
        queryParams.commission_as = String(commissionAs).trim();
      }
      if (transactionStatus) {
        queryParams.transaction_status = String(transactionStatus).trim();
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
