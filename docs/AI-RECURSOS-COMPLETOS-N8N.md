# 🎯 Recursos AI Completos para Nós n8n - Catálogo Completo

> Documento criado em: 30/05/2025  
> Baseado em: RFC-009 e PRD-002  
> Status: Referência para implementação

## 📋 Visão Geral

Este documento cataloga TODOS os recursos AI que podem ser implementados em nós n8n para máxima compatibilidade com AI Agents. Serve como referência completa para implementação do Padrão Ouro AI.

## 🚀 Lista Completa de Recursos AI

### 1. **Campos de Descrição Editáveis pelo Usuário**
- **O que é**: Campos "Description" que aparecem com ícone de ajuda (?)
- **Função**: Permite que usuários adicionem instruções específicas para o AI
- **Exemplo**: "Use o ID do produto mais vendido" ou "Selecione apenas status ACTIVE"
- **Implementação**: Automática quando nó tem `usableAsTool: true`

### 2. **Sistema de Metadados Expandido (_aiMetadata v2.0)**
```typescript
_aiMetadata: {
  version: '2.0',
  capabilities: ['list', 'create', 'update', 'delete'],
  aiReady: true,
  supportedOperations: 15,
  contextDetection: {
    enabled: true,
    confidence: 'high',
    patterns: [/* padrões de detecção */]
  },
  examples: {
    'subscription.cancel': [/* exemplos */],
    'subscription.getAll': [/* exemplos */]
  },
  errorHandling: {
    descriptive: true,
    suggestions: true,
    recovery: true
  },
  performance: {
    loadOptionsCache: true,
    cacheTTL: 300
  }
}
```

### 3. **LoadOptions com Cache Inteligente**
- **Função**: Dropdowns dinâmicos que carregam opções em tempo real
- **Cache**: 5 minutos para melhor performance
- **Métodos disponíveis**:
  - `getProducts` - Lista produtos
  - `getSubscriptionStatuses` - Status de assinatura
  - `getTimeRangePresets` - Períodos pré-definidos
  - `getPaymentMethods` - Métodos de pagamento
  - `getCurrencies` - Moedas
  - `getCouponTypes` - Tipos de cupom
  - `getEventTypes` - Tipos de evento
  - `getBillingCycles` - Ciclos de cobrança
  - `getRefundReasons` - Motivos de reembolso

### 4. **Validação Contextual Não-Bloqueante**
```typescript
{
  validateInput: true,
  inputValidation: {
    regex: '^sub_[a-zA-Z0-9]{10,}$',
    errorMessage: 'ID deve começar com "sub_" seguido de letras e números',
    // Não bloqueia, apenas avisa
    allowInvalid: true
  }
}
```

### 5. **aiContext em Campos**
```typescript
{
  displayName: 'ID da Assinatura',
  name: 'subscriptionId',
  // ... outras propriedades
  aiContext: {
    // Exemplos válidos para o AI aprender
    examples: ['sub_abc123def456', 'sub_xyz789ghi012'],
    
    // Erros comuns para evitar
    commonMistakes: ['123456', 'abc123', 'subscription_123'],
    
    // Dica para extração de dados
    extractionHint: 'Procure por IDs que começam com "sub_"',
    
    // Mapeamento de linguagem natural
    naturalLanguageMap: {
      'assinatura ativa': 'ACTIVE',
      'cancelada': 'CANCELLED_BY_CUSTOMER',
      'atrasada': 'DELAYED'
    }
  }
}
```

### 6. **Placeholders e Hints Inteligentes**
```typescript
{
  // Exemplo visual do formato esperado
  placeholder: 'sub_1234567890abcdef',
  
  // Dica contextual abaixo do campo
  hint: 'Formato: sub_xxx | Encontre no painel do Hotmart > Assinaturas',
  
  // Explicação detalhada do campo
  description: 'Identificador único da assinatura no sistema Hotmart'
}
```

### 7. **noDataExpression: false**
- **Função**: Permite que AI preencha campos dinamicamente
- **Importância**: Essencial para campos que o AI deve poder modificar
- **Aplicar em**: Todos os campos exceto credenciais

### 8. **Detecção de Contexto Adaptativo**
```typescript
class ContextDetector {
  // Analisa entrada em linguagem natural
  detectContext("cancelar assinatura do João") => {
    resource: 'subscription',
    operation: 'cancel',
    parameters: {
      subscriberEmail: 'joao@...'
    },
    confidence: 0.92
  }
}
```

### 9. **Erros AI-Friendly**
```typescript
{
  error: "ID de assinatura inválido",
  code: "INVALID_SUBSCRIPTION_ID",
  
  // Sugestão imediata de correção
  suggestion: "O ID deve começar com 'sub_'. Exemplo: sub_abc123def456",
  
  // Alternativas válidas
  alternatives: ["sub_abc123def456", "sub_xyz789ghi012"],
  
  // Passos para resolver
  recovery: [
    "1. Verifique o formato do ID",
    "2. Use a operação 'Listar Assinaturas' para obter IDs válidos",
    "3. Copie o ID diretamente do painel Hotmart"
  ],
  
  // Link para documentação
  documentationUrl: "https://developers.hotmart.com/docs/subscriptions"
}
```

