# 📋 Template para Criar Novo Node n8n

## 🚀 Quick Start - Copie e Cole!

### 1. Estrutura Básica do Node

```typescript
// nodes/MeuServico/MeuServico.node.ts
import type { INodeType, INodeTypeDescription } from 'n8n-workflow';

export class MeuServico implements INodeType {
  description: INodeTypeDescription = {
    displayName: 'Meu Serviço',
    name: 'meuServico',
    icon: 'file:meuservico.svg',
    group: ['transform'],
    version: 1,
    subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
    description: 'Integração com Meu Serviço',
    defaults: {
      name: 'Meu Serviço',
    },
    inputs: ['main'],
    outputs: ['main'],
    credentials: [
      {
        name: 'meuServicoApi',
        required: true,
      },
    ],
    properties: [
      {
        displayName: 'Resource',
        name: 'resource',
        type: 'options',
        noDataExpression: true,
        options: [
          {
            name: 'Recurso 1',
            value: 'recurso1',
          },
          {
            name: 'Recurso 2',
            value: 'recurso2',
          },
        ],
        default: 'recurso1',
      },
    ],
  };
}
```

### 2. Template de Operation com Padrão 3 Níveis

```typescript
// nodes/MeuServico/v1/actions/recurso/getAll.operation.ts
import type { INodeProperties, IExecuteFunctions, INodeExecutionData } from 'n8n-workflow';

export const description: INodeProperties[] = [
  // 1. Return All
  {
    displayName: 'Return All',
    name: 'returnAll',
    type: 'boolean',
    default: false,
    description: 'Se deve retornar todos os resultados ou apenas um conjunto limitado',
    displayOptions: {
      show: {
        resource: ['recurso'],
        operation: ['getAll'],
      },
    },
  },
  // 2. Limit
  {
    displayName: 'Limit',
    name: 'limit',
    type: 'number',
    default: 50,
    typeOptions: {
      minValue: 1,
      maxValue: 500,
    },
    displayOptions: {
      show: {
        resource: ['recurso'],
        operation: ['getAll'],
        returnAll: [false],
      },
    },
  },
  // 3. PADRÃO 3 NÍVEIS - Filtro Principal
  {
    displayName: 'Filtrar por Item',
    name: 'itemMode',
    type: 'options',
    options: [
      {
        name: 'Todos os Itens',
        value: 'all',
        description: 'Buscar todos os itens (padrão)',
      },
      {
        name: 'Selecionar da Lista',
        value: 'list',
        description: 'Escolher um item específico da lista',
      },
      {
        name: 'Inserir ID Manualmente',
        value: 'manual',
        description: 'Digitar manualmente o ID do item',
      },
    ],
    default: 'all',
    noDataExpression: false,
    displayOptions: {
      show: {
        resource: ['recurso'],
        operation: ['getAll'],
      },
    },
  },
  // 4. Campo dependente - Lista
  {
    displayName: 'Item',
    name: 'itemId',
    type: 'options',
    typeOptions: {
      loadOptionsMethod: 'getItems',
    },
    default: '',
    displayOptions: {
      show: {
        resource: ['recurso'],
        operation: ['getAll'],
        itemMode: ['list'],
      },
    },
  },
  // 5. Campo dependente - Manual
  {
    displayName: 'ID do Item',
    name: 'itemIdManual',
    type: 'string',
    default: '',
    placeholder: '123456',
    description: 'ID numérico do item',
    typeOptions: {
      validationRegex: '^[0-9]+$',
      validationMessage: 'Use apenas números',
    },
    displayOptions: {
      show: {
        resource: ['recurso'],
        operation: ['getAll'],
        itemMode: ['manual'],
      },
    },
  },
  // 6. Filtros Adicionais
  {
    displayName: 'Filtros Adicionais',
    name: 'filters',
    type: 'collection',
    placeholder: 'Adicionar Filtro',
    default: {},
    displayOptions: {
      show: {
        resource: ['recurso'],
        operation: ['getAll'],
      },
    },
    options: [
      // Adicionar filtros aqui
    ],
  },
];

export const execute = async function (
  this: IExecuteFunctions,
  items: INodeExecutionData[]
): Promise<INodeExecutionData[][]> {
  const returnData: INodeExecutionData[] = [];
  
  // Se não houver itens (comum com AI), criar um vazio
  const itemsToProcess = items.length === 0 ? [{ json: {} }] : items;
  
  for (let i = 0; i < itemsToProcess.length; i++) {
    try {
      const returnAll = this.getNodeParameter('returnAll', i, false) as boolean;
      const itemMode = this.getNodeParameter('itemMode', i, 'all') as string;
      
      let itemId: string | undefined;
      
      if (itemMode === 'list') {
        itemId = this.getNodeParameter('itemId', i) as string;
      } else if (itemMode === 'manual') {
        itemId = this.getNodeParameter('itemIdManual', i) as string;
        // Validação
        if (itemId && !/^\d+$/.test(itemId)) {
          throw new Error(`ID inválido: "${itemId}". Use apenas números.`);
        }
      }
      
      // Construir query
      const qs: any = {};
      if (itemId) {
        qs.item_id = itemId;
      }
      
      // Fazer request
      const response = await this.helpers.httpRequestWithAuthentication.call(
        this,
        'meuServicoApi',
        {
          method: 'GET',
          url: 'https://api.meuservico.com/items',
          qs,
        }
      );
      
      returnData.push(...this.helpers.returnJsonArray(response));
    } catch (error) {
      if (this.continueOnFail()) {
        returnData.push({ json: { error: (error as Error).message } });
        continue;
      }
      throw error;
    }
  }
  
  return [returnData];
};
```

