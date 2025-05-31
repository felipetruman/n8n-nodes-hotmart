/**
 * Get all subscriptions operation for Hotmart - AI Enhanced
 * @module subscription/getAll
 * @description Retrieves subscriptions from Hotmart with AI-enhanced filtering options
 */

import type { IExecuteFunctions, INodeExecutionData } from 'n8n-workflow';
import type { INodePropertiesWithAI } from '../../types/ai.types';
import { hotmartApiRequestTyped } from '../../transport/requestTyped';
import type { SubscriptionQueryParams, SubscriptionItem } from '../../types';
import {
  returnAllOption,
  limitOption,
  maxResultsOption,
} from '../common.descriptions';
import { formatOutput } from '../../helpers/outputFormatter';
import { buildQueryParams } from '../../helpers/queryBuilder';

type SubscriptionListResponse = { items: SubscriptionItem[]; page_info?: { next_page_token?: string } };

/**
 * AI-Enhanced operation description for the UI
 * @type {INodePropertiesWithAI[]}
 * @description Defines properties and filters with complete AI context
 */
export const description: INodePropertiesWithAI[] = [
  {
    ...returnAllOption,
    default: false,
    description: 'Se deve retornar todos os resultados ou apenas um conjunto limitado. Para grandes volumes de dados, recomenda-se usar paginação (returnAll: false)',
    hint: 'Atenção: Retornar todos os resultados pode demorar em bases com muitas assinaturas. Use filtros para reduzir o volume',
    displayOptions: {
      show: {
        resource: ['subscription'],
        operation: ['getAll'],
      },
    },
    aiContext: {
      naturalLanguageMap: {
        'todas': true,
        'todas as assinaturas': true,
        'tudo': true,
        'completo': true,
        'apenas algumas': false,
        'limitado': false,
        'primeiras': false,
        'paginado': false,
      },
      examples: [
        { input: 'buscar todas as assinaturas ativas', value: true },
        { input: 'apenas as primeiras 10 assinaturas', value: false },
        { input: 'listar tudo', value: true },
        { input: 'resultado paginado', value: false },
      ],
      recommendation: 'Use false para grandes volumes de dados (>1000 registros)',
      decisionHint: 'Se não houver menção específica sobre quantidade, use false para melhor performance',
    },
  },
  {
    ...limitOption,
    default: 50,
    description: 'Quantos resultados retornar por vez. Máximo: 500',
    typeOptions: {
      minValue: 1,
      maxValue: 500,
    },
    displayOptions: {
      show: {
        resource: ['subscription'],
        operation: ['getAll'],
        returnAll: [false],
      },
    },
    aiContext: {
      naturalLanguageMap: {
        'dez': 10,
        'vinte': 20,
        'cinquenta': 50,
        'cem': 100,
        'duzentos': 200,
        'quinhentos': 500,
        'máximo': 500,
      },
      examples: [
        { input: 'primeiras 10 assinaturas', value: 10 },
        { input: 'top 100', value: 100 },
        { input: 'limite máximo', value: 500 },
      ],
      defaultChoice: 50,
      recommendation: 'Use 50-100 para análises rápidas, 500 para exports',
    },
  },
  {
    ...maxResultsOption,
    default: 100,
    description: 'Número máximo de itens a retornar por página ao paginar. Valor máximo: 500',
    typeOptions: {
      minValue: 1,
      maxValue: 500,
    },
    displayOptions: {
      show: {
        resource: ['subscription'],
        operation: ['getAll'],
        returnAll: [false],
      },
    },
    aiContext: {
      naturalLanguageMap: {
        'página pequena': 50,
        'página média': 100,
        'página grande': 500,
      },
      defaultChoice: 100,
      recommendation: 'Use 100 para balancear performance e quantidade de dados',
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
        description: 'Buscar assinaturas de todos os produtos (padrão)',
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
    description: 'Como você deseja filtrar as assinaturas por produto?',
    hint: 'Dica: "Todos os Produtos" é mais rápido para análises gerais',
    displayOptions: {
      show: {
        resource: ['subscription'],
        operation: ['getAll'],
      },
    },
    aiContext: {
      naturalLanguageMap: {
        'todos os produtos': 'all',
        'qualquer produto': 'all',
        'sem filtro de produto': 'all',
        'produto específico': 'list',
        'escolher produto': 'list',
        'selecionar produto': 'list',
        'digitar id': 'manual',
        'id manual': 'manual',
        'inserir id': 'manual',
      },
      defaultChoice: 'all',
      decisionHint: 'Use "all" se não houver menção específica de produto',
      examples: [
        { input: 'assinaturas do produto X', value: 'list' },
        { input: 'todas as assinaturas', value: 'all' },
        { input: 'produto prod_123', value: 'manual' },
      ],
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
    description: 'Selecione o produto para filtrar as assinaturas',
    placeholder: 'Digite para buscar...',
    displayOptions: {
      show: {
        resource: ['subscription'],
        operation: ['getAll'],
        productMode: ['list'],
      },
    },
    aiContext: {
      extractionPatterns: [
        /produto\s+["']([^"']+)["']/i,
        /\bprod_[a-zA-Z0-9]+\b/,
        /produto\s+(\w+)/i,
      ],
      commonValues: {
        'curso': 'prod_curso_principal',
        'ebook': 'prod_ebook_bonus',
        'mentoria': 'prod_mentoria_vip',
        'combo': 'prod_combo_completo',
      },
      fallbackStrategy: 'Se não encontrar o produto mencionado, use o primeiro produto da lista',
      extractionHint: 'Procure por menções a nomes de produtos ou IDs que começam com "prod_"',
    },
  },
  {
    displayName: 'ID do Produto',
    name: 'productIdManual',
    type: 'string',
    default: '',
    noDataExpression: false,
    placeholder: 'prod_1234567890',
    description: 'ID único do produto',
    hint: 'Formato: prod_xxx | Encontre no painel do Hotmart > Produtos',
    displayOptions: {
      show: {
        resource: ['subscription'],
        operation: ['getAll'],
        productMode: ['manual'],
      },
    },
    aiContext: {
      extractionPatterns: [
        /\bprod_[a-zA-Z0-9_]+\b/,
        /produto\s+id\s*[:\s]\s*([a-zA-Z0-9_]+)/i,
      ],
      examples: [
        { input: 'produto prod_abc123', value: 'prod_abc123' },
        { input: 'ID: prod_curso_2024', value: 'prod_curso_2024' },
      ],
      commonMistakes: ['123456', 'abc123', 'produto123', 'id_produto'],
      validationHelp: 'O ID sempre começa com "prod_" seguido de letras, números ou underscore',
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
        description: 'Buscar assinaturas com qualquer status (padrão)',
      },
      {
        name: 'Selecionar Status Específicos',
        value: 'specific',
        description: 'Escolher status específicos para filtrar',
      },
    ],
    default: 'all',
    noDataExpression: false,
    description: 'Como você deseja filtrar as assinaturas por status?',
    hint: 'Dica: "Todos os Status" é mais rápido para análises gerais',
    displayOptions: {
      show: {
        resource: ['subscription'],
        operation: ['getAll'],
      },
    },
    aiContext: {
      naturalLanguageMap: {
        'todos os status': 'all',
        'qualquer status': 'all',
        'sem filtro de status': 'all',
        'status específico': 'specific',
        'apenas alguns status': 'specific',
        'filtrar por status': 'specific',
      },
      defaultChoice: 'all',
      decisionHint: 'Use "specific" apenas se houver menção explícita de status como ativa, cancelada, etc',
      examples: [
        { input: 'assinaturas ativas', value: 'specific' },
        { input: 'todas as assinaturas', value: 'all' },
        { input: 'apenas canceladas', value: 'specific' },
      ],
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
    description: 'Selecione os status específicos para filtrar',
    placeholder: 'Selecione os status',
    hint: 'Escolha um ou mais status para filtrar',
    displayOptions: {
      show: {
        resource: ['subscription'],
        operation: ['getAll'],
        statusMode: ['specific'],
      },
    },
    aiContext: {
      naturalLanguageMap: {
        'ativa': 'ACTIVE',
        'ativas': 'ACTIVE',
        'ativo': 'ACTIVE',
        'ativos': 'ACTIVE',
        'cancelada': 'CANCELLED_BY_CUSTOMER',
        'canceladas': 'CANCELLED_BY_CUSTOMER',
        'cancelado': 'CANCELLED_BY_CUSTOMER',
        'cancelados': 'CANCELLED_BY_CUSTOMER',
        'atrasada': 'DELAYED',
        'atrasadas': 'DELAYED',
        'atrasado': 'DELAYED',
        'atrasados': 'DELAYED',
        'inativa': 'INACTIVE',
        'inativas': 'INACTIVE',
        'inativo': 'INACTIVE',
        'inativos': 'INACTIVE',
        'vencida': 'OVERDUE',
        'vencidas': 'OVERDUE',
        'vencido': 'OVERDUE',
        'vencidos': 'OVERDUE',
      },
      examples: [
        { input: 'assinaturas ativas e atrasadas', value: ['ACTIVE', 'DELAYED'] },
        { input: 'apenas canceladas', value: ['CANCELLED_BY_CUSTOMER'] },
        { input: 'ativas', value: ['ACTIVE'] },
      ],
      extractionHint: 'Procure por palavras como: ativa, cancelada, atrasada, inativa, vencida',
      fallbackStrategy: 'Se não identificar status específicos, retorne array vazio',
    },
  },
  {
    displayName: 'Filtros Adicionais',
    name: 'filters',
    type: 'collection',
    placeholder: 'Adicionar Filtro',
    default: {},
    description: 'Filtros adicionais para refinar a busca de assinaturas. Combine múltiplos filtros para resultados mais precisos',
    hint: 'Dica: Use filtros de data para limitar o período e melhorar a performance da busca',
    displayOptions: {
      show: {
        resource: ['subscription'],
        operation: ['getAll'],
      },
    },
    options: [
      {
        displayName: 'Nome do Plano',
        name: 'plan',
        type: 'string',
        default: '',
        placeholder: 'Plano Premium, Plano Básico',
        description: 'Nome do plano de assinatura. Para múltiplos planos, separe com vírgulas. Exemplo: "Premium,Gold,Silver"',
        hint: 'O nome deve corresponder exatamente ao cadastrado no Hotmart. Aceita múltiplos valores separados por vírgula',
        // TODO: aiContext será adicionado quando o n8n suportar oficialmente em collections
        // aiContext: {
        //   naturalLanguageMap: {
        //     'mensal': 'Mensal',
        //     'anual': 'Anual',
        //     'trimestral': 'Trimestral',
        //     'vitalício': 'Vitalício',
        //     'lifetime': 'Vitalício',
        //     'básico': 'Básico',
        //     'premium': 'Premium',
        //     'pro': 'Pro',
        //     'gold': 'Gold',
        //     'silver': 'Silver',
        //     'bronze': 'Bronze',
        //   },
        //   extractionPatterns: [
        //     /plano\s+["']?([^"',]+)["']?/gi,
        //     /\b(mensal|anual|trimestral|vitalício|básico|premium|pro|gold|silver|bronze)\b/gi,
        //   ],
        //   examples: [
        //     { input: 'plano mensal', value: 'Mensal' },
        //     { input: 'planos premium e gold', value: 'Premium,Gold' },
        //     { input: 'assinatura anual', value: 'Anual' },
        //   ],
        // },
      },
      {
        displayName: 'ID do Plano',
        name: 'planId',
        type: 'string',
        default: '',
        placeholder: 'plan_abc123def456',
        description: 'ID único do plano de assinatura. Formato: plan_[código alfanumérico]',
        hint: 'Encontre o ID do plano no painel do Hotmart, seção Produtos > Planos',
        // TODO: aiContext será adicionado quando o n8n suportar oficialmente em collections
        // aiContext: {
          // extractionPatterns: [
          // //bplan_[a-zA-Z0-9_]+\b/,
          //             /plano\s+id\s*[:\s]\s*([a-zA-Z0-9_]+)/i,
          //           ],
          // examples: [
          // { input: 'plano plan_mensal_199', value: 'plan_mensal_199' },
          // { input: 'ID do plano: plan_anual', value: 'plan_anual' },
          //           ],
          // commonMistakes: ['mensal', 'plano123', '123456'],
          // validationHelp: 'O ID sempre começa com "plan_" seguido de letras, números ou underscore',
        // },
      },
      {
        displayName: 'Data de Início da Assinatura',
        name: 'accessionDate',
        type: 'dateTime',
        default: '',
        description: 'Data a partir da qual filtrar assinaturas criadas. Formato: YYYY-MM-DD',
        hint: 'Busca assinaturas criadas a partir desta data (inclusive)',
        // TODO: aiContext será adicionado quando o n8n suportar oficialmente em collections
        // aiContext: {
          // naturalLanguageMap: {
          //             'hoje': () => new Date().toISOString().split('T')[0],
          //             'ontem': () => {
          //               const d = new Date();
          //               d.setDate(d.getDate() - 1);
          //               return d.toISOString().split('T')[0];
          //             },
          //             'esta semana': () => {
          //               const d = new Date();
          //               d.setDate(d.getDate() - d.getDay());
          //               return d.toISOString().split('T')[0];
          //             },
          //             'este mês': () => {
          //               const d = new Date();
          //               return new Date(d.getFullYear(), d.getMonth(), 1).toISOString().split('T')[0];
          //             },
          //             'mês passado': () => {
          //               const d = new Date();
          //               return new Date(d.getFullYear(), d.getMonth() - 1, 1).toISOString().split('T')[0];
          //             },
          //             'últimos 30 dias': () => {
          //               const d = new Date();
          //               d.setDate(d.getDate() - 30);
          //               return d.toISOString().split('T')[0];
          //             },
          //             'últimos 7 dias': () => {
          //               const d = new Date();
          //               d.setDate(d.getDate() - 7);
          //               return d.toISOString().split('T')[0];
          //             },
          //           },
          // dateFormats: ['YYYY-MM-DD', 'DD/MM/YYYY', 'MM-DD-YYYY', 'DD-MM-YYYY'],
          // extractionHint: 'Converta datas relativas (hoje, ontem, este mês) para formato YYYY-MM-DD',
          // examples: [
          // { input: 'criadas este mês', value: '2025-05-01' },
          // { input: 'a partir de 30/05/2025', value: '2025-05-30' },
          // { input: 'últimos 30 dias', value: '2025-04-30' },
          //           ],
        // },
      },
      {
        displayName: 'Data Final da Assinatura',
        name: 'endAccessionDate',
        type: 'dateTime',
        default: '',
        description: 'Data até a qual filtrar assinaturas criadas. Formato: YYYY-MM-DD',
        hint: 'Busca assinaturas criadas até esta data (inclusive)',
        // TODO: aiContext será adicionado quando o n8n suportar oficialmente em collections
        // aiContext: {
          // naturalLanguageMap: {
          //             'hoje': () => new Date().toISOString().split('T')[0],
          //             'ontem': () => {
          //               const d = new Date();
          //               d.setDate(d.getDate() - 1);
          //               return d.toISOString().split('T')[0];
          //             },
          //             'fim do mês': () => {
          //               const d = new Date();
          //               return new Date(d.getFullYear(), d.getMonth() + 1, 0).toISOString().split('T')[0];
          //             },
          //             'fim do mês passado': () => {
          //               const d = new Date();
          //               return new Date(d.getFullYear(), d.getMonth(), 0).toISOString().split('T')[0];
          //             },
          //           },
          // extractionHint: 'Use em conjunto com accessionDate para definir períodos',
          // examples: [
          // { input: 'até hoje', value: '2025-05-30' },
          // { input: 'até fim do mês', value: '2025-05-31' },
          //           ],
        // },
      },
      {
        displayName: 'Código do Assinante',
        name: 'subscriberCode',
        type: 'string',
        default: '',
        placeholder: 'sub_1234567890abcdef',
        description: 'Código único do assinante no formato: sub_[código alfanumérico]',
        hint: 'Use este campo para buscar uma assinatura específica por seu código único',
        // TODO: aiContext será adicionado quando o n8n suportar oficialmente em collections
        // aiContext: {
          // extractionPatterns: [
          // //bsub_[a-zA-Z0-9]+\b/,
          //             /assinante\s+["']?([a-zA-Z0-9_]+)["']?/i,
          //             /código\s+["']?sub_([a-zA-Z0-9]+)["']?/i,
          //           ],
          // examples: [
          // { input: 'assinante sub_abc123', value: 'sub_abc123' },
          // { input: 'código sub_xyz789def', value: 'sub_xyz789def' },
          //           ],
          // commonMistakes: ['123456', 'abc123', 'assinante123'],
          // validationHelp: 'O código sempre começa com "sub_" seguido de caracteres alfanuméricos',
        // },
      },
      {
        displayName: 'E-mail do Assinante',
        name: 'subscriberEmail',
        type: 'string',
        default: '',
        placeholder: 'cliente@exemplo.com.br',
        description: 'Email do assinante cadastrado na compra',
        hint: 'O email deve corresponder exatamente ao cadastrado (case-sensitive)',
        typeOptions: {
          validationRegex: '^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$',
          validationMessage: 'Por favor, insira um email válido',
        },
        // TODO: aiContext será adicionado quando o n8n suportar oficialmente em collections
        // aiContext: {
          // extractionPatterns: [
          // //b[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}\b/,
          //             /e-?mail\s*[:\s]\s*([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/i,
          //           ],
          // examples: [
          // { input: 'cliente joao@gmail.com', value: 'joao@gmail.com' },
          // { input: 'email: maria.silva@empresa.com.br', value: 'maria.silva@empresa.com.br' },
          //           ],
          // validationHelp: 'Aceita apenas emails válidos no formato usuario@dominio.com',
        // },
      },
      {
        displayName: 'Código da Transação',
        name: 'transaction',
        type: 'string',
        default: '',
        placeholder: 'HP1234567890',
        description: 'Código único da transação de pagamento. Formato: HP[números]',
        hint: 'Encontre o código da transação no email de confirmação ou no painel do Hotmart',
        // TODO: aiContext será adicionado quando o n8n suportar oficialmente em collections
        // aiContext: {
          // extractionPatterns: [
          // //bHP\d{10,}\b/,
          //             /transação\s+["']?(HP\d+)["']?/i,
          //             /código\s+["']?(HP\d+)["']?/i,
          //           ],
          // examples: [
          // { input: 'transação HP12345678901234', value: 'HP12345678901234' },
          // { input: 'código HP98765432109876', value: 'HP98765432109876' },
          //           ],
          // commonMistakes: ['12345678901234', 'HP-123456', 'transacao123'],
          // validationHelp: 'O código sempre começa com "HP" seguido de números (geralmente 14 dígitos)',
        // },
      },
      {
        displayName: 'Período de Teste',
        name: 'trial',
        type: 'boolean',
        default: false,
        description: 'Filtrar apenas assinaturas em período de teste (trial)',
        hint: 'true: Apenas trials | false: Todas as assinaturas',
        // TODO: aiContext será adicionado quando o n8n suportar oficialmente em collections
        // aiContext: {
          // naturalLanguageMap: {
          //             'em teste': true,
          //             'período de teste': true,
          //             'trial': true,
          //             'trials': true,
          //             'gratuito': true,
          //             'sem trial': false,
          //             'pagas': false,
          //           },
          // examples: [
          // { input: 'assinaturas em período de teste', value: true },
          // { input: 'apenas trials', value: true },
          // { input: 'assinaturas pagas', value: false },
          //           ],
          // defaultChoice: false,
          // decisionHint: 'Use true apenas se houver menção explícita a trial, teste ou gratuito',
        // },
      },
      {
        displayName: 'Data Inicial de Cancelamento',
        name: 'cancelationDate',
        type: 'dateTime',
        default: '',
        description: 'Data a partir da qual filtrar assinaturas canceladas. Formato: YYYY-MM-DD',
        hint: 'Busca assinaturas canceladas a partir desta data',
        // TODO: aiContext será adicionado quando o n8n suportar oficialmente em collections
        // aiContext: {
          // naturalLanguageMap: {
          //             'canceladas hoje': () => new Date().toISOString().split('T')[0],
          //             'canceladas este mês': () => {
          //               const d = new Date();
          //               return new Date(d.getFullYear(), d.getMonth(), 1).toISOString().split('T')[0];
          //             },
          //             'canceladas ontem': () => {
          //               const d = new Date();
          //               d.setDate(d.getDate() - 1);
          //               return d.toISOString().split('T')[0];
          //             },
          //           },
          // extractionHint: 'Use apenas quando buscar especificamente assinaturas canceladas',
          // examples: [
          // { input: 'canceladas este mês', value: '2025-05-01' },
          // { input: 'cancelamentos a partir de maio', value: '2025-05-01' },
          //           ],
        // },
      },
      {
        displayName: 'Data Final de Cancelamento',
        name: 'endCancelationDate',
        type: 'dateTime',
        default: '',
        description: 'Data até a qual filtrar assinaturas canceladas. Formato: YYYY-MM-DD',
        hint: 'Busca assinaturas canceladas até esta data',
        // TODO: aiContext será adicionado quando o n8n suportar oficialmente em collections
        // aiContext: {
          // extractionHint: 'Use em conjunto com cancelationDate para definir períodos de cancelamento',
          // examples: [
          // { input: 'canceladas até hoje', value: '2025-05-30' },
          // { input: 'até fim de maio', value: '2025-05-31' },
          //           ],
        // },
      },
      {
        displayName: 'Data da Próxima Cobrança',
        name: 'dateNextCharge',
        type: 'dateTime',
        default: '',
        description: 'Data a partir da qual filtrar próximas cobranças. Formato: YYYY-MM-DD',
        hint: 'Útil para identificar assinaturas que serão cobradas em breve',
        // TODO: aiContext será adicionado quando o n8n suportar oficialmente em collections
        // aiContext: {
          // naturalLanguageMap: {
          //             'cobranças amanhã': () => {
          //               const d = new Date();
          //               d.setDate(d.getDate() + 1);
          //               return d.toISOString().split('T')[0];
          //             },
          //             'cobranças próxima semana': () => {
          //               const d = new Date();
          //               d.setDate(d.getDate() + 7);
          //               return d.toISOString().split('T')[0];
          //             },
          //             'cobranças próximo mês': () => {
          //               const d = new Date();
          //               return new Date(d.getFullYear(), d.getMonth() + 1, 1).toISOString().split('T')[0];
          //             },
          //           },
          // extractionHint: 'Use para identificar assinaturas que serão cobradas em breve',
          // examples: [
          // { input: 'cobranças próxima semana', value: '2025-06-06' },
          // { input: 'renovações em junho', value: '2025-06-01' },
          //           ],
        // },
      },
      {
        displayName: 'Data Final da Próxima Cobrança',
        name: 'endDateNextCharge',
        type: 'dateTime',
        default: '',
        description: 'Data até a qual filtrar próximas cobranças. Formato: YYYY-MM-DD',
        hint: 'Define o período máximo para buscar próximas cobranças',
        // TODO: aiContext será adicionado quando o n8n suportar oficialmente em collections
        // aiContext: {
          // extractionHint: 'Use em conjunto com dateNextCharge para definir período de cobranças',
          // examples: [
          // { input: 'cobranças até fim do mês', value: '2025-05-31' },
          // { input: 'até 15 de junho', value: '2025-06-15' },
          //           ],
        // },
      },
    ],
  },
];

/**
 * Executes the get all subscriptions operation
 * @param {IExecuteFunctions} this - n8n execution context
 * @param {INodeExecutionData[]} items - Input items from previous node
 * @returns {Promise<INodeExecutionData[][]>} Array containing processed subscription data
 * @throws {NodeApiError} When API request fails
 * @description Fetches subscriptions from Hotmart API with support for pagination and filtering.
 * Handles date conversions, status filtering, and automatic pagination when returnAll is true.
 * @example
 * // Fetch all active subscriptions
 * const filters = { status: ['ACTIVE'] };
 * const result = await execute.call(this, items);
 *
 * @example
 * // Fetch limited number of subscriptions
 * this.getNodeParameter('returnAll', 0, false);
 * this.getNodeParameter('limit', 0, 10);
 * const result = await execute.call(this, items);
 */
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
      
      // Get productMode from top level
      const productMode = this.getNodeParameter('productMode', i, 'all') as string;
      
      // Get product values from top level fields
      const productId = this.getNodeParameter('productId', i, '') as string;
      const productIdManual = this.getNodeParameter('productIdManual', i, '') as string;
      
      // Get status values from top level fields
      const statusMode = this.getNodeParameter('statusMode', i, 'all') as string;
      const status = this.getNodeParameter('status', i, []) as string | string[];
      
      const filters = this.getNodeParameter('filters', i, {}) as {
        plan?: string;
        planId?: string;
        accessionDate?: string;
        endAccessionDate?: string;
        subscriberCode?: string;
        subscriberEmail?: string;
        transaction?: string;
        trial?: boolean;
        cancelationDate?: string;
        endCancelationDate?: string;
        dateNextCharge?: string;
        endDateNextCharge?: string;
      };

      // Mapeamento de campos e campos de data
      const fieldMapping = {
        planId: 'plan_id',
        subscriberEmail: 'subscriber_email',
        subscriberCode: 'subscriber_code',
        accessionDate: 'accession_date',
        endAccessionDate: 'end_accession_date',
        cancelationDate: 'cancelation_date',
        endCancelationDate: 'end_cancelation_date',
        dateNextCharge: 'date_next_charge',
        endDateNextCharge: 'end_date_next_charge',
      };

      const dateFields = [
        'accessionDate',
        'endAccessionDate',
        'cancelationDate',
        'endCancelationDate',
        'dateNextCharge',
        'endDateNextCharge',
      ];

      // Usar buildQueryParams para campos simples
      const queryParams = buildQueryParams(filters, fieldMapping, dateFields) as SubscriptionQueryParams;

      // Processar produto baseado no modo selecionado
      if (productMode === 'list' && productId) {
        queryParams.product_id = productId;
      } else if (productMode === 'manual' && productIdManual) {
        queryParams.product_id = productIdManual;
      }

      // Processar status baseado no modo selecionado
      if (statusMode === 'specific' && status) {
        // Mapeamento de linguagem natural para valores da API
        const statusMapping: Record<string, string> = {
          // Variações básicas
          'ativa': 'ACTIVE',
          'ativas': 'ACTIVE',
          'ativo': 'ACTIVE',
          'ativos': 'ACTIVE',
          'cancelada': 'CANCELLED_BY_CUSTOMER',
          'canceladas': 'CANCELLED_BY_CUSTOMER',
          'cancelado': 'CANCELLED_BY_CUSTOMER',
          'cancelados': 'CANCELLED_BY_CUSTOMER',
          'atrasada': 'DELAYED',
          'atrasadas': 'DELAYED',
          'atrasado': 'DELAYED',
          'atrasados': 'DELAYED',
          'inativa': 'INACTIVE',
          'inativas': 'INACTIVE',
          'inativo': 'INACTIVE',
          'inativos': 'INACTIVE',
          'vencida': 'OVERDUE',
          'vencidas': 'OVERDUE',
          'vencido': 'OVERDUE',
          'vencidos': 'OVERDUE',
          'iniciada': 'STARTED',
          'iniciadas': 'STARTED',
          'iniciado': 'STARTED',
          'iniciados': 'STARTED',
          // Mapeamento dos nomes completos do loadOptions
          'cancelada pelo cliente': 'CANCELLED_BY_CUSTOMER',
          'cancelada pelo vendedor': 'CANCELLED_BY_SELLER',
          'cancelada pelo admin': 'CANCELLED_BY_ADMIN',
          // Mapeamento direto de valores em inglês (caso venham assim)
          'active': 'ACTIVE',
          'inactive': 'INACTIVE',
          'delayed': 'DELAYED',
          'cancelled_by_customer': 'CANCELLED_BY_CUSTOMER',
          'cancelled_by_seller': 'CANCELLED_BY_SELLER',
          'cancelled_by_admin': 'CANCELLED_BY_ADMIN',
          'started': 'STARTED',
          'overdue': 'OVERDUE',
        };

        // Função auxiliar para converter um status
        const convertStatus = (s: string): string => {
          const normalized = s.trim().toLowerCase();
          return statusMapping[normalized] || s.trim().toUpperCase();
        };

        // Status pode vir como string (do MCP) ou array (do n8n UI)
        if (typeof status === 'string') {
          // Se vier como string com vírgulas, converter para array
          const statusArray = status.includes(',') 
            ? status.split(',').map(s => convertStatus(s))
            : [convertStatus(status)];
          queryParams.status = statusArray;
        } else if (Array.isArray(status) && status.length > 0) {
          // Converter cada status no array
          queryParams.status = status.map(s => convertStatus(s));
        }
      }
      // Se statusMode === 'all', não adiciona o parâmetro status (busca todos)

      // Campos que não precisam de mapeamento
      if (filters?.plan) {
        queryParams.plan = filters.plan;
      }

      if (filters?.transaction) {
        queryParams.transaction = filters.transaction;
      }

      if (filters?.trial !== undefined) {
        queryParams.trial = filters.trial;
      }

      this.logger.debug('Query params finais:', queryParams);

      if (returnAll) {
        // SOLUÇÃO DIRETA: Implementação manual de paginação
        // Inicializar com valor máximo permitido pela API (500)
        queryParams.max_results = 500;

        // Resultados acumulados
        const allItems: SubscriptionItem[] = [];
        let hasMorePages = true;

        // Loop manual de paginação
        while (hasMorePages) {
          // Log para depuração
          this.logger.debug(
            '\n[Paginação manual] Requisição com parâmetros:',
            queryParams
          );

          // Fazer requisição
          const response = await hotmartApiRequestTyped<SubscriptionListResponse>(
            this,
            'GET',
            '/payments/api/v1/subscriptions',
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
        const limit = this.getNodeParameter('limit', i, 50) as number | string;
        
        // Mapeamento de números em português
        const numberMapping: Record<string, number> = {
          'dez': 10,
          'vinte': 20,
          'trinta': 30,
          'quarenta': 40,
          'cinquenta': 50,
          'cem': 100,
          'duzentos': 200,
          'quinhentos': 500,
          'máximo': 500,
          'max': 500,
        };
        
        // Converter limite se vier em português
        let limitNumber: number;
        if (typeof limit === 'string') {
          const normalized = limit.trim().toLowerCase();
          limitNumber = numberMapping[normalized] || parseInt(limit) || 50;
        } else {
          limitNumber = limit;
        }
        
        queryParams.max_results = limitNumber;
        this.logger.debug('Query params finais:', queryParams);

        const response = await hotmartApiRequestTyped<SubscriptionListResponse>(
          this,
          'GET',
          '/payments/api/v1/subscriptions',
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