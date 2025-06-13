# RFC-009: Implementação do Padrão Ouro para Nós AI-Ready

## 🎯 Objetivo

Implementar tecnicamente o "Padrão Ouro" para compatibilidade com AI Agents no n8n-nodes-hotmart, conforme definido no PRD-002.

## 📋 Resumo Técnico

Esta RFC detalha a implementação técnica necessária para elevar o nó Hotmart ao padrão de excelência em compatibilidade com AI, incluindo:
- Reestruturação de metadados
- Sistema de validação contextual
- LoadOptions expandido com cache
- Tratamento de erros AI-friendly
- Documentação inline rica

## 🏗️ Arquitetura Proposta

### 1. Sistema de Metadados Expandido

```typescript
// nodes/Hotmart/v1/types/ai.types.ts
export interface AIMetadata {
  version: '2.0';
  capabilities: AICapability[];
  aiReady: true;
  supportedOperations: number;
  apiVersion: string;
  contextDetection: {
    enabled: boolean;
    confidence: 'low' | 'medium' | 'high';
    patterns: ContextPattern[];
  };
  examples: Record<string, Example[]>;
  errorHandling: {
    descriptive: boolean;
    suggestions: boolean;
    recovery: boolean;
  };
  performance: {
    loadOptionsCache: boolean;
    cacheTTL: number;
  };
}

export interface ContextPattern {
  resource: string;
  operation: string;
  keywords: string[];
  regex?: RegExp;
  confidence: number;
}
```

### 2. Sistema de Validação Contextual

```typescript
// nodes/Hotmart/v1/helpers/aiValidation.ts
export class AIValidator {
  static validateField(
    fieldName: string, 
    value: any, 
    context: IExecuteFunctions
  ): ValidationResult {
    const resource = context.getNodeParameter('resource', 0) as string;
    const operation = context.getNodeParameter('operation', 0) as string;
    
    // Validação específica por campo
    const validator = this.getValidator(resource, operation, fieldName);
    
    if (!validator) {
      return { valid: true };
    }
    
    const result = validator(value);
    
    if (!result.valid && result.suggestion) {
      // Adiciona contexto AI-friendly
      result.aiHint = `Valor inválido. Tente: ${result.suggestion}`;
      result.alternatives = this.getAlternatives(fieldName, value);
    }
    
    return result;
  }
  
  private static getAlternatives(fieldName: string, invalidValue: any): string[] {
    // Retorna valores alternativos baseados em similaridade
    // Usa Levenshtein distance ou similar
    return [];
  }
}
```

### 3. LoadOptions Expandido com Cache

```typescript
// nodes/Hotmart/v1/methods/loadOptionsEnhanced.ts
export class LoadOptionsCache {
  private static cache = new Map<string, CacheEntry>();
  private static TTL = 5 * 60 * 1000; // 5 minutos
  
  static async get<T>(
    key: string, 
    fetcher: () => Promise<T>
  ): Promise<T> {
    const cached = this.cache.get(key);
    
    if (cached && Date.now() - cached.timestamp < this.TTL) {
      return cached.data as T;
    }
    
    const data = await fetcher();
    this.cache.set(key, {
      data,
      timestamp: Date.now()
    });
    
    return data;
  }
}

// Implementação de novos loadOptions
export async function getSubscriptionStatuses(
  this: ILoadOptionsFunctions
): Promise<INodePropertyOptions[]> {
  return LoadOptionsCache.get('subscription_statuses', async () => {
    return [
      { name: 'Ativa', value: 'ACTIVE', description: 'Assinatura está ativa e em dia' },
      { name: 'Cancelada', value: 'CANCELED', description: 'Assinatura foi cancelada' },
      { name: 'Atrasada', value: 'DELAYED', description: 'Pagamento em atraso' },
      { name: 'Expirada', value: 'EXPIRED', description: 'Assinatura expirou' },
      { name: 'Suspensa', value: 'SUSPENDED', description: 'Temporariamente suspensa' }
    ];
  });
}

export async function getTimeRangePresets(
  this: ILoadOptionsFunctions
): Promise<INodePropertyOptions[]> {
  const now = new Date();
  const presets = [
    { 
      name: 'Últimos 7 dias', 
      value: JSON.stringify({
        start: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        end: now.toISOString()
      }),
      description: 'Dados da última semana'
    },
    { 
      name: 'Últimos 30 dias', 
      value: JSON.stringify({
        start: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString(),
        end: now.toISOString()
      }),
      description: 'Dados do último mês'
    },
    { 
      name: 'Mês atual', 
      value: JSON.stringify({
        start: new Date(now.getFullYear(), now.getMonth(), 1).toISOString(),
        end: now.toISOString()
      }),
      description: 'Desde o início do mês atual'
    }
  ];
  
  return presets;
}
```

