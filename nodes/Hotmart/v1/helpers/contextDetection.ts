import { ContextPattern, ContextDetectionResult } from '../types/ai.types';

/**
 * Context detection system for AI agents
 * Analyzes natural language input to determine resource, operation and parameters
 */
export class ContextDetector {
  /**
   * Patterns for detecting context from natural language
   */
  private static patterns: ContextPattern[] = [
    // Subscription patterns
    {
      resource: 'subscription',
      operation: 'cancel',
      keywords: ['cancelar', 'cancela', 'cancellation', 'parar', 'desativar', 'encerrar'],
      regex: /cancel|cancela|desativa|parar|encerr/i,
      confidence: 0.9
    },
    {
      resource: 'subscription',
      operation: 'getAll',
      keywords: ['listar assinaturas', 'minhas assinaturas', 'assinaturas ativas', 'subscriptions'],
      regex: /listar?\s*assinatura|minhas?\s*assinatura|subscription\s*list/i,
      confidence: 0.85
    },
    {
      resource: 'subscription',
      operation: 'reactivate',
      keywords: ['reativar', 'reactivate', 'restaurar assinatura', 'voltar assinatura'],
      regex: /reativa|reactive|restaura.*assinatura/i,
      confidence: 0.9
    },
    {
      resource: 'subscription',
      operation: 'changeBillingDate',
      keywords: ['mudar data', 'alterar dia', 'trocar vencimento', 'data de cobrança'],
      regex: /mudar?\s*data|alter\w*\s*dia|trocar?\s*vencimento|data.*cobran/i,
      confidence: 0.85
    },
    
    // Sales patterns
    {
      resource: 'sales',
      operation: 'getHistoricoVendas',
      keywords: ['vendas', 'histórico', 'sales', 'revenue', 'faturamento', 'vendido'],
      regex: /venda|sale|historico.*venda|history.*sale|faturamento/i,
      confidence: 0.85
    },
    {
      resource: 'sales',
      operation: 'getComissoesVendas',
      keywords: ['comissões', 'comissão', 'commission', 'afiliados', 'ganhos'],
      regex: /comiss/i,
      confidence: 0.9
    },
    {
      resource: 'sales',
      operation: 'solicitarReembolso',
      keywords: ['reembolso', 'refund', 'devolução', 'estorno', 'devolver dinheiro'],
      regex: /reembols|refund|devolu|estorn/i,
      confidence: 0.9
    },
    
    // Product patterns
    {
      resource: 'product',
      operation: 'getAll',
      keywords: ['produtos', 'listar produtos', 'meus produtos', 'products', 'cursos'],
      regex: /produto|product|curso|listar.*produto/i,
      confidence: 0.8
    },
    
    // Coupon patterns
    {
      resource: 'coupon',
      operation: 'create',
      keywords: ['criar cupom', 'novo cupom', 'gerar desconto', 'create coupon'],
      regex: /criar?\s*cupom|novo?\s*cupom|gerar?\s*desconto|create.*coupon/i,
      confidence: 0.9
    },
    {
      resource: 'coupon',
      operation: 'delete',
      keywords: ['deletar cupom', 'excluir cupom', 'remover desconto', 'apagar cupom'],
      regex: /delet|exclu|remov.*cupom|apag.*cupom/i,
      confidence: 0.9
    },
    
    // Club (member area) patterns
    {
      resource: 'club',
      operation: 'getAll',
      keywords: ['alunos', 'estudantes', 'membros', 'students', 'área de membros'],
      regex: /aluno|estudante|membro|student|area.*membro/i,
      confidence: 0.8
    },
    {
      resource: 'club',
      operation: 'getProgress',
      keywords: ['progresso', 'progress', 'andamento', 'conclusão', 'percentual completo'],
      regex: /progress|andamento|conclus|percent.*complet/i,
      confidence: 0.85
    },
    
    // Ticket patterns
    {
      resource: 'tickets',
      operation: 'getAll',
      keywords: ['ingressos', 'tickets', 'participantes evento', 'evento', 'inscritos'],
      regex: /ingresso|ticket|participante.*evento|inscrito/i,
      confidence: 0.8
    },
    
    // Negotiate patterns
    {
      resource: 'negotiate',
      operation: 'generateNegotiation',
      keywords: ['negociar', 'parcelar', 'negotiate', 'parcelas', 'acordo pagamento'],
      regex: /negoci|parcel|negotiate|acordo.*pagamento/i,
      confidence: 0.9
    },
  ];

