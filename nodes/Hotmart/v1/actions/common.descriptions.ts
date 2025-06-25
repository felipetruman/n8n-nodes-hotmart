import { INodeProperties } from 'n8n-workflow';

// Descrições comuns que podem ser reutilizadas em vários recursos
export const returnAllOption: INodeProperties = {
  displayName: 'Retornar Todos os Resultados',
  name: 'returnAll',
  type: 'boolean',
  default: false,
  description: 'Busque automaticamente todos os registros em todas as páginas quando ativado',
};

export const limitOption: INodeProperties = {
  displayName: 'Máximo de Resultados',
  name: 'limit',
  type: 'number',
  default: 50,
  description: 'Define o número máximo de resultados a retornar',
  typeOptions: {
    minValue: 1,
  },
  displayOptions: {
    show: {
      returnAll: [false],
    },
  },
};

export const maxResultsOption: INodeProperties = {
  displayName: 'Resultados Por Página',
  name: 'maxResults',
  type: 'number',
  typeOptions: {
    minValue: 1,
    maxValue: 500,
  },
  default: 100,
  description: 'Especifique quantos resultados buscar por requisição (1-500)',
  displayOptions: {
    show: {
      returnAll: [false],
    },
  },
};

export const dateRangeOptions: INodeProperties[] = [
  {
    displayName: 'Data Inicial',
    name: 'startDate',
    type: 'dateTime',
    default: '',
    description: 'Filtre os resultados a partir desta data',
  },
  {
    displayName: 'Data Final',
    name: 'endDate',
    type: 'dateTime',
    default: '',
    description: 'Filtre os resultados até esta data',
  },
];

export const productIdOption: INodeProperties = {
  displayName: 'ID do Produto',
  name: 'productId',
  type: 'string',
  default: '',
  description: 'Filtre os resultados pelo ID do produto',
};

export const subscriptionStatusOptions = [
  {
    name: 'Iniciada',
    value: 'STARTED',
  },
  {
    name: 'Inativa',
    value: 'INACTIVE',
  },
  {
    name: 'Ativa',
    value: 'ACTIVE',
  },
  {
    name: 'Atrasada',
    value: 'DELAYED',
  },
  {
    name: 'Cancelada pelo Administrador',
    value: 'CANCELLED_BY_ADMIN',
  },
  {
    name: 'Cancelada pelo Cliente',
    value: 'CANCELLED_BY_CUSTOMER',
  },
  {
    name: 'Cancelada pelo Vendedor',
    value: 'CANCELLED_BY_SELLER',
  },
  {
    name: 'Vencida',
    value: 'OVERDUE',
  },
];

export const transactionStatusOptions = [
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
    name: 'Estornada (Chargeback)',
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
    name: 'Sem Fundos',
    value: 'NO_FUNDS',
    description: 'Cartão sem saldo ou limite insuficiente',
  },
  {
    name: 'Atrasada',
    value: 'OVERDUE',
    description: 'Pagamento em atraso',
  },
  {
    name: 'Parcialmente Reembolsada',
    value: 'PARTIALLY_REFUNDED',
    description: 'Reembolso parcial da transação foi processado',
  },
  {
    name: 'Pré-Venda',
    value: 'PRE_ORDER',
    description: 'Compra de produto em pré-lançamento',
  },
  {
    name: 'Boleto Gerado',
    value: 'PRINTED_BILLET',
    description: 'Boleto gerado mas pagamento ainda não identificado',
  },
  {
    name: 'Processando Transação',
    value: 'PROCESSING_TRANSACTION',
    description: 'Transação em processamento pelo gateway de pagamento',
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
  {
    name: 'Em Análise',
    value: 'UNDER_ANALYSIS',
    description: 'Transação em análise pelo sistema antifraude',
  },
  {
    name: 'Aguardando Pagamento',
    value: 'WAITING_PAYMENT',
    description: 'Aguardando confirmação do pagamento',
  },
];