### 4. Campos Aprimorados com Metadados Ricos

```typescript
// nodes/Hotmart/v1/actions/subscription/fields.ts
export const subscriptionFields: INodeProperties[] = [
  {
    displayName: 'ID da Assinatura',
    name: 'subscriptionId',
    type: 'string',
    required: true,
    displayOptions: {
      show: {
        resource: ['subscription'],
        operation: ['cancel', 'reactivate', 'changeBillingDate'],
      },
    },
    default: '',
    description: 'Identificador único da assinatura no sistema Hotmart',
    placeholder: 'sub_abc123def456',
    hint: 'Você pode encontrar o ID na página de detalhes da assinatura ou via API de listagem',
    // Novos campos para AI
    validateInput: true,
    inputValidation: {
      regex: '^sub_[a-zA-Z0-9]{10,}$',
      errorMessage: 'ID deve começar com "sub_" seguido de letras e números',
    },
    aiContext: {
      examples: ['sub_abc123def456', 'sub_xyz789ghi012'],
      commonMistakes: ['123456', 'abc123', 'subscription_123'],
      extractionHint: 'Procure por IDs que começam com "sub_"',
    },
  },
  {
    displayName: 'Status da Assinatura',
    name: 'status',
    type: 'options',
    typeOptions: {
      loadOptionsMethod: 'getSubscriptionStatuses',
    },
    displayOptions: {
      show: {
        resource: ['subscription'],
        operation: ['getAll'],
      },
    },
    default: '',
    description: 'Filtrar por status específico da assinatura',
    placeholder: 'Selecione um status',
    hint: 'Deixe vazio para buscar todos os status',
    aiContext: {
      naturalLanguageMap: {
        'ativas': 'ACTIVE',
        'canceladas': 'CANCELED',
        'atrasadas': 'DELAYED',
        'vencidas': 'EXPIRED',
        'suspensas': 'SUSPENDED',
      },
    },
  },
  {
    displayName: 'Período',
    name: 'dateRange',
    type: 'options',
    typeOptions: {
      loadOptionsMethod: 'getTimeRangePresets',
    },
    displayOptions: {
      show: {
        resource: ['subscription'],
        operation: ['getAll', 'getTransactions'],
      },
    },
    default: '',
    description: 'Selecione um período pré-definido ou use datas customizadas',
    placeholder: 'Escolha um período',
    aiContext: {
      naturalLanguageMap: {
        'semana passada': 'last_7_days',
        'último mês': 'last_30_days',
        'este mês': 'current_month',
        'ontem': 'yesterday',
        'hoje': 'today',
      },
    },
  },
];
```

### 5. Sistema de Tratamento de Erros AI-Friendly

```typescript
// nodes/Hotmart/v1/helpers/aiErrorHandler.ts
export class AIFriendlyError extends Error {
  constructor(
    message: string,
    public code: string,
    public suggestion?: string,
    public alternatives?: string[],
    public documentationUrl?: string
  ) {
    super(message);
    this.name = 'AIFriendlyError';
  }
  
  toAIResponse(): AIErrorResponse {
    return {
      error: this.message,
      code: this.code,
      suggestion: this.suggestion || this.getDefaultSuggestion(),
      alternatives: this.alternatives || [],
      help: this.documentationUrl || this.getHelpUrl(),
      recovery: this.getRecoverySteps(),
    };
  }
  
  private getDefaultSuggestion(): string {
    const suggestions: Record<string, string> = {
      'INVALID_SUBSCRIPTION_ID': 'Use loadOptions para obter IDs válidos ou verifique o formato (sub_XXXXX)',
      'PRODUCT_NOT_FOUND': 'Verifique se o produto existe usando a operação "Listar Produtos"',
      'INVALID_DATE_RANGE': 'Use datas no formato ISO 8601 (YYYY-MM-DD) ou selecione um período pré-definido',
      'RATE_LIMIT_EXCEEDED': 'Aguarde 60 segundos antes de tentar novamente ou reduza a frequência das requisições',
    };
    
    return suggestions[this.code] || 'Verifique os parâmetros e tente novamente';
  }
  
  private getRecoverySteps(): string[] {
    const steps: Record<string, string[]> = {
      'AUTHENTICATION_FAILED': [
        'Verifique suas credenciais OAuth2',
        'Certifique-se de que o token não expirou',
        'Gere novas credenciais se necessário',
      ],
      'INVALID_PARAMETER': [
        'Revise o valor do parâmetro',
        'Use loadOptions quando disponível',
        'Consulte a documentação para formatos válidos',
      ],
    };
    
    return steps[this.code] || ['Revise os parâmetros', 'Consulte a documentação'];
  }
}

// Uso no código
throw new AIFriendlyError(
  'ID de assinatura inválido',
  'INVALID_SUBSCRIPTION_ID',
  'O ID deve começar com "sub_" seguido de caracteres alfanuméricos',
  ['sub_abc123def456', 'sub_xyz789ghi012'],
  'https://developers.hotmart.com/docs/subscriptions'
);
```

