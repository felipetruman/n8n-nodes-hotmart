import type { IExecuteFunctions, INodeExecutionData, INodeProperties, IDataObject } from 'n8n-workflow';
import { hotmartApiRequest } from '../../transport/request';
import type { SalesQueryParams } from '../../types';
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
        operation: ['getComissoesVendas'],
      },
    },
    default: false,
    description: 'Se ativado, retorna todas as comissões. Se desativado, retorna até o limite especificado',
    hint: 'Use com cuidado - muitas comissões podem demorar para processar',
  },
  {
    ...limitOption,
    displayOptions: {
      show: {
        resource: ['sales'],
        operation: ['getComissoesVendas'],
        returnAll: [false],
      },
    },
    default: 50,
    description: 'Número máximo de comissões a retornar por página',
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
        operation: ['getComissoesVendas'],
      },
    },
    default: 100,
    description: 'Número total máximo de comissões a retornar',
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
        description: 'Buscar comissões de todos os produtos (padrão)',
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
    description: 'Como você deseja filtrar as comissões por produto?',
    hint: 'Veja comissões de produtos específicos ou análise geral',
    displayOptions: {
      show: {
        resource: ['sales'],
        operation: ['getComissoesVendas'],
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
    description: 'Selecione o produto para analisar comissões',
    placeholder: 'Escolha um produto...',
    hint: 'Veja comissões de um produto específico',
    displayOptions: {
      show: {
        resource: ['sales'],
        operation: ['getComissoesVendas'],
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
        operation: ['getComissoesVendas'],
        productFilterMode: ['manual'],
      },
    },
    typeOptions: {
      validationRegex: "^[0-9]+$",
      validationMessage: "Formato inválido. Use apenas números (ex: 1234567)",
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
        description: 'Comissões com qualquer status de transação (padrão)',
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
    hint: 'Comissões podem variar conforme status da venda',
    displayOptions: {
      show: {
        resource: ['sales'],
        operation: ['getComissoesVendas'],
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
    hint: 'Status da venda que gerou a comissão',
    displayOptions: {
      show: {
        resource: ['sales'],
        operation: ['getComissoesVendas'],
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
        operation: ['getComissoesVendas'],
        transactionStatusMode: ['manual'],
      },
    },
    typeOptions: {
      validationRegex: '^[A-Z_]+$',
      validationMessage: 'Use apenas letras maiúsculas e underscore (ex: APPROVED)',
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
        description: 'Comissões com qualquer papel na venda (padrão)',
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
    hint: 'Veja comissões como produtor, afiliado ou co-produtor',
    displayOptions: {
      show: {
        resource: ['sales'],
        operation: ['getComissoesVendas'],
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
    hint: 'PRODUCER = Produtor, AFFILIATE = Afiliado, CO_PRODUCER = Co-produtor',
    displayOptions: {
      show: {
        resource: ['sales'],
        operation: ['getComissoesVendas'],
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
        operation: ['getComissoesVendas'],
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
        description: 'Períodos mais comuns para análises de comissões',
      },
      {
        name: 'Últimos 30 dias',
        value: 'last30Days',
        description: 'Comissões dos últimos 30 dias',
      },
      {
        name: 'Últimos 7 dias',
        value: 'last7Days',
        description: 'Comissões da última semana',
      },
      {
        name: 'Hoje',
        value: 'today',
        description: 'Comissões de hoje',
      },
      {
        name: 'Ontem',
        value: 'yesterday',
        description: 'Comissões de ontem',
      },
      {
        name: 'Mês Atual',
        value: 'currentMonth',
        description: 'Comissões do mês atual',
      },
      {
        name: 'Mês Passado',
        value: 'lastMonth',
        description: 'Comissões do mês anterior completo',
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
        description: 'Comissões da última Black Friday',
      },
      {
        name: 'Cyber Monday (Última)',
        value: 'cyberMonday',
        description: 'Segunda-feira após Black Friday',
      },
      {
        name: 'Natal (Último)',
        value: 'lastChristmas',
        description: 'Comissões do período natalino',
      },
      {
        name: 'Dia dos Namorados',
        value: 'valentinesDay',
        description: 'Comissões do Dia dos Namorados',
      },
      {
        name: 'Dia das Mães',
        value: 'mothersDay',
        description: 'Comissões do Dia das Mães',
      },
      {
        name: 'Dia dos Pais',
        value: 'fathersDay',
        description: 'Comissões do Dia dos Pais',
      },
      {
        name: 'Páscoa',
        value: 'easter',
        description: 'Comissões da semana da Páscoa',
      },
      {
        name: 'Carnaval',
        value: 'carnival',
        description: 'Comissões do período de Carnaval',
      },
      
      // 📈 ANÁLISES DE COMISSÕES
      {
        name: '━━━ 📈 Análises de Comissões ━━━',
        value: '_divider_commission_analysis',
        description: 'Períodos para análise de desempenho',
      },
      {
        name: 'Comparar com Mês Anterior',
        value: 'previousPeriod',
        description: 'Mesmo período do mês passado',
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
        name: 'Últimas 24 horas',
        value: 'last24Hours',
        description: 'Exatamente 24 horas atrás',
      },
      {
        name: 'Últimas 48 horas',
        value: 'last48Hours',
        description: 'Exatamente 48 horas atrás',
      },
      {
        name: 'Últimos 90 dias',
        value: 'last90Days',
        description: '3 meses de comissões',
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
        name: 'Ano Atual',
        value: 'currentYear',
        description: 'Do início do ano até hoje',
      },
      {
        name: 'Ano Passado',
        value: 'lastYearComplete',
        description: 'Todo o ano anterior',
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
        description: 'Todas as comissões desde o início - ATENÇÃO: Pode demorar vários minutos.',
      },
    ],
    default: 'last30Days',
    noDataExpression: false,
    description: 'Selecione um período pré-definido para filtrar comissões',
    hint: 'Para datas específicas, use os campos de data nos Filtros',
    displayOptions: {
      show: {
        resource: ['sales'],
        operation: ['getComissoesVendas'],
      },
    },
  },
  
  {
    displayName: 'Filtros',
    name: 'filters',
    type: 'collection',
    placeholder: 'Adicionar Filtro',
    default: {},
    description: 'Configure filtros para refinar sua busca de comissões',
    hint: 'Combine múltiplos filtros para análise detalhada de ganhos',
    displayOptions: {
      show: {
        resource: ['sales'],
        operation: ['getComissoesVendas'],
      },
    },
    options: [
      /* 1 */
      {
        displayName: 'Data Inicial',
        name: 'startDate',
        type: 'dateTime',
        default: '',
        description: 'Data inicial do período',
        hint: 'Se não informada, a API retorna apenas os últimos 30 dias',
      },
      /* 3 */
      {
        displayName: 'Data Final',
        name: 'endDate',
        type: 'dateTime',
        default: '',
        description: 'Data final do período',
        hint: 'Se não informada, busca até a data atual',
      },
      /* 4 */
      {
        displayName: 'Código da Transação',
        name: 'transaction',
        type: 'string',
        default: '',
        description: 'Código único da transação para buscar comissão específica. Exemplo: HP12345678901234',
        hint: 'Útil para verificar comissão de uma venda específica',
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
      }
      
      const transactionStatusMode = this.getNodeParameter('transactionStatusMode', i, 'all') as string;
      let transactionStatus: string | undefined;
      if (transactionStatusMode === 'list') {
        transactionStatus = this.getNodeParameter('transactionStatus', i) as string;
      } else if (transactionStatusMode === 'manual') {
        transactionStatus = this.getNodeParameter('transactionStatusManual', i) as string;
      }
      
      // Processar campo com padrão 3 níveis - COMISSIONADO COMO
      const commissionAsMode = this.getNodeParameter('commissionAsMode', i, 'all') as string;
      let commissionAs: string | undefined;
      if (commissionAsMode === 'list') {
        commissionAs = this.getNodeParameter('commissionAs', i) as string;
      } else if (commissionAsMode === 'manual') {
        commissionAs = this.getNodeParameter('commissionAsManual', i) as string;
      }
      
      // Get quickPeriod do nível principal
      const quickPeriod = this.getNodeParameter('quickPeriod', i, 'last30Days') as string;
      
      const filters = this.getNodeParameter('filters', i, {}) as {
        startDate?: string;
        endDate?: string;
        transaction?: string;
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
            this.logger.debug('Período rápido calculado para comissões:', {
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

      if (productId) {
        queryParams.product_id = String(productId).trim();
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
      if (commissionAs) {
        queryParams.commission_as = String(commissionAs).trim();
      }

      let responseData;

      if (returnAll) {
        // Usar o helper de paginação para buscar TODAS as páginas
        const items = await getAllItems.call(this, {
          maxResults,
          resource: 'sales',
          operation: 'getComissoesVendas',
          query: queryParams,
        });
        responseData = { items };
      } else {
        const limit = this.getNodeParameter('limit', i, 50) as number;
        queryParams.max_results = limit;
        responseData = await hotmartApiRequest.call(
          this,
          'GET',
          '/payments/api/v1/sales/commissions',
          {},
          queryParams
        );
      }

      const executionData = this.helpers.constructExecutionMetaData(
        this.helpers.returnJsonArray((responseData as IDataObject & { items?: IDataObject[] }).items || []),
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