  /**
   * Detect context from natural language input
   */
  static detectContext(input: string): ContextDetectionResult {
    if (!input || typeof input !== 'string') {
      return { detected: false };
    }

    const matches = this.patterns
      .map(pattern => ({
        pattern,
        score: this.calculateScore(input, pattern)
      }))
      .filter(m => m.score > 0.5)
      .sort((a, b) => b.score - a.score);
    
    if (matches.length === 0) {
      return { detected: false };
    }
    
    const best = matches[0];
    
    // Extract parameters based on detected context
    const suggestedParameters = this.extractParameters(input, best.pattern);
    
    return {
      detected: true,
      resource: best.pattern.resource,
      operation: best.pattern.operation,
      confidence: best.score,
      suggestedParameters
    };
  }

  /**
   * Calculate matching score for a pattern
   */
  private static calculateScore(input: string, pattern: ContextPattern): number {
    let score = 0;
    const normalizedInput = input.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    
    // Keyword matching (50% weight)
    const keywordMatches = pattern.keywords.filter(keyword => {
      const normalizedKeyword = keyword.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      return normalizedInput.includes(normalizedKeyword);
    }).length;
    
    if (pattern.keywords.length > 0) {
      score += (keywordMatches / pattern.keywords.length) * 0.5;
    }
    
    // Regex matching (30% weight)
    if (pattern.regex && pattern.regex.test(input)) {
      score += 0.3;
    }
    
    // Length bonus - shorter inputs with matches are more specific (10% weight)
    if (input.length < 50 && keywordMatches > 0) {
      score += 0.1;
    }
    
    // Apply pattern confidence multiplier
    score *= pattern.confidence;
    
    return Math.min(score, 1);
  }