### 6. Sistema de Documentação Inline

```typescript
// nodes/Hotmart/v1/docs/aiDocumentationEnhanced.ts
export const enhancedDocumentation = {
  subscription: {
    cancel: {
      summary: 'Cancela uma assinatura ativa',
      description: 'Realiza o cancelamento imediato de uma assinatura. A assinatura permanecerá ativa até o fim do período já pago.',
      examples: [
        {
          input: {
            subscriptionId: 'sub_abc123def456',
            sendEmail: true,
            reason: 'Solicitação do cliente'
          },
          output: {
            success: true,
            message: 'Assinatura cancelada com sucesso',
            effectiveDate: '2025-06-30'
          }
        }
      ],
      commonErrors: [
        {
          error: 'Assinatura já cancelada',
          solution: 'Verifique o status antes de cancelar'
        },
        {
          error: 'ID inválido',
          solution: 'Use o formato correto: sub_XXXXX'
        }
      ],
      tips: [
        'Assinatura continua ativa até o fim do período pago',
        'Email de confirmação é enviado automaticamente se habilitado',
        'Cancellamento é irreversível - use reativar se necessário'
      ]
    }
  }
};
```

### 7. Sistema de Detecção de Contexto Adaptativo

```typescript
// nodes/Hotmart/v1/helpers/contextDetection.ts
export class ContextDetector {
  private static patterns: ContextPattern[] = [
    {
      resource: 'subscription',
      operation: 'cancel',
      keywords: ['cancelar', 'cancela', 'cancellation', 'parar', 'desativar'],
      regex: /cancel|cancela|desativa/i,
      confidence: 0.9
    },
    {
      resource: 'sales',
      operation: 'getHistoricoVendas',
      keywords: ['vendas', 'histórico', 'sales', 'revenue', 'faturamento'],
      regex: /venda|sale|historico|history/i,
      confidence: 0.85
    },
    // ... mais padrões
  ];
  
  static detectContext(input: string): ContextDetectionResult {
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
    return {
      detected: true,
      resource: best.pattern.resource,
      operation: best.pattern.operation,
      confidence: best.score,
      suggestedParameters: this.extractParameters(input, best.pattern)
    };
  }
  
  private static calculateScore(input: string, pattern: ContextPattern): number {
    let score = 0;
    const normalizedInput = input.toLowerCase();
    
    // Keyword matching
    const keywordMatches = pattern.keywords.filter(k => 
      normalizedInput.includes(k.toLowerCase())
    ).length;
    score += (keywordMatches / pattern.keywords.length) * 0.5;
    
    // Regex matching
    if (pattern.regex && pattern.regex.test(input)) {
      score += 0.3;
    }
    
    // Boost baseado na confiança do padrão
    score *= pattern.confidence;
    
    return Math.min(score, 1);
  }
  
  private static extractParameters(
    input: string, 
    pattern: ContextPattern
  ): Record<string, any> {
    const params: Record<string, any> = {};
    
    // Extração de IDs
    const idMatch = input.match(/sub_[a-zA-Z0-9]+/);
    if (idMatch) {
      params.subscriptionId = idMatch[0];
    }
    
    // Extração de datas
    const dateMatch = input.match(/\d{4}-\d{2}-\d{2}/);
    if (dateMatch) {
      params.date = dateMatch[0];
    }
    
    // Extração de períodos
    if (input.includes('último mês') || input.includes('last month')) {
      params.dateRange = 'last_30_days';
    }
    
    return params;
  }
}
```