### 10. **Documentação Inline Rica**
```typescript
documentation: {
  summary: 'Cancela uma assinatura ativa',
  description: 'Realiza o cancelamento imediato...',
  examples: [{
    input: { subscriptionId: 'sub_123' },
    output: { success: true }
  }],
  commonErrors: [{
    error: 'Assinatura já cancelada',
    solution: 'Verifique o status antes'
  }],
  tips: [
    'Assinatura continua ativa até o fim do período',
    'Email é enviado automaticamente'
  ]
}
```

### 11. **Filtros Híbridos (Implementado)**
```typescript
// Permite 3 modos de seleção
{
  displayName: 'Filtrar por Produto',
  name: 'productMode',
  type: 'options',
  options: [
    { name: 'Todos os Produtos', value: 'all' },
    { name: 'Selecionar da Lista', value: 'list' },
    { name: 'Inserir ID do Produto', value: 'manual' }
  ]
}
```

### 12. **displayOptions Inteligentes**
```typescript
displayOptions: {
  // Mostra campo apenas quando relevante
  show: {
    resource: ['subscription'],
    operation: ['getAll'],
    productMode: ['manual']  // Só mostra se modo manual
  }
}
```

### 13. **typeOptions Avançadas**
```typescript
typeOptions: {
  // Carrega opções dinamicamente
  loadOptionsMethod: 'getProducts',
  
  // Permite múltiplos valores
  multipleValues: true,
  
  // Campo pesquisável
  searchable: true,
  
  // Validação específica
  validation: {
    email: true,
    url: true,
    regex: '^[A-Z]+$'
  },
  
  // Limites
  minValue: 1,
  maxValue: 500
}
```

### 14. **Valores Padrão Inteligentes**
```typescript
{
  // Padrão que faz sentido no contexto
  default: 'all',  // Para filtros
  default: false,  // Para returnAll
  default: 50,     // Para limit
  
  // Padrão dinâmico
  default: '={{ new Date().toISOString() }}'
}
```

### 15. **Sistema de Subtítulos Dinâmicos**
```typescript
subtitle: '={{$parameter["productMode"] === "all" ? "Todos os Produtos" : ($parameter["productMode"] === "list" ? "Lista: " + $parameter["productId"] : "Manual: " + $parameter["productIdManual"])}}'
```

### 16. **Performance Otimizada**
- Paginação automática para grandes volumes
- Cache de loadOptions (5 min TTL)
- Lazy loading de campos
- Debounce em campos de busca

### 17. **Suporte a Linguagem Natural**
```typescript
// Mapeamento automático
"último mês" → dateRange: 'last_30_days'
"assinaturas ativas" → status: 'ACTIVE'
"vendas de hoje" → startDate: today, endDate: today
```

### 18. **Recuperação Automática de Erros**
```typescript
// Retry automático com backoff
if (error.code === 'RATE_LIMIT') {
  await sleep(60000);
  return retry();
}

// Fallback para valores alternativos
if (!productId) {
  productId = await getDefaultProduct();
}
```

## 🎯 Métricas de Implementação

### Prioridade Alta (Impacto Imediato)
1. ✅ Filtros Híbridos (FEITO)
2. ✅ noDataExpression: false (FEITO)
3. ⏳ aiContext em todos os campos
4. ⏳ Placeholders e hints em português
5. ⏳ LoadOptions expandido

### Prioridade Média (Melhoria UX)
6. ⏳ Validação contextual
7. ⏳ Erros AI-friendly
8. ⏳ Documentação inline
9. ⏳ Valores padrão inteligentes

### Prioridade Baixa (Nice to Have)
10. ⏳ Detecção de contexto
11. ⏳ Subtítulos dinâmicos
12. ⏳ Linguagem natural
13. ⏳ Recuperação automática

## 📊 Checklist de Implementação

Para cada operação, verificar:

- [ ] Todos os campos têm `noDataExpression: false`
- [ ] Campos relevantes têm `loadOptionsMethod`
- [ ] Todos os campos têm `description` completa
- [ ] Campos têm `placeholder` com exemplo
- [ ] Campos têm `hint` com dica útil
- [ ] Campos críticos têm `aiContext`
- [ ] Erros são descritivos com sugestões
- [ ] Filtros usam padrão híbrido quando aplicável
- [ ] displayOptions escondem complexidade
- [ ] Valores padrão fazem sentido

## 🔗 Referências

- [n8n AI Nodes Documentation](https://docs.n8n.io/integrations/creating-nodes/build/reference/ai-nodes/)
- [RFC-009: Implementação Padrão Ouro](./RFCs/RFC-009-implementacao-padrao-ouro-ai.md)
- [PRD-002: Padrão Ouro AI Nodes](./PRDs/PRD-002-padrao-ouro-ai-nodes.md)

---

**Última atualização**: 30/05/2025  
**Status**: Documento de Referência