export const paymentTypeOptions = [
  { name: 'Boleto', value: 'BILLET' },
  { name: 'Pagamento em Dinheiro', value: 'CASH_PAYMENT' },
  { name: 'Cartão de Crédito', value: 'CREDIT_CARD' },
  { name: 'Transferência Bancária', value: 'DIRECT_BANK_TRANSFER' },
  { name: 'Débito Direto', value: 'DIRECT_DEBIT' },
  { name: 'Boleto Financiado', value: 'FINANCED_BILLET' },
  { name: 'Parcelamento Financiado', value: 'FINANCED_INSTALLMENT' },
  { name: 'Google Pay', value: 'GOOGLE_PAY' },
  { name: 'Hotcard', value: 'HOTCARD' },
  { name: 'Híbrido', value: 'HYBRID' },
  { name: 'Transferência Manual', value: 'MANUAL_TRANSFER' },
  { name: 'PayPal', value: 'PAYPAL' },
  { name: 'PayPal Internacional', value: 'PAYPAL_INTERNACIONAL' },
  { name: 'PicPay', value: 'PICPAY' },
  { name: 'PIX', value: 'PIX' },
  { name: 'Samsung Pay', value: 'SAMSUNG_PAY' },
  { name: 'Wallet', value: 'WALLET' },
];

export const commissionAsOptions = [
  { name: 'Produtor', value: 'PRODUCER' },
  { name: 'Coprodutor', value: 'COPRODUCER' },
  { name: 'Afiliado', value: 'AFFILIATE' },
];

export const productStatusOptions = [
  { name: 'Ativo', value: 'ACTIVE' },
  { name: 'Alterações Pendentes', value: 'CHANGES_PENDING_ON_PRODUCT' },
  { name: 'Excluído', value: 'DELETED' },
  { name: 'Rascunho', value: 'DRAFT' },
  { name: 'Em Análise', value: 'IN_REVIEW' },
  { name: 'Não Aprovado', value: 'NOT_APPROVED' },
  { name: 'Pausado', value: 'PAUSED' },
];

export const productFormatOptions = [
  { name: 'Áudios', value: 'AUDIOS' },
  { name: 'Bundles', value: 'BUNDLE' },
  { name: 'Comunidade', value: 'COMMUNITY' },
  { name: 'E-book', value: 'EBOOK' },
  { name: 'Ingresso Eletrônico', value: 'ETICKET' },
  { name: 'Imagens', value: 'IMAGES' },
  { name: 'Aplicativos Móveis', value: 'MOBILE_APPS' },
  { name: 'Curso Online', value: 'ONLINE_COURSE' },
  { name: 'Evento Online', value: 'ONLINE_EVENT' },
  { name: 'Serviço Online', value: 'ONLINE_SERVICE' },
  { name: 'Códigos de Série', value: 'SERIAL_CODES' },
  { name: 'Software', value: 'SOFTWARE' },
  { name: 'Templates', value: 'TEMPLATES' },
  { name: 'Vídeos', value: 'VIDEOS' },
];

// Opção centralizada de Período de Busca
export const quickPeriodOption: INodeProperties = {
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
      description: 'Filtrar resultados dos últimos 7 dias',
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
      description: 'Apenas resultados de hoje',
    },
    {
      name: 'Ontem',
      value: 'yesterday',
      description: 'Apenas resultados de ontem',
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

    // 🌟 PERÍODO ESPECIAL
    {
      name: '━━━ 🌟 Período Especial ━━━',
      value: '_divider_special',
      description: 'Período total desde o início',
    },
    {
      name: 'Período Total',
      value: 'allTime',
      description:
        'Desde a primeira venda até hoje - ATENÇÃO: Pode demorar vários minutos dependendo do volume de dados',
    },
  ],
  default: 'last30Days',
  noDataExpression: false,
  description:
    'Selecione um período pré-definido para filtrar os resultados. "Automático" usa o comportamento padrão da API',
  hint: 'IMPORTANTE: Este período sobrescreve as datas específicas dos Filtros Adicionais. Use "Automático" para que datas específicas funcionem',
};