## 📝 Mudanças em Arquivos Existentes

### 1. versionDescription.ts
- Adicionar novos campos com metadados ricos
- Implementar sistema de subtítulos modulares
- Expandir _aiMetadata

### 2. Cada arquivo de operação
- Adicionar descrições completas
- Implementar placeholders e hints
- Adicionar exemplos inline

### 3. loadOptions.ts
- Implementar novos métodos de loadOptions
- Adicionar sistema de cache
- Criar mapeamentos para linguagem natural

### 4. transport/request.ts
- Implementar tratamento de erros AI-friendly
- Adicionar recuperação automática
- Melhorar mensagens de erro

## 🧪 Estratégia de Testes

### 1. Testes Unitários
```typescript
describe('AI Context Detection', () => {
  it('should detect subscription cancellation intent', () => {
    const result = ContextDetector.detectContext('cancelar assinatura sub_123');
    expect(result.resource).toBe('subscription');
    expect(result.operation).toBe('cancel');
    expect(result.suggestedParameters.subscriptionId).toBe('sub_123');
  });
});

describe('AI Error Handling', () => {
  it('should provide helpful suggestions', () => {
    const error = new AIFriendlyError(
      'Invalid ID',
      'INVALID_SUBSCRIPTION_ID'
    );
    
    const response = error.toAIResponse();
    expect(response.suggestion).toContain('sub_');
    expect(response.alternatives).toHaveLength(2);
  });
});
```

### 2. Testes de Integração com AI
- Simular requisições de AI Agents
- Validar respostas e recuperação de erros
- Testar performance de loadOptions

### 3. Testes de Performance
- LoadOptions deve responder em <500ms
- Cache deve reduzir latência em >80%
- Validação não deve impactar performance

## 🚀 Plano de Implementação

### Sprint 1 (3 dias)
1. Criar estrutura de tipos AI
2. Implementar sistema de metadados expandido
3. Adicionar validação contextual básica

### Sprint 2 (4 dias)
1. Implementar LoadOptions expandido com cache
2. Atualizar todos os campos com metadados ricos
3. Criar sistema de detecção de contexto

### Sprint 3 (3 dias)
1. Implementar tratamento de erros AI-friendly
2. Adicionar documentação inline
3. Criar testes abrangentes

### Sprint 4 (2 dias)
1. Testes de integração com AI Agents reais
2. Otimização de performance
3. Documentação final

## 🎯 Critérios de Aceitação

1. ✅ Todos os campos têm descrições completas
2. ✅ LoadOptions implementado para campos relevantes
3. ✅ Erros são descritivos com sugestões
4. ✅ Cache funciona e melhora performance
5. ✅ Detecção de contexto tem >85% de precisão
6. ✅ Testes cobrem >95% do código novo
7. ✅ Documentação completa e exemplos funcionais

## 📊 Métricas de Sucesso

- **Redução de erros de AI**: >80%
- **Tempo médio de configuração**: <30 segundos
- **Taxa de sucesso na primeira tentativa**: >90%
- **Performance de loadOptions**: <500ms
- **Satisfação do desenvolvedor**: >4.5/5

## 🔄 Riscos e Mitigações

### Risco 1: Breaking Changes
**Mitigação**: Manter retrocompatibilidade total, novos campos são opcionais

### Risco 2: Performance
**Mitigação**: Cache agressivo, lazy loading, otimização de queries

### Risco 3: Complexidade
**Mitigação**: Implementação incremental, documentação extensa

## 📚 Referências

- [n8n AI Nodes Documentation](https://docs.n8n.io/integrations/creating-nodes/build/reference/ai-nodes/)
- [OpenAI Node Implementation](https://github.com/n8n-io/n8n/tree/master/packages/nodes-base/nodes/OpenAi)
- [Anthropic Node Patterns](https://github.com/n8n-io/n8n/tree/master/packages/nodes-base/nodes/Anthropic)

---

**Autor**: Claude AI Assistant  
**Data**: 28/05/2025  
**Status**: Proposto  
**Versão**: 1.0  
**PRD Relacionado**: PRD-002