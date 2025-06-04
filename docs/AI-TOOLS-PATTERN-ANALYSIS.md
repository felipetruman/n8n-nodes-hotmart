# 🤖 Análise do Padrão AI Tools do n8n

## 📅 Data: 03/06/2025

## 🎯 Objetivo
Documentar o padrão oficial dos AI Tools do n8n, analisando os nós oficiais (Airtable Tool, Asana Tool, ClickUp Tool) e propondo alinhamento para o nosso nó Hotmart.

## 🔍 Padrão Oficial Identificado

### 1. **Nomenclatura Consistente**

Todos os AI Tools oficiais seguem este padrão rigoroso:

```typescript
// Padrão de nomenclatura
{
  type: "[nome]Tool",        // airtableTool, asanaTool, clickUpTool
  displayName: "[Nome] Tool", // "Airtable Tool", "Asana Tool"
  name: "[nome]Tool",         // camelCase + "Tool"
}
```

**Características**:
- ✅ Sempre terminam com "Tool" (sem espaço)
- ✅ CamelCase para o nome interno
- ✅ Display name com espaço antes de "Tool"
- ✅ Nunca usam underscore ou hífen

### 2. **Estrutura do Workflow JSON**

```json
{
  "nodes": [
    {
      "parameters": {
        "resource": "window",
        "additionalFields": {}
      },
      "type": "n8n-nodes-base.airtableTool",
      "typeVersion": 1,
      "position": [380, 220],
      "id": "unique-id",
      "name": "Airtable"
    }
  ],
  "connections": {
    "Airtable": {
      "ai_tool": [[]]  // ← Output específico para AI
    }
  }
}
```

### 3. **Output Específico: ai_tool**

Diferença fundamental dos nós regulares:

```typescript
// Nó Regular
outputs: ['main']

// AI Tool
outputs: ['ai_tool']
```

Este output especial indica ao n8n que o nó é compatível com AI Agents.

### 4. **Estrutura de Parâmetros Simplificada**

AI Tools têm parâmetros mais simples que nós regulares:

```typescript
// Nó Regular (complexo)
parameters: {
  resource: 'record',
  operation: 'create',
  baseId: '...',
  tableId: '...',
  fields: {
    field1: 'value1',
    field2: 'value2'
  }
}

// AI Tool (simplificado)
parameters: {
  resource: 'base',
  options: {}
}
```

### 5. **Categorização Específica**

```json
{
  "categories": ["AI"],
  "subcategories": {
    "AI": ["Tools"]
  }
}
```

## 📊 Comparação: HotmartAI vs Padrão Tool

| Aspecto | Nosso HotmartAI | Padrão AI Tool | Status |
|---------|-----------------|-----------------|---------|
| Nome interno | `hotmart_ai` | `hotmartTool` | ❌ |
| Display name | `Hotmart Tool` | `Hotmart Tool` | ✅ |
| Type | `hotmart_ai` | `hotmartTool` | ❌ |
| Output | `main` | `ai_tool` | ❌ |
| Categorização | Productivity/Data | AI > Tools | ❌ |
| Parâmetros | Complexos | Simplificados | ❌ |

## 🛠️ Proposta de Refatoração

### Opção 1: Converter HotmartAI para HotmartTool

**Arquivos a renomear**:
```bash
HotmartAI.node.ts    → HotmartTool.node.ts
HotmartAI.node.json  → HotmartTool.node.json
```

**Novo HotmartTool.node.ts**:
```typescript
import type { INodeTypeBaseDescription } from 'n8n-workflow';
import { VersionedNodeType } from 'n8n-workflow';
import { HotmartV1 } from './v1/HotmartV1.node';

export class HotmartTool extends VersionedNodeType {
  constructor() {
    const baseDescription: INodeTypeBaseDescription = {
      displayName: 'Hotmart Tool',
      name: 'hotmartTool',  // ← Padrão camelCase + Tool
      icon: 'file:hotmart.svg',
      group: ['transform'],
      description: 'Query Hotmart data for AI Agents',
      defaultVersion: 1,
      inputs: [],
      outputs: ['ai_tool'],  // ← Output específico AI
      outputNames: ['Tool Output'],
      credentials: [
        {
          name: 'hotmartOAuth2Api',
          required: true,
        },
      ],
    };

    const nodeVersions = {
      1: new HotmartV1(baseDescription),
    };

    super(nodeVersions, baseDescription);
  }
}
```