// Função helper para criar quickPeriod com opções específicas de contexto
export function createQuickPeriodOption(
  context: 'subscription' | 'sales' | 'transactions' | 'general' = 'general'
): INodeProperties {
  // Fazer deep clone para evitar mutação do objeto base
  const baseOption = JSON.parse(JSON.stringify(quickPeriodOption)) as INodeProperties;

  // Ajustar o texto de "Automático" baseado no contexto
  if (context === 'sales' && baseOption.options) {
    // Para vendas, usar "Últimos 30 dias" ao invés de "Automático (~30 dias)"
    // n8n permite estruturas flexíveis em options para suportar diferentes tipos de campos UI
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const last30DaysIndex = baseOption.options!.findIndex((opt: any) => opt.value === 'last30Days');
    if (last30DaysIndex !== -1) {
      baseOption.options[last30DaysIndex] = {
        name: 'Últimos 30 dias',
        value: 'last30Days',
        description: 'Vendas dos últimos 30 dias (comportamento padrão da API)',
      };
    }

    // Ajustar também outras descrições para contexto de vendas
    // Função auxiliar que modifica objetos de opção com estrutura dinâmica do n8n
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const adjustSalesDescriptions = (opt: any) => {
      if (opt.value === 'last7Days') {
        opt.description = 'Vendas da última semana';
      } else if (opt.value === 'today') {
        opt.description = 'Vendas de hoje';
      } else if (opt.value === 'yesterday') {
        opt.description = 'Vendas de ontem';
      } else if (opt.value === 'currentMonth') {
        opt.description = 'Vendas do mês atual';
      } else if (opt.value === 'lastMonth') {
        opt.description = 'Vendas do mês passado';
      } else if (opt.value === 'currentYear') {
        opt.description = 'Vendas do ano atual';
      }
      return opt;
    };

    baseOption.options = baseOption.options.map(adjustSalesDescriptions);

    // Ajustar também o hint principal para vendas
    baseOption.hint =
      'IMPORTANTE: Este período sobrescreve as datas específicas dos Filtros. Use "Últimos 30 dias" para que datas específicas funcionem';

    // Adicionar opções específicas de vendas
    const salesOptions = [
      // Datas Comerciais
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

      // Análises de Vendas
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
    ];

    // Inserir antes do período especial
    if (baseOption.options) {
      // Busca em array de opções com tipos variados (strings, objetos, dividers)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const periodSpecialIndex = baseOption.options!.findIndex(
        (opt: any) => opt.value === '_divider_special'
      );
      if (periodSpecialIndex !== -1) {
        baseOption.options.splice(periodSpecialIndex, 0, ...salesOptions);
      }
    }
  }

  if (context === 'subscription') {
    // Adicionar opções específicas de subscription
    const subscriptionOptions = [
      // Inserir após períodos comerciais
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

      // Análises comparativas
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
    ];

    // Inserir antes do período especial
    if (baseOption.options) {
      // Busca em array de opções com tipos variados (strings, objetos, dividers)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const periodSpecialIndex = baseOption.options!.findIndex(
        (opt: any) => opt.value === '_divider_special'
      );
      if (periodSpecialIndex !== -1) {
        baseOption.options.splice(periodSpecialIndex, 0, ...subscriptionOptions);
      }
    }
  }

  if (context === 'transactions') {
    // Adicionar opções específicas de transações
    const transactionOptions = [
      // Análise de Transações
      {
        name: '━━━ 💰 Análise de Transações ━━━',
        value: '_divider_transactions',
        description: 'Filtros específicos para análise de transações financeiras',
      },
      {
        name: 'Cobranças de Hoje',
        value: 'chargedToday',
        description: 'Transações cobradas hoje',
      },
      {
        name: 'Cobranças com Sucesso (7 dias)',
        value: 'successfulCharges7Days',
        description: 'Cobranças aprovadas dos últimos 7 dias',
      },
      {
        name: 'Cobranças com Falha (7 dias)',
        value: 'failedCharges7Days',
        description: 'Cobranças com falha dos últimos 7 dias',
      },
      {
        name: 'Pagamentos Pendentes',
        value: 'pendingPayments',
        description: 'Transações aguardando pagamento',
      },
      {
        name: 'Chargebacks (30 dias)',
        value: 'chargebacks30Days',
        description: 'Estornos dos últimos 30 dias',
      },
      {
        name: 'Reembolsos (30 dias)',
        value: 'refunds30Days',
        description: 'Reembolsos dos últimos 30 dias',
      },
    ];

    // Inserir antes do período especial
    if (baseOption.options) {
      // Busca em array de opções com tipos variados (strings, objetos, dividers)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const periodSpecialIndex = baseOption.options!.findIndex(
        (opt: any) => opt.value === '_divider_special'
      );
      if (periodSpecialIndex !== -1) {
        baseOption.options.splice(periodSpecialIndex, 0, ...transactionOptions);
      }
    }
  }

  return baseOption;
}

/**
 * Campo Custom Response para otimização de respostas da API
 * Permite selecionar apenas os campos necessários para reduzir o payload
 * Ideal para uso com AI Agents e grandes volumes de dados
 */
export const customResponseField: INodeProperties = {
  displayName: 'Custom Response',
  name: 'customResponse',
  type: 'string',
  default: '',
  placeholder: 'Ex: subscriber_code,status,plan.name',
  description: 'Retorne apenas campos específicos para otimizar a resposta. Separe por vírgula.',
  hint: 'Para contagem use apenas "subscriber_code". Para AI Agents, use apenas campos necessários.',
};
