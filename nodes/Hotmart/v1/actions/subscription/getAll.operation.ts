/**
 * Get all subscriptions operation for Hotmart - AI Enhanced
 * @module subscription/getAll
 * @description Retrieves subscriptions from Hotmart with AI-enhanced filtering options
 */

import type { IExecuteFunctions, INodeExecutionData, INodeProperties } from 'n8n-workflow';
import { hotmartApiRequestTyped } from '../../transport/requestTyped';
import type { SubscriptionQueryParams, SubscriptionItem } from '../../types';
import {
  returnAllOption,
  limitOption,
  maxResultsOption,
} from '../common.descriptions';
import { formatOutput } from '../../helpers/outputFormatter';
import { buildQueryParams } from '../../helpers/queryBuilder';
import { calculatePeriodDates } from '../../helpers/dateUtils';

type SubscriptionListResponse = { items: SubscriptionItem[]; page_info?: { next_page_token?: string } };

/**
 * Operation description for the UI
 * @type {INodeProperties[]}
 * @description Defines properties and filters for subscription retrieval
 */
export const description: INodeProperties[] = [
  {
    ...returnAllOption,
    default: false,
    description: 'Escolha se deve retornar todos os resultados ou apenas um conjunto limitado. Para grandes volumes de dados, recomenda-se usar paginação (returnAll: false)',
    hint: 'Atenção: Retornar todos os resultados pode demorar em bases com muitas assinaturas. Use filtros para reduzir o volume',
    displayOptions: {
      show: {
        resource: ['subscription'],
        operation: ['getAll'],
      },
    },
    // AI will understand based on description and user context
  },
  {
    ...limitOption,
    default: 50,
    description: 'Defina quantos resultados retornar por vez. Máximo: 500',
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
    // AI will provide numeric value directly
  },
  {
    ...maxResultsOption,
    default: 100,
    description: 'Configure o número máximo de itens a retornar por página ao paginar. Valor máximo: 500',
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
    // AI will provide numeric value directly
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
    // AI will select from available options based on user intent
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
    description: 'Selecione o produto para filtrar as assinaturas. IMPORTANTE: O valor enviado será o ID numérico do produto (ex: 1234567), não o nome.',
    placeholder: 'Digite para buscar...',
    displayOptions: {
      show: {
        resource: ['subscription'],
        operation: ['getAll'],
        productMode: ['list'],
      },
    },
    hint: 'AI AGENTS: Este campo retorna o ID numérico (value) do produto, não o nome (name). O ID é um número de 7 dígitos.',
    // AI will select from loadOptions values - returns numeric ID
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
        operation: ['getAll'],
        productMode: ['manual'],
      },
    },
    typeOptions: {
      validationRegex: '^[0-9]+$',
      validationMessage: 'Use apenas números. O ID do produto deve conter apenas dígitos (ex: 1234567)',
    },
    // AI will provide numeric string value directly - MUST be digits only
  },
  {
    displayName: 'Filtrar por Status da Assinatura',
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
      {
        name: 'Inserir Manualmente',
        value: 'manual',
        description: 'Digitar manualmente os códigos dos status',
      },
    ],
    default: 'all',
    noDataExpression: false,
    description: 'Como você deseja filtrar as assinaturas por status?',
    displayOptions: {
      show: {
        resource: ['subscription'],
        operation: ['getAll'],
      },
    },
    // AI will select from available options based on user intent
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
    description: 'Selecionar status da assinatura para filtrar',
    placeholder: 'Escolher status',
    displayOptions: {
      show: {
        resource: ['subscription'],
        operation: ['getAll'],
        statusMode: ['specific'],
      },
    },
    // AI will select from loadOptions values which already have descriptions
  },
  {
    displayName: 'Status da Assinatura (Manual)',
    name: 'statusManual',
    type: 'string',
    default: '',
    noDataExpression: false,
    placeholder: 'ACTIVE,DELAYED',
    description: 'Códigos dos status separados por vírgula',
    hint: 'Exemplos: ACTIVE, DELAYED, CANCELLED_BY_CUSTOMER. Use os códigos exatos da API em maiúsculas.',
    displayOptions: {
      show: {
        resource: ['subscription'],
        operation: ['getAll'],
        statusMode: ['manual'],
      },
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
        name: 'Automático (~30 dias)',
        value: 'last30Days',
        description: 'Comportamento padrão da API (aproximadamente 30 dias)',
      },
      {
        name: 'Últimos 7 dias',
        value: 'last7Days',
        description: 'Assinaturas criadas na última semana',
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
        description: 'Assinaturas criadas hoje',
      },
      {
        name: 'Ontem',
        value: 'yesterday',
        description: 'Assinaturas criadas ontem',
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
      
      // 🔄 GESTÃO DE ASSINATURAS
      {
        name: '━━━ 🔄 Gestão de Assinaturas ━━━',
        value: '_divider_subscription',
        description: 'Filtros específicos para assinaturas recorrentes',
      },
      {
        name: 'Próximas Renovações (7 dias)',
        value: 'renewalPeriod',
        description: 'Assinaturas que serão renovadas nos próximos 7 dias',
      },
      {
        name: 'Próximas Renovações (30 dias)',
        value: 'renewal30Days',
        description: 'Assinaturas que serão renovadas nos próximos 30 dias',
      },
      {
        name: 'Risco de Churn',
        value: 'churnRisk',
        description: 'Assinaturas com risco de cancelamento (vencendo em 30 dias)',
      },
      {
        name: 'Cancelamentos Recentes',
        value: 'recentCancellations',
        description: 'Assinaturas canceladas nos últimos 7 dias',
      },
      {
        name: 'Novas Assinaturas (Hoje)',
        value: 'newToday',
        description: 'Assinaturas criadas hoje',
      },
      {
        name: 'Assinaturas Ativas',
        value: 'activeSubscriptions',
        description: 'Todas as assinaturas com status ACTIVE',
      },
      {
        name: 'Assinaturas com Atraso',
        value: 'delayedSubscriptions',
        description: 'Assinaturas com pagamento em atraso (DELAYED)',
      },
      
      // 📈 ANÁLISES COMPARATIVAS
      {
        name: '━━━ 📈 Análises Comparativas ━━━',
        value: '_divider_comparison',
        description: 'Períodos para comparação e análise temporal',
      },
      {
        name: 'Mesmo Período Ano Passado',
        value: 'samePeridLastYear',
        description: 'Compara com o mesmo período do ano anterior',
      },
      {
        name: 'Período Anterior',
        value: 'previousPeriod',
        description: 'Período anterior ao atual (para comparação)',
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
        description: 'Desde a primeira venda até hoje - ATENÇÃO: Pode demorar vários minutos dependendo do volume de dados. Todos os resultados serão retornados automaticamente.',
      },
    ],
    default: 'last30Days',
    noDataExpression: false,
    description: 'Selecione um período pré-definido para filtrar assinaturas criadas. "Automático" usa o comportamento padrão da API',
    hint: 'IMPORTANTE: Este período sobrescreve as datas específicas dos Filtros Adicionais. Use "Automático" para que datas específicas funcionem',
    displayOptions: {
      show: {
        resource: ['subscription'],
        operation: ['getAll'],
      },
    },
  },
  {
    displayName: 'Filtros Adicionais',
    name: 'filters',
    type: 'collection',
    placeholder: 'Adicionar Filtro',
    default: {},
    description: 'Filtros adicionais para refinar a busca de assinaturas. Combine múltiplos filtros para resultados mais precisos',
    hint: 'IMPORTANTE: Para usar filtros de data específicas, deixe "Período de Busca" em "Automático (~30 dias)"',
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
        placeholder: 'PLAN123',
        description: 'ID único do plano de assinatura',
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
        description: 'Data a partir da qual filtrar assinaturas criadas',
        hint: 'ATENÇÃO: Só funciona se "Período de Busca" estiver em "Automático". Outros períodos ignoram esta data',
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
        description: 'Data até a qual filtrar assinaturas criadas',
        hint: 'ATENÇÃO: Só funciona se "Período de Busca" estiver em "Automático". Outros períodos ignoram esta data',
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
        placeholder: 'ABC12DEF',
        description: 'Código único do assinante',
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
        description: 'Código único da transação de pagamento',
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
        description: 'Data a partir da qual filtrar assinaturas canceladas',
        hint: 'ATENÇÃO: Só funciona se "Período de Busca" estiver em "Automático". Outros períodos ignoram esta data',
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
        description: 'Data até a qual filtrar assinaturas canceladas',
        hint: 'ATENÇÃO: Só funciona se "Período de Busca" estiver em "Automático". Outros períodos ignoram esta data',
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
        description: 'Data a partir da qual filtrar próximas cobranças',
        hint: 'ATENÇÃO: Só funciona se "Período de Busca" estiver em "Automático". Outros períodos ignoram esta data',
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
        description: 'Data até a qual filtrar próximas cobranças',
        hint: 'ATENÇÃO: Só funciona se "Período de Busca" estiver em "Automático". Outros períodos ignoram esta data',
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
      // Get quickPeriod to check if we should override returnAll
      const quickPeriodCheck = this.getNodeParameter('quickPeriod', i, 'last30Days') as string;
      
      // Se período total está selecionado, forçar returnAll para true
      const returnAllParam = this.getNodeParameter('returnAll', i, false) as boolean;
      const returnAll = quickPeriodCheck === 'allTime' ? true : returnAllParam;
      
      // Log quando override acontece
      if (quickPeriodCheck === 'allTime' && !returnAllParam) {
        this.logger?.info('Período Total selecionado: ativando automaticamente "Retornar Todos os Resultados"');
      }
      
      // Get productMode from top level
      const productMode = this.getNodeParameter('productMode', i, 'all') as string;
      
      // Get product values from top level fields
      const productId = this.getNodeParameter('productId', i, '') as string;
      const productIdManual = this.getNodeParameter('productIdManual', i, '') as string;
      
      // Debug log para rastrear valores recebidos do AI Agent
      if (productId || productIdManual) {
        this.logger.info('Product ID parameters received', {
          productMode,
          productId,
          productIdManual,
          source: 'subscription.getAll'
        });
      }
      
      // Get status values from top level fields
      const statusMode = this.getNodeParameter('statusMode', i, 'all') as string;
      const status = this.getNodeParameter('status', i, []) as string | string[];
      
      // Get quickPeriod from top level
      const quickPeriod = this.getNodeParameter('quickPeriod', i, 'last30Days') as string;
      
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

      // Processar período rápido usando helper function
      if (quickPeriod && !quickPeriod.startsWith('_divider_')) {
        // IMPORTANTE: Para 'last30Days', NÃO enviar datas - deixar API usar comportamento padrão
        if (quickPeriod === 'last30Days') {
          // NÃO definir datas - comportamento padrão da API
          this.logger?.debug('Usando comportamento padrão da API para últimos 30 dias (sem parâmetros de data)');
        } else if (quickPeriod === 'activeSubscriptions' || quickPeriod === 'delayedSubscriptions') {
          // Estes filtros precisam de tratamento especial no status
          const dateRange = calculatePeriodDates(quickPeriod);
          if (dateRange) {
            filters.accessionDate = dateRange.startDate.toISOString();
            filters.endAccessionDate = dateRange.endDate.toISOString();
          }
          
          // Forçar status específico se não foi selecionado manualmente
          if (statusMode === 'all') {
            if (quickPeriod === 'activeSubscriptions') {
              // Será processado depois para adicionar status ACTIVE
            } else if (quickPeriod === 'delayedSubscriptions') {
              // Será processado depois para adicionar status DELAYED
            }
          }
        } else if (quickPeriod === 'renewalPeriod' || quickPeriod === 'renewal30Days' || quickPeriod === 'churnRisk') {
          // Estes períodos usam data da próxima cobrança (futuro)
          const dateRange = calculatePeriodDates(quickPeriod);
          if (dateRange) {
            filters.dateNextCharge = dateRange.startDate.toISOString();
            filters.endDateNextCharge = dateRange.endDate.toISOString();
          }
        } else if (quickPeriod === 'recentCancellations') {
          // Usa campos de data de cancelamento
          const dateRange = calculatePeriodDates(quickPeriod);
          if (dateRange) {
            filters.cancelationDate = dateRange.startDate.toISOString();
            filters.endCancelationDate = dateRange.endDate.toISOString();
          }
        } else {
          // Outros períodos usam data de criação (accession_date)
          const dateRange = calculatePeriodDates(quickPeriod);
          
          if (dateRange) {
            // Sobrescrever os campos de data com as datas calculadas
            filters.accessionDate = dateRange.startDate.toISOString();
            filters.endAccessionDate = dateRange.endDate.toISOString();
            
            // Log para debug
            this.logger.debug('Período rápido calculado:', {
              quickPeriod: quickPeriod,
              startDate: filters.accessionDate,
              endDate: filters.endAccessionDate,
            });
          } else {
            // Período não reconhecido
            this.logger.warn(`Período rápido não reconhecido: ${quickPeriod}`);
          }
        }
      }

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
        // Log para debug
        this.logger.debug('Product ID from list:', { productId, type: typeof productId });
        
        // Garantir que é string e não contém texto
        const productIdStr = String(productId).trim();
        
        
        queryParams.product_id = productIdStr;
      } else if (productMode === 'manual' && productIdManual) {
        // Log para debug
        this.logger.debug('Product ID manual:', { productIdManual, type: typeof productIdManual });
        
        // Garantir que é string e não contém texto
        const productIdStr = String(productIdManual).trim();
        
        
        queryParams.product_id = productIdStr;
      }

      // Processar status baseado no modo selecionado
      if (statusMode === 'specific' && status) {
        // Log para debug do status recebido
        this.logger.debug('Status recebido:', { status, type: typeof status });
        
        // Status pode vir como string (do MCP) ou array (do n8n UI)
        if (typeof status === 'string') {
          // Se vier como string com vírgulas, converter para array
          const statusArray = status.includes(',') 
            ? status.split(',').map(s => s.trim())
            : [status.trim()];
          queryParams.status = statusArray;
        } else if (Array.isArray(status) && status.length > 0) {
          // Usar status diretamente como veio da AI/loadOptions
          queryParams.status = status;
        }
        
        // Log para debug do status processado
        this.logger.debug('Status processado:', { status: queryParams.status });
      } else if (statusMode === 'manual') {
        const statusManual = this.getNodeParameter('statusManual', i) as string;
        if (statusManual) {
          // Converter string com vírgulas para array
          const statusArray = statusManual.includes(',') 
            ? statusManual.split(',').map(s => s.trim())
            : [statusManual.trim()];
          queryParams.status = statusArray;
          this.logger.debug('Status manual processado:', { status: queryParams.status });
        }
      } else if (statusMode === 'all') {
        // Casos especiais onde o período rápido define um status específico
        if (quickPeriod === 'activeSubscriptions') {
          queryParams.status = ['ACTIVE'];
          this.logger.debug('Filtro inteligente aplicado: Assinaturas Ativas');
        } else if (quickPeriod === 'delayedSubscriptions') {
          queryParams.status = ['DELAYED'];
          this.logger.debug('Filtro inteligente aplicado: Assinaturas com Atraso');
        }
      }
      // Se statusMode === 'all' e não há filtro especial, não adiciona o parâmetro status (busca todos)

      // Campos que não precisam de mapeamento
      if (filters?.plan) {
        queryParams.plan = filters.plan;
      }

      if (filters?.transaction) {
        queryParams.transaction = filters.transaction;
      }

      // Só adicionar trial se for explicitamente true
      // (default false não deve adicionar o parâmetro)
      if (filters?.trial === true) {
        queryParams.trial = true;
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