**Novo HotmartTool.node.json**:
```json
{
  "node": "hotmartTool",
  "nodeVersion": "1.0",
  "codexVersion": "1.0",
  "usableAsTool": true,
  "details": "Query Hotmart API data using natural language. Supports subscriptions, sales, products, coupons, member areas, and more.",
  "categories": ["AI"],
  "subcategories": {
    "AI": ["Tools"]
  },
  "alias": ["Hotmart", "Hotmart Tool", "HotmartAPI"]
}
```

### Opção 2: Manter Dois Nós Separados

1. **Hotmart** (existente)
   - Nó completo com todas as funcionalidades
   - Para uso direto em workflows
   - Interface complexa com todas as opções

2. **HotmartTool** (novo)
   - Interface simplificada para AI
   - Aceita queries em linguagem natural
   - Output otimizado para AI Agents

## 🎯 Implementação Recomendada

### 1. **Criar HotmartTool Simplificado**

```typescript
export class HotmartToolV1 implements INodeType {
  description: INodeTypeDescription = {
    displayName: 'Hotmart Tool',
    name: 'hotmartTool',
    icon: 'file:hotmart.svg',
    group: ['transform'],
    version: 1,
    description: 'Query Hotmart data using natural language',
    defaults: {
      name: 'Hotmart Tool',
    },
    inputs: [],
    outputs: ['ai_tool'],
    outputNames: ['Tool Output'],
    credentials: [
      {
        name: 'hotmartOAuth2Api',
        required: true,
      },
    ],
    properties: [
      {
        displayName: 'Query',
        name: 'query',
        type: 'string',
        default: '',
        placeholder: 'e.g., "Get all active subscriptions from last month"',
        description: 'Natural language query to execute',
        required: true,
        typeOptions: {
          rows: 4,
        },
      },
      {
        displayName: 'Options',
        name: 'options',
        type: 'collection',
        placeholder: 'Add Option',
        default: {},
        options: [
          {
            displayName: 'Return Raw Data',
            name: 'rawData',
            type: 'boolean',
            default: false,
            description: 'Whether to return raw API response',
          },
          {
            displayName: 'Max Results',
            name: 'maxResults',
            type: 'number',
            default: 100,
            description: 'Maximum number of results to return',
          },
        ],
      },
    ],
  };

  async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
    const items = this.getInputData();
    const returnData: INodeExecutionData[] = [];

    for (let i = 0; i < items.length; i++) {
      const query = this.getNodeParameter('query', i) as string;
      const options = this.getNodeParameter('options', i) as any;

      // Parse natural language query
      const parsedQuery = await this.parseNaturalLanguageQuery(query);
      
      // Execute appropriate Hotmart API call
      const result = await this.executeHotmartQuery(parsedQuery, options);

      // Format for AI consumption
      returnData.push({
        json: {
          query: query,
          result: result,
          success: true,
          timestamp: new Date().toISOString(),
        },
      });
    }

    return [returnData];
  }

  private async parseNaturalLanguageQuery(query: string) {
    // Implement query parsing logic
    // This could use regex patterns or a more sophisticated NLP approach
  }

  private async executeHotmartQuery(parsedQuery: any, options: any) {
    // Route to appropriate Hotmart API endpoint
    // Reuse existing logic from HotmartV1
  }
}
```

### 2. **Registro no package.json**

```json
{
  "n8n": {
    "nodes": [
      "dist/nodes/Hotmart/Hotmart.node.js",
      "dist/nodes/Hotmart/HotmartTool.node.js"
    ]
  }
}
```

## 📋 Checklist de Implementação

- [ ] Decidir entre converter ou criar novo nó
- [ ] Implementar estrutura HotmartTool
- [ ] Adicionar output `ai_tool`
- [ ] Simplificar parâmetros para query única
- [ ] Categorizar como AI > Tools
- [ ] Adicionar parsing de linguagem natural
- [ ] Testar com AI Agents
- [ ] Atualizar documentação
- [ ] Criar exemplos de uso

## 🎓 Conclusão

O padrão AI Tool do n8n é bem definido e consistente:
1. Nome sempre termina com "Tool" (camelCase)
2. Output específico `ai_tool`
3. Interface simplificada
4. Categorização em AI > Tools

Nossa implementação atual (`hotmart_ai`) não segue completamente este padrão. Recomendo criar um novo `HotmartTool` que siga o padrão oficial, mantendo o nó existente para uso regular.

---

**Última atualização**: 03/06/2025  
**Autor**: Sistema n8n-nodes-hotmart  
**Versão proposta**: 0.7.0