# Padrão Oficial n8n para AI Tools

## Descobertas da Análise da Documentação Local

### 1. Nomenclatura de Tool Nodes

Analisando a estrutura de nodes do n8n, identificamos que os Tool nodes seguem um padrão específico:

#### Nodes Tool Oficiais do n8n:
- `n8n-nodes-langchain.toolhttprequest` - HTTP Request Tool
- `n8n-nodes-langchain.toolworkflow` - Call n8n Workflow Tool
- `n8n-nodes-langchain.toolwikipedia` - Wikipedia Tool
- `n8n-nodes-langchain.toolwolframalpha` - Wolfram Alpha Tool
- `n8n-nodes-langchain.toolvectorstore` - Vector Store Tool
- `n8n-nodes-langchain.toolthink` - Think Tool
- `n8n-nodes-langchain.toolserpapi` - SerpAPI Tool
- `n8n-nodes-langchain.toolsearxng` - SearxNG Tool
- `n8n-nodes-langchain.toolmcp` - MCP Tool
- `n8n-nodes-langchain.toolcode` - Code Tool
- `n8n-nodes-langchain.toolcalculator` - Calculator Tool

### 2. Padrão de Nomenclatura

**DESCOBERTA CHAVE**: Os Tool nodes do n8n seguem o padrão:
- Nome interno: `n8n-nodes-langchain.tool[nome]` (tudo minúsculo)
- Display name: `[Nome] Tool` (com "Tool" no final)
- Categoria: Sempre dentro do cluster node "AI Agent"

### 3. Integração com AI Agents

Os Tool nodes são sub-nodes que funcionam dentro do contexto de AI Agents:
- São encontrados em: `/integrations/builtin/cluster-nodes/sub-nodes/`
- Funcionam como ferramentas para os agents: Conversational, OpenAI Functions, ReAct, SQL, Plan & Execute
- Não são nodes independentes, mas componentes de um sistema maior

### 4. Por que "Tool" no nome?

1. **Clareza Semântica**: Indica imediatamente que é uma ferramenta para AI Agents
2. **Namespace**: Evita conflitos com nodes regulares (ex: "HTTP Request" vs "HTTP Request Tool")
3. **Descoberta**: Facilita encontrar ferramentas compatíveis com AI no editor
4. **Padrão LangChain**: Segue a nomenclatura do ecossistema LangChain

### 5. Estrutura de um Tool Node

```typescript
// Padrão observado nos Tool nodes oficiais
export class HttpRequestTool implements INodeType {
  description: INodeTypeDescription = {
    displayName: 'HTTP Request Tool',
    name: 'httpRequestTool',
    icon: 'fa:globe',
    group: ['transform'],
    version: 1,
    description: 'Make HTTP requests as a tool for AI agents',
    defaults: {
      name: 'HTTP Request Tool',
    },
    codex: {
      categories: ['AI'],
      subcategories: {
        AI: ['Tools'],
      },
      resources: {
        primaryDocumentation: [
          {
            url: 'https://docs.n8n.io/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain.toolhttprequest/',
          },
        ],
      },
    },
    // Marcação específica para compatibilidade com AI
    inputs: [],
    outputs: [],
    properties: [
      // Propriedades específicas do tool
    ],
  };
}
```

### 6. Diferenças entre Nodes Regulares e Tool Nodes

| Aspecto | Node Regular | Tool Node |
|---------|--------------|-----------|
| Nome | `Hotmart` | `Hotmart Tool` |
| Uso | Independente em workflows | Dentro de AI Agents |
| Interface | UI completa com todas opções | UI simplificada para AI |
| Outputs | Dados estruturados | Texto/JSON para LLM |
| Contexto | Execução direta | Execução via Agent |

### 7. Nosso Caso: HotmartAI

Baseado na análise, temos duas opções:

#### Opção 1: Renomear para "Hotmart Tool"
```json
{
  "displayName": "Hotmart Tool",
  "name": "hotmartTool",
  "description": "Access Hotmart API as a tool for AI agents"
}
```

#### Opção 2: Manter "HotmartAI" como node híbrido
```json
{
  "displayName": "HotmartAI",
  "name": "hotmartAi",
  "description": "AI-powered Hotmart integration with natural language support",
  "usableAsTool": true  // Compatível com agents mas também funciona standalone
}
```

### 8. Recomendação

**Para máxima compatibilidade com o ecossistema n8n**, recomendo:

1. **Criar um "Hotmart Tool" dedicado**: Node simplificado especificamente para AI Agents
2. **Manter o "HotmartAI" como node avançado**: Com features de IA mas uso standalone
3. **Adicionar no Hotmart regular**: Flag `usableAsTool: true` para compatibilidade básica

### 9. Exemplos de Implementação

#### Hotmart Tool (para AI Agents)
```typescript
export class HotmartTool implements INodeType {
  description: INodeTypeDescription = {
    displayName: 'Hotmart Tool',
    name: 'hotmartTool',
    icon: 'file:hotmart.svg',
    group: ['transform'],
    version: 1,
    description: 'Query Hotmart data using natural language for AI agents',
    defaults: {
      name: 'Hotmart Tool',
    },
    codex: {
      categories: ['AI'],
      subcategories: {
        AI: ['Tools'],
      },
    },
    // Configuração simplificada para AI
    properties: [
      {
        displayName: 'Query',
        name: 'query',
        type: 'string',
        default: '',
        description: 'Natural language query for Hotmart data',
        placeholder: 'Get all sales from last month',
      },
      {
        displayName: 'Output Format',
        name: 'outputFormat',
        type: 'options',
        options: [
          { name: 'Structured JSON', value: 'json' },
          { name: 'Natural Language', value: 'text' },
        ],
        default: 'text',
      },
    ],
  };
}
```

### 10. Próximos Passos

1. Decidir estratégia de nomenclatura
2. Implementar node Tool dedicado se necessário
3. Adicionar categorização correta no codex
4. Testar integração com AI Agents
5. Documentar uso com exemplos

## Conclusão

O padrão "Tool" no n8n é uma convenção estabelecida para nodes que funcionam especificamente como ferramentas para AI Agents. Seguir este padrão garante melhor integração e descoberta dentro do ecossistema n8n.