### 3. Template de Credenciais

```typescript
// credentials/MeuServicoApi.credentials.ts
import type {
  IAuthenticateGeneric,
  ICredentialTestRequest,
  ICredentialType,
  INodeProperties,
} from 'n8n-workflow';

export class MeuServicoApi implements ICredentialType {
  name = 'meuServicoApi';
  displayName = 'Meu Serviço API';
  documentationUrl = 'https://docs.meuservico.com';
  properties: INodeProperties[] = [
    {
      displayName: 'API Key',
      name: 'apiKey',
      type: 'string',
      typeOptions: { password: true },
      default: '',
    },
  ];
  
  authenticate: IAuthenticateGeneric = {
    type: 'generic',
    properties: {
      headers: {
        Authorization: '={{$credentials.apiKey}}',
      },
    },
  };
  
  test: ICredentialTestRequest = {
    request: {
      baseURL: 'https://api.meuservico.com',
      url: '/health',
    },
  };
}
```

## 🧪 Testes Padrão

### 1. Gerar Automaticamente
```bash
npm run test:generate -- --operation=recurso/getAll --type=structure
npm run test:generate -- --operation=recurso/getAll --type=execution  
npm run test:generate -- --operation=recurso/getAll --type=contract
```

### 2. Checklist de Testes
- [ ] Teste de estrutura detecta campos duplicados
- [ ] Teste de execução cobre sucesso e erro
- [ ] Teste de contrato valida parâmetros API
- [ ] Validação de campos numéricos
- [ ] Tratamento de arrays vazios

## 📝 Checklist Completo

### Antes de Começar
- [ ] Criar branch: `git checkout -b feat/meu-servico`
- [ ] Copiar templates acima
- [ ] Adaptar para seu serviço

### Durante Desenvolvimento
- [ ] Seguir padrão 3 níveis para filtros
- [ ] Validar IDs numéricos
- [ ] Adicionar hints e descriptions
- [ ] Tratar erros adequadamente

### Antes de Finalizar
- [ ] Executar: `./scripts/dev-check.sh`
- [ ] Gerar testes com `npm run test:generate`
- [ ] Testar no n8n: `./install`
- [ ] Documentar no README

## 🎯 Exemplo Completo

Ver implementação de referência em:
- `nodes/Hotmart/v1/actions/subscription/getAll.operation.ts`
- `__tests__/unit/actions/subscription/getTransactions.structure.test.ts`

## ⚡ Comando Rápido

```bash
# Copiar estrutura de exemplo
cp -r nodes/Hotmart nodes/MeuServico
# Ajustar nomes e implementação
# Gerar testes
npm run test:generate -- --operation=meurecurso/minhaoperacao --type=structure
# Verificar
./scripts/dev-check.sh
```