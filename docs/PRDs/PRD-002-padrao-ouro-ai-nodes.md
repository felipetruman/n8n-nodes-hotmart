# PRD-002: Padrão Ouro para Implementação de Nós AI-Ready

## 📋 Sumário Executivo

**Objetivo**: Estabelecer e implementar o padrão definitivo para compatibilidade com AI Agents no n8n-nodes-hotmart, garantindo que o nó seja totalmente otimizado para uso por agentes de IA.

**Problema**: A implementação atual do nó Hotmart tem suporte básico para AI (usableAsTool: true), mas falta padronização e recursos avançados encontrados em nós AI-ready de sucesso como OpenAI, Anthropic e Google AI.

**Solução**: Implementar o "Padrão Ouro" identificado através da análise de nós AI de sucesso, incluindo metadados ricos, descrições otimizadas, detecção de contexto adaptativo e estrutura consistente.

## 🎯 Objetivos

1. **Compatibilidade Total com AI Agents**: Garantir que qualquer AI Agent possa usar o nó Hotmart eficientemente
2. **Descobribilidade**: Facilitar que AI Agents encontrem e entendam as capacidades do nó
3. **Usabilidade**: Simplificar o uso através de descrições claras e estrutura intuitiva
4. **Confiabilidade**: Implementar validação robusta e tratamento de erros AI-friendly

## 🔍 Análise do Estado Atual

### ✅ O que já temos:
- `usableAsTool: true` no node.json
- Campo `_aiMetadata` com capacidades básicas
- Estrutura de recursos/operações bem definida
- LoadOptions para alguns campos dinâmicos

### ❌ O que falta (comparado ao padrão ouro):
1. **Descrições detalhadas em TODOS os campos**
2. **Subtítulos dinâmicos mais claros**
3. **Placeholders e hints em campos de entrada**
4. **Valores default inteligentes**
5. **Tratamento de erros descritivo para AI**
6. **Documentação inline rica**
7. **Exemplos de uso em cada operação**
8. **Validação de contexto adaptativo**
9. **Metadados expandidos com mais informações**
10. **LoadOptions em TODOS os campos que precisam**

## 📐 Padrão Ouro Identificado

### 1. **Estrutura de Metadados Completa**

```typescript
{
  displayName: 'AI Metadata',
  name: '_aiMetadata',
  type: 'hidden',
  default: {
    version: '2.0',  // Atualizar versão
    capabilities: [/* lista expandida */],
    aiReady: true,
    supportedOperations: 26,
    apiVersion: 'v1',
    // NOVO:
    contextDetection: {
      enabled: true,
      confidence: 'high',
      patterns: [/* padrões de detecção */]
    },
    examples: {
      /* exemplos por operação */
    },
    errorHandling: {
      descriptive: true,
      suggestions: true
    }
  }
}
```

### 2. **Descrições Otimizadas para AI**

Cada campo deve ter:
- `displayName`: Nome claro e não ambíguo
- `description`: Explicação detalhada do que faz
- `placeholder`: Exemplo de valor esperado
- `hint`: Dica adicional quando necessário
- `default`: Valor sensato quando aplicável

### 3. **Subtítulos Dinâmicos Claros**

Ao invés de uma expressão gigante, usar um sistema modular:
```typescript
subtitle: '={{$parameter["operation"]}} em {{$parameter["resource"]}}'
```

### 4. **LoadOptions Expandido**

Implementar loadOptions para TODOS os campos que podem se beneficiar:
- Status de assinatura
- Tipos de evento
- Formas de pagamento
- Períodos de tempo comuns

### 5. **Validação Contextual**

```typescript
// Sistema de validação que ajuda AI
validateField(fieldName: string, value: any): ValidationResult {
  return {
    valid: boolean,
    error?: string,
    suggestion?: string,  // Sugestão para AI corrigir
    alternatives?: string[]  // Valores alternativos válidos
  };
}
```

### 6. **Exemplos Integrados**

```typescript
{
  displayName: 'ID da Assinatura',
  name: 'subscriptionId',
  type: 'string',
  description: 'ID único da assinatura no formato sub_XXXXXXXXX',
  placeholder: 'sub_1234567890',
  hint: 'Encontre o ID na página de detalhes da assinatura',
  example: 'sub_abc123def456',  // NOVO
  validateFormat: '^sub_[a-zA-Z0-9]+$'  // NOVO
}
```

## 🛠️ Implementação Proposta

### Fase 1: Metadados e Estrutura (1-2 dias)
1. Atualizar `_aiMetadata` com estrutura completa
2. Revisar todos os displayNames para clareza
3. Adicionar descrições detalhadas em TODOS os campos
4. Implementar sistema de subtítulos modulares

### Fase 2: Campos Dinâmicos (2-3 dias)
1. Expandir loadOptions para mais campos
2. Implementar cache inteligente para loadOptions
3. Adicionar validação contextual
4. Criar mapeamento reverso para AI

### Fase 3: Documentação e Exemplos (1-2 dias)
1. Adicionar exemplos em cada operação
2. Criar documentação inline rica
3. Implementar sistema de hints dinâmicos
4. Adicionar placeholders significativos

### Fase 4: Tratamento de Erros AI-Friendly (1 dia)
1. Revisar todos os erros para serem descritivos
2. Adicionar sugestões de correção
3. Implementar códigos de erro padronizados
4. Criar sistema de recuperação automática

## 📊 Métricas de Sucesso

1. **Taxa de Sucesso AI**: >95% das tentativas de AI Agents funcionam na primeira vez
2. **Clareza**: Reduzi

r perguntas de clarificação em >80%
3. **Performance**: LoadOptions responde em <500ms
4. **Cobertura**: 100% dos campos com descrições completas
5. **Validação**: 100% dos inputs validados com mensagens claras

## 🚀 Impacto Esperado

- **Para Usuários**: Experiência mais intuitiva com AI Agents
- **Para Desenvolvedores**: Padrão claro para futuras implementações
- **Para n8n**: Nó Hotmart como exemplo de implementação AI-ready
- **Para Hotmart**: Maior adoção através de automações AI

## 📅 Timeline

- **Semana 1**: Fases 1 e 2
- **Semana 2**: Fases 3 e 4
- **Semana 3**: Testes e refinamentos
- **Semana 4**: Documentação e release

## 🔄 Próximos Passos

1. Aprovar este PRD
2. Criar RFC técnica detalhada
3. Implementar em branch feature
4. Testar com múltiplos AI Agents
5. Coletar feedback e iterar
6. Fazer merge após validação completa

---

**Autor**: Claude AI Assistant  
**Data**: 28/05/2025  
**Status**: Proposto  
**Versão**: 1.0