  /**
   * Extract parameters from natural language input
   */
  private static extractParameters(
    input: string, 
    pattern: ContextPattern
  ): Record<string, string | number | boolean> {
    const params: Record<string, string | number | boolean> = {};
    
    // Extract subscription IDs
    const subIdMatch = input.match(/sub_[a-zA-Z0-9]+/);
    if (subIdMatch) {
      params.subscriptionId = subIdMatch[0];
    }
    
    // Extract product IDs
    const prodIdMatch = input.match(/prod_[a-zA-Z0-9]+/);
    if (prodIdMatch) {
      params.productId = prodIdMatch[0];
    }
    
    // Extract email addresses
    const emailMatch = input.match(/[\w.-]+@[\w.-]+\.\w+/);
    if (emailMatch) {
      params.email = emailMatch[0];
    }
    
    // Extract dates in various formats
    const datePatterns = [
      /\d{4}-\d{2}-\d{2}/,  // ISO format
      /\d{2}\/\d{2}\/\d{4}/, // DD/MM/YYYY
      /\d{2}-\d{2}-\d{4}/,   // DD-MM-YYYY
    ];
    
    for (const datePattern of datePatterns) {
      const dateMatch = input.match(datePattern);
      if (dateMatch) {
        params.date = dateMatch[0];
        break;
      }
    }
    
    // Extract time periods
    const periodMappings: Record<string, string> = {
      'hoje': 'today',
      'ontem': 'yesterday',
      'última semana': 'last_7_days',
      'ultimo mes': 'last_30_days',
      'último mês': 'last_30_days',
      'este mes': 'current_month',
      'este mês': 'current_month',
      'este ano': 'current_year',
      'last week': 'last_7_days',
      'last month': 'last_30_days',
      'this month': 'current_month',
      'this year': 'current_year',
    };
    
    const normalizedInput = input.toLowerCase();
    for (const [key, value] of Object.entries(periodMappings)) {
      if (normalizedInput.includes(key)) {
        params.dateRange = value;
        break;
      }
    }
    
    // Extract numbers for various contexts
    const numberMatch = input.match(/\d+/);
    if (numberMatch) {
      const number = parseInt(numberMatch[0], 10);
      
      // Context-specific number assignment
      if (pattern.operation === 'changeBillingDate' && number >= 1 && number <= 28) {
        params.dayOfMonth = number;
      } else if (pattern.operation === 'create' && pattern.resource === 'coupon') {
        if (number <= 100) {
          params.percentage = number;
        }
      }
    }
    
    // Extract coupon codes (uppercase words)
    if (pattern.resource === 'coupon') {
      const couponMatch = input.match(/[A-Z0-9]{4,}/);
      if (couponMatch) {
        params.couponCode = couponMatch[0];
      }
    }
    
    // Extract status keywords
    const statusMappings: Record<string, string> = {
      'ativas': 'ACTIVE',
      'ativa': 'ACTIVE',
      'canceladas': 'CANCELED',
      'cancelada': 'CANCELED',
      'atrasadas': 'DELAYED',
      'atrasada': 'DELAYED',
      'expiradas': 'EXPIRED',
      'expirada': 'EXPIRED',
      'active': 'ACTIVE',
      'canceled': 'CANCELED',
      'delayed': 'DELAYED',
      'expired': 'EXPIRED',
    };
    
    for (const [key, value] of Object.entries(statusMappings)) {
      if (normalizedInput.includes(key)) {
        params.status = value;
        break;
      }
    }
    
    // Extract boolean flags
    if (normalizedInput.includes('com email') || normalizedInput.includes('enviar email')) {
      params.sendEmail = true;
    }
    
    if (normalizedInput.includes('sem email') || normalizedInput.includes('não enviar email')) {
      params.sendEmail = false;
    }
    
    return params;
  }

  /**
   * Get suggestions for ambiguous input
   */
  static getSuggestions(input: string): string[] {
    const suggestions: string[] = [];
    
    // Find patterns with partial matches
    const partialMatches = this.patterns
      .map(pattern => ({
        pattern,
        score: this.calculateScore(input, pattern)
      }))
      .filter(m => m.score > 0.3 && m.score < 0.6)
      .slice(0, 3);
    
    for (const match of partialMatches) {
      const example = this.getExampleForPattern(match.pattern);
      if (example) {
        suggestions.push(example);
      }
    }
    
    return suggestions;
  }

  /**
   * Get example usage for a pattern
   */
  private static getExampleForPattern(pattern: ContextPattern): string {
    const examples: Record<string, Record<string, string>> = {
      subscription: {
        cancel: 'cancelar assinatura sub_abc123',
        getAll: 'listar minhas assinaturas ativas',
        reactivate: 'reativar assinatura sub_xyz789',
        changeBillingDate: 'mudar data de cobrança para dia 15',
      },
      sales: {
        getHistoricoVendas: 'mostrar vendas do último mês',
        getComissoesVendas: 'listar comissões de afiliados',
        solicitarReembolso: 'solicitar reembolso da venda 12345',
      },
      product: {
        getAll: 'listar todos os meus produtos',
      },
      coupon: {
        create: 'criar cupom DESCONTO20 com 20% de desconto',
        delete: 'excluir cupom PROMO2024',
      },
      club: {
        getAll: 'listar alunos da área de membros',
        getProgress: 'ver progresso do aluno email@example.com',
      },
    };
    
    return examples[pattern.resource]?.[pattern.operation] || '';
  }
}