# 📋 ESPECIFICAÇÃO ULTRA DETALHADA - subscription/getSummary

**Arquivo**: `/nodes/Hotmart/v1/actions/subscription/getSummary.operation.ts`  
**Status Atual**: ✅ JÁ IMPLEMENTADO COM PADRÃO 3 NÍVEIS  
**Ação Necessária**: NENHUMA - Já está perfeito!

## 🔍 ANÁLISE DETALHADA DO CÓDIGO ATUAL

### ✅ O QUE JÁ EXISTE (linhas 53-126):

#### 1. Campo productMode (linhas 53-84) - PERFEITO!
```typescript
{
  displayName: 'Filtrar por Produto',
  name: 'productMode',
  type: 'options',
  options: [
    {
      name: 'Todos os Produtos',
      value: 'all',
      description: 'Buscar sumário de todos os produtos (padrão)',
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
  description: 'Como você deseja filtrar o sumário por produto?',
  hint: 'Dica: "Todos os Produtos" é mais rápido para análises gerais',
  displayOptions: {
    show: {
      resource: ['subscription'],
      operation: ['getSummary'],
    },
  },
}
```

**✅ ANÁLISE**: 
- Implementa corretamente o padrão de 3 níveis
- Opção padrão é 'all' (correto para operações de sumário)
- Hints e descriptions em português
- displayOptions configurado corretamente

#### 2. Campo productId (linhas 85-105) - PERFEITO!
```typescript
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
  description: 'Selecione o produto para filtrar o sumário. IMPORTANTE: O valor enviado será o ID numérico do produto.',
  placeholder: 'Digite para buscar...',
  displayOptions: {
    show: {
      resource: ['subscription'],
      operation: ['getSummary'],
      productMode: ['list'],
    },
  },
  hint: 'AI AGENTS: Este campo retorna o ID numérico (value) do produto, não o nome (name).',
}
```

**✅ ANÁLISE**:
- Usa loadOptionsMethod correto ('getProducts')
- Só aparece quando productMode === 'list'
- Hint específico para AI Agents
- Descrição clara sobre retornar ID numérico

#### 3. Campo productIdManual (linhas 106-126) - PERFEITO!
```typescript
{
  displayName: 'ID do Produto',
  name: 'productIdManual',
  type: 'string',
  default: '',
  noDataExpression: false,
  placeholder: '1234567',
  description: 'ID numérico do produto (7 dígitos). ATENÇÃO: NÃO use o nome do produto aqui, apenas números!',
  hint: 'APENAS NÚMEROS! Exemplo: 1234567. Se você tem "Escola de Automação", use o ID numérico correspondente.',
  displayOptions: {
    show: {
      resource: ['subscription'],
      operation: ['getSummary'],
      productMode: ['manual'],
    },
  },
  typeOptions: {
    validationRegex: '^[0-9]+$',
    validationMessage: 'Use apenas números. O ID do produto deve conter apenas dígitos (ex: 1234567)',
  },
}
```

**✅ ANÁLISE**:
- Validação regex implementada
- Mensagens de erro claras
- Placeholder e hints úteis
- Só aparece quando productMode === 'manual'

### 🔧 LÓGICA DE PROCESSAMENTO (linhas 208-222) - PERFEITA!

```typescript
// Processar filtro de produto com padrão 3 níveis
const productMode = this.getNodeParameter('productMode', i, 'all') as string;
let productId: string | undefined;

if (productMode === 'list') {
  productId = this.getNodeParameter('productId', i) as string;
} else if (productMode === 'manual') {
  productId = this.getNodeParameter('productIdManual', i) as string;
  // Validação adicional para ID manual
  if (productId && !/^\d+$/.test(productId)) {
    throw new Error(`ID do produto inválido: "${productId}". Deve conter apenas números.`);
  }
}
// Se productMode === 'all', productId fica undefined

// ... mais adiante (linha 243-245)
// Adicionar productId se foi definido
if (productId) {
  qs.product_id = parseInt(productId, 10);
}
```

**✅ ANÁLISE**:
- Lógica implementa corretamente os 3 casos
- Validação dupla (UI + código) para segurança
- Conversão correta para número na API
- Se productMode === 'all', não envia filtro (correto)

## 📊 CONCLUSÃO

### ✅ STATUS: JÁ IMPLEMENTADO PERFEITAMENTE!

Este arquivo **JÁ POSSUI** a implementação completa do padrão 3 níveis:
1. ✅ Campo productMode com 3 opções
2. ✅ Campo productId com loadOptions
3. ✅ Campo productIdManual com validação
4. ✅ Lógica de processamento correta
5. ✅ Hints para AI Agents
6. ✅ Validações funcionando

### 🎯 AÇÃO NECESSÁRIA: NENHUMA

Este arquivo deve servir como **MODELO/TEMPLATE** para implementar o mesmo padrão nos outros recursos!

---

# 📋 ESPECIFICAÇÃO DETALHADA - subscription/cancelList

**Arquivo**: `/nodes/Hotmart/v1/actions/subscription/cancelList.operation.ts`  
**Status Atual**: ❌ SEM PADRÃO 3 NÍVEIS  
**Ação Necessária**: IMPLEMENTAR PADRÃO COMPLETO

## 🔍 ANÁLISE DO CÓDIGO ATUAL

### ❌ O QUE EXISTE HOJE (problema):

#### Campo único subscriberCodes (linhas 5-23):
```typescript
{
  displayName: 'Códigos dos Assinantes',
  name: 'subscriberCodes',
  type: 'string',
  required: true,
  default: '',
  placeholder: 'sub_123abc, sub_456def, sub_789ghi',
  description: 'Lista de códigos de assinantes para cancelar, separados por vírgula. Formato: sub_[código]',
  hint: '⚠️ Máximo recomendado: 100 assinaturas por vez. Use vírgulas para separar os códigos',
  typeOptions: {
    rows: 3,
  },
  displayOptions: {
    show: {
      resource: ['subscription'],
      operation: ['cancelList'],
    },
  },
}
```

**❌ PROBLEMAS**:
1. Não tem opção de filtrar por produto
2. Requer que usuário já saiba os códigos específicos
3. Não permite cancelar "todas as assinaturas de um produto"
4. Dificulta automação em massa

## 🛠️ O QUE PRECISA SER IMPLEMENTADO

### 1. ADICIONAR Campo de Modo de Seleção (NOVO - linha 5)

```typescript
{
  displayName: 'Modo de Seleção',
  name: 'selectionMode',
  type: 'options',
  options: [
    {
      name: 'Por Produto',
      value: 'byProduct',
      description: 'Cancelar assinaturas de um produto específico',
    },
    {
      name: 'Por Códigos Específicos',
      value: 'byCodes',
      description: 'Informar códigos específicos de assinantes',
    },
  ],
  default: 'byProduct',
  noDataExpression: false,
  description: 'Como você deseja selecionar as assinaturas para cancelamento?',
  hint: '⚠️ CUIDADO: Esta operação cancela assinaturas em massa!',
  displayOptions: {
    show: {
      resource: ['subscription'],
      operation: ['cancelList'],
    },
  },
}
```

### 2. ADICIONAR Filtro por Produto com 3 Níveis (NOVO - após selectionMode)

```typescript
{
  displayName: 'Filtrar por Produto',
  name: 'productMode',
  type: 'options',
  options: [
    {
      name: 'Todos os Produtos',
      value: 'all',
      description: '⚠️ PERIGO: Cancelar assinaturas de TODOS os produtos',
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
  default: 'list', // Mais seguro que 'all'
  noDataExpression: false,
  description: 'Escolha de qual produto cancelar as assinaturas',
  hint: '🚨 AVISO: Todos os assinantes do produto selecionado terão suas assinaturas canceladas!',
  displayOptions: {
    show: {
      resource: ['subscription'],
      operation: ['cancelList'],
      selectionMode: ['byProduct'],
    },
  },
}
```

### 3. ADICIONAR Campo de Seleção de Produto (NOVO)

```typescript
{
  displayName: 'Produto',
  name: 'productId',
  type: 'options',
  typeOptions: {
    loadOptionsMethod: 'getProducts',
  },
  default: '',
  required: true,
  noDataExpression: false,
  description: 'Selecione o produto cujas assinaturas serão canceladas',
  placeholder: 'Escolha um produto...',
  displayOptions: {
    show: {
      resource: ['subscription'],
      operation: ['cancelList'],
      selectionMode: ['byProduct'],
      productMode: ['list'],
    },
  },
  hint: '⚠️ TODAS as assinaturas ativas deste produto serão canceladas',
}
```

### 4. ADICIONAR Campo Manual de Produto (NOVO)

```typescript
{
  displayName: 'ID do Produto',
  name: 'productIdManual',
  type: 'string',
  default: '',
  required: true,
  noDataExpression: false,
  placeholder: '1234567',
  description: 'ID numérico do produto cujas assinaturas serão canceladas',
  hint: 'APENAS NÚMEROS! Todas as assinaturas ativas deste produto serão canceladas',
  displayOptions: {
    show: {
      resource: ['subscription'],
      operation: ['cancelList'],
      selectionMode: ['byProduct'],
      productMode: ['manual'],
    },
  },
  typeOptions: {
    validationRegex: '^[0-9]+$',
    validationMessage: 'Use apenas números. O ID do produto deve conter apenas dígitos',
  },
}
```

### 5. MODIFICAR Campo subscriberCodes (linha 6 - ajustar displayOptions)

```typescript
{
  displayName: 'Códigos dos Assinantes',
  name: 'subscriberCodes',
  type: 'string',
  required: true,
  default: '',
  placeholder: 'sub_123abc, sub_456def, sub_789ghi',
  description: 'Lista de códigos de assinantes para cancelar, separados por vírgula',
  hint: '⚠️ Máximo recomendado: 100 assinaturas por vez',
  typeOptions: {
    rows: 3,
  },
  displayOptions: {
    show: {
      resource: ['subscription'],
      operation: ['cancelList'],
      selectionMode: ['byCodes'], // MUDANÇA: Só aparece neste modo
    },
  },
}
```

### 6. ADICIONAR Filtros Adicionais (NOVO - collection)

```typescript
{
  displayName: 'Filtros Adicionais',
  name: 'filters',
  type: 'collection',
  placeholder: 'Adicionar Filtro',
  default: {},
  description: 'Filtros para refinar quais assinaturas cancelar',
  displayOptions: {
    show: {
      resource: ['subscription'],
      operation: ['cancelList'],
      selectionMode: ['byProduct'],
    },
  },
  options: [
    {
      displayName: 'Status da Assinatura',
      name: 'status',
      type: 'options',
      options: [
        { name: 'Ativas', value: 'ACTIVE', description: 'Apenas assinaturas ativas' },
        { name: 'Atrasadas', value: 'DELAYED', description: 'Assinaturas com pagamento atrasado' },
        { name: 'Canceladas', value: 'CANCELLED', description: 'Assinaturas já canceladas' },
      ],
      default: 'ACTIVE',
      description: 'Filtrar por status específico da assinatura',
    },
    {
      displayName: 'Plano',
      name: 'planId',
      type: 'string',
      default: '',
      placeholder: 'PLAN_123456',
      description: 'ID do plano específico para cancelar',
      hint: 'Deixe vazio para cancelar de todos os planos',
    },
    {
      displayName: 'Data de Criação (Início)',
      name: 'startDate',
      type: 'dateTime',
      default: '',
      description: 'Cancelar apenas assinaturas criadas após esta data',
    },
    {
      displayName: 'Data de Criação (Fim)',
      name: 'endDate',
      type: 'dateTime',
      default: '',
      description: 'Cancelar apenas assinaturas criadas até esta data',
    },
  ],
}
```

### 7. NOVA LÓGICA DE PROCESSAMENTO (execute function)

```typescript
export const execute = async function (
  this: IExecuteFunctions,
  items: INodeExecutionData[]
): Promise<INodeExecutionData[][]> {
  const returnData: INodeExecutionData[] = [];
  const itemsToProcess = items.length === 0 ? [{ json: {} }] : items;

  for (let i = 0; i < itemsToProcess.length; i++) {
    try {
      const selectionMode = this.getNodeParameter('selectionMode', i) as string;
      const options = this.getNodeParameter('options', i, {}) as { sendMail?: boolean };
      const sendMail = options.sendMail !== undefined ? options.sendMail : true;

      let subscriberCodes: string[] = [];

      if (selectionMode === 'byCodes') {
        // Modo antigo: códigos específicos
        subscriberCodes = (this.getNodeParameter('subscriberCodes', i) as string)
          .split(',')
          .map((code) => code.trim())
          .filter(code => code); // Remove vazios
      } else {
        // Modo novo: buscar por produto
        const productMode = this.getNodeParameter('productMode', i) as string;
        
        let productId: string | undefined;
        if (productMode === 'list') {
          productId = this.getNodeParameter('productId', i) as string;
        } else if (productMode === 'manual') {
          productId = this.getNodeParameter('productIdManual', i) as string;
          if (productId && !/^\d+$/.test(productId)) {
            throw new Error(`ID do produto inválido: "${productId}". Deve conter apenas números.`);
          }
        }
        
        // Buscar filtros adicionais
        const filters = this.getNodeParameter('filters', i, {}) as {
          status?: string;
          planId?: string;
          startDate?: string;
          endDate?: string;
        };

        // Primeiro, buscar as assinaturas que atendem aos critérios
        const queryParams: any = {
          max_results: 500, // Máximo por página
        };
        
        if (productId) {
          queryParams.product_id = productId;
        }
        
        if (filters.status) {
          queryParams.status = filters.status;
        }
        
        if (filters.planId) {
          queryParams.plan_id = filters.planId;
        }
        
        if (filters.startDate) {
          queryParams.start_date = filters.startDate;
        }
        
        if (filters.endDate) {
          queryParams.end_date = filters.endDate;
        }

        // Buscar todas as assinaturas que atendem aos critérios
        const subscriptionsResponse = await hotmartApiRequest.call(
          this,
          'GET',
          '/payments/api/v1/subscriptions',
          {},
          queryParams
        );

        // Extrair os subscriber_codes
        const subscriptions = subscriptionsResponse.items || [];
        subscriberCodes = subscriptions.map((sub: any) => sub.subscriber_code);

        if (subscriberCodes.length === 0) {
          throw new Error('Nenhuma assinatura encontrada com os critérios especificados');
        }

        // Aviso se for cancelar muitas assinaturas
        if (subscriberCodes.length > 100) {
          console.warn(`AVISO: Cancelando ${subscriberCodes.length} assinaturas. Isso pode demorar.`);
        }
      }

      // Cancelar as assinaturas
      const body = {
        subscriber_code: subscriberCodes,
        send_mail: sendMail,
      };

      const responseData = await hotmartApiRequest.call(
        this,
        'POST',
        '/payments/api/v1/subscriptions/cancel',
        body
      );

      // Adicionar informações sobre a operação
      const result = {
        ...responseData,
        total_to_cancel: subscriberCodes.length,
        selection_mode: selectionMode,
      };

      const executionData = this.helpers.constructExecutionMetaData(
        this.helpers.returnJsonArray(result as IDataObject),
        { itemData: { item: i } }
      );

      returnData.push(...executionData);
    } catch (error) {
      if (this.continueOnFail()) {
        returnData.push({ json: { error: (error as Error).message }, pairedItem: { item: i } });
        continue;
      }
      throw error;
    }
  }

  return [returnData];
};
```

## 📊 RESUMO DAS MUDANÇAS

### ✅ NOVOS CAMPOS A ADICIONAR:
1. `selectionMode` - Escolher entre produto ou códigos
2. `productMode` - Padrão 3 níveis (all/list/manual)
3. `productId` - Dropdown com loadOptions
4. `productIdManual` - Campo manual com validação
5. `filters` - Collection com filtros adicionais

### 🔧 CAMPOS A MODIFICAR:
1. `subscriberCodes` - Adicionar condição no displayOptions

### 📝 LÓGICA A IMPLEMENTAR:
1. Se `selectionMode === 'byProduct'`:
   - Buscar assinaturas do produto com filtros
   - Extrair subscriber_codes
   - Cancelar em massa
2. Se `selectionMode === 'byCodes'`:
   - Usar comportamento atual

### ⚠️ CONSIDERAÇÕES DE SEGURANÇA:
1. Default do productMode é 'list' (não 'all') por segurança
2. Avisos claros sobre operação em massa
3. Log de quantidade de assinaturas a cancelar
4. Validação de IDs manuais