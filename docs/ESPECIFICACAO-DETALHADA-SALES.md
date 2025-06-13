# 📋 ESPECIFICAÇÃO DETALHADA - Operações de Vendas (Sales)

**Data**: 04/06/2025  
**Status**: Para implementação

## 📊 RESUMO DAS OPERAÇÕES DE VENDAS

| Operação | Status Atual | Ação Necessária |
|----------|--------------|-----------------|
| getHistoricoVendas | ✅ Já tem 3 níveis | NENHUMA - Usar como modelo |
| getParticipantesVendas | ❌ Sem 3 níveis | Implementar para productId |
| getDetalhamentoPrecos | ❌ Sem 3 níveis | Implementar para productId |
| getComissoesVendas | ❌ Sem 3 níveis | Implementar para productId |
| getResumoVendas | ❌ Sem 3 níveis | Implementar para productId |
| solicitarReembolso | N/A | Não é listagem - não precisa |

---

# 1️⃣ sales/getHistoricoVendas - JÁ IMPLEMENTADO ✅

**Arquivo**: `/nodes/Hotmart/v1/actions/sales/getHistoricoVendas.operation.ts`  
**Status**: ✅ MODELO PERFEITO - Já possui implementação completa

## Implementação Atual (linhas 78-135):

```typescript
// DENTRO DA COLLECTION 'filters'
{
  displayName: 'Filtrar por Produto',
  name: 'productFilterMode',
  type: 'options',
  options: [
    {
      name: 'Todos os Produtos',
      value: 'all',
      description: 'Buscar vendas de todos os produtos (padrão)',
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
  description: 'Como você deseja filtrar as vendas por produto?',
  hint: 'Dica: "Todos os Produtos" é mais rápido para análises gerais',
},
{
  displayName: 'Produto',
  name: 'productId',
  type: 'options',
  typeOptions: {
    loadOptionsMethod: 'getProducts',
  },
  default: '',
  noDataExpression: false,
  description: 'Selecione o produto para filtrar as vendas',
  displayOptions: {
    hide: {
      productFilterMode: ['all', 'manual'],
    },
  },
},
{
  displayName: 'ID do Produto',
  name: 'productIdManual',
  type: 'string',
  default: '',
  noDataExpression: false,
  placeholder: 'prod_1234567890',
  description: 'ID completo do produto. Formato: prod_[10 caracteres]',
  hint: 'Use o ID exato como aparece na Hotmart',
  displayOptions: {
    show: {
      productFilterMode: ['manual'],
    },
  },
  typeOptions: {
    validationRegex: '^prod_[a-zA-Z0-9]{10}$',
    validationMessage: 'Formato inválido. Use: prod_XXXXXXXXXX (10 caracteres após prod_)',
  },
},
```

### ⚠️ OBSERVAÇÃO IMPORTANTE:
- Em `getHistoricoVendas`, os campos estão DENTRO da collection `filters`
- Usa `displayOptions.hide` ao invés de `show` para o campo productId
- Valida formato completo: `prod_XXXXXXXXXX`

---

# 2️⃣ sales/getResumoVendas - PRECISA IMPLEMENTAÇÃO ❌

**Arquivo**: `/nodes/Hotmart/v1/actions/sales/getResumoVendas.operation.ts`  
**Status**: Tem apenas dropdown simples

## SITUAÇÃO ATUAL (linhas 74-86):

```typescript
// DENTRO DA COLLECTION 'filters'
{
  displayName: 'ID do Produto',
  name: 'productId',
  type: 'options',
  default: '',
  description: 'Resumo de vendas por produto específico. Exemplo: prod_1234567890',
  typeOptions: {
    loadOptionsMethod: 'getProducts',
  },
  noDataExpression: false,
  placeholder: 'Selecione ou digite',
  hint: 'Filtre por um produto específico',
},
```

## 🛠️ IMPLEMENTAÇÃO NECESSÁRIA:

### 1. SUBSTITUIR o campo productId por 3 novos campos:

```typescript
// REMOVER o campo productId atual (linhas 74-86)
// ADICIONAR estes 3 campos no lugar:

{
  displayName: 'Filtrar por Produto',
  name: 'productFilterMode',
  type: 'options',
  options: [
    {
      name: 'Todos os Produtos',
      value: 'all',
      description: 'Buscar resumo de vendas de todos os produtos (padrão)',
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
  description: 'Como você deseja filtrar o resumo de vendas por produto?',
  hint: 'Dica: "Todos os Produtos" fornece uma visão geral do negócio',
},
{
  displayName: 'Produto',
  name: 'productId',
  type: 'options',
  typeOptions: {
    loadOptionsMethod: 'getProducts',
  },
  default: '',
  noDataExpression: false,
  description: 'Selecione o produto para ver o resumo de vendas',
  placeholder: 'Escolha um produto...',
  displayOptions: {
    hide: {
      productFilterMode: ['all', 'manual'],
    },
  },
  hint: 'Mostra apenas vendas do produto selecionado',
},
{
  displayName: 'ID do Produto',
  name: 'productIdManual',
  type: 'string',
  default: '',
  noDataExpression: false,
  placeholder: 'prod_1234567890',
  description: 'ID completo do produto. Formato: prod_[10 caracteres]',
  hint: 'Use o ID exato como aparece na Hotmart',
  displayOptions: {
    show: {
      productFilterMode: ['manual'],
    },
  },
  typeOptions: {
    validationRegex: '^prod_[a-zA-Z0-9]{10}$',
    validationMessage: 'Formato inválido. Use: prod_XXXXXXXXXX (10 caracteres após prod_)',
  },
},
```

### 2. ATUALIZAR a lógica no execute():

```typescript
// LOCALIZAR onde processa os filtros (provavelmente algo como):
const filters = this.getNodeParameter('filters', i, {}) as any;

// ADICIONAR processamento do productFilterMode:
const productFilterMode = filters.productFilterMode || 'all';
let productId: string | undefined;

if (productFilterMode === 'list') {
  productId = filters.productId;
} else if (productFilterMode === 'manual') {
  productId = filters.productIdManual;
  // Validação adicional se necessário
  if (productId && !/^prod_[a-zA-Z0-9]{10}$/.test(productId)) {
    throw new Error(`ID do produto inválido: "${productId}". Use formato: prod_XXXXXXXXXX`);
  }
}

// AJUSTAR onde monta os query parameters:
if (productId) {
  qs.product_id = productId;
}
// Remover a linha antiga que pegava filters.productId diretamente
```

---

# 3️⃣ sales/getComissoesVendas - PRECISA IMPLEMENTAÇÃO ❌

**Arquivo**: `/nodes/Hotmart/v1/actions/sales/getComissoesVendas.operation.ts`  
**Status**: Tem apenas dropdown simples

## IMPLEMENTAÇÃO:
- Idêntica ao getResumoVendas
- Mesmos 3 campos (productFilterMode, productId, productIdManual)
- Mesma lógica de processamento

---

# 4️⃣ sales/getDetalhamentoPrecos - PRECISA IMPLEMENTAÇÃO ❌

**Arquivo**: `/nodes/Hotmart/v1/actions/sales/getDetalhamentoPrecos.operation.ts`  
**Status**: Tem apenas dropdown simples

## IMPLEMENTAÇÃO:
- Idêntica ao getResumoVendas
- Mesmos 3 campos
- Mesma lógica

---

# 5️⃣ sales/getParticipantesVendas - PRECISA IMPLEMENTAÇÃO ❌

**Arquivo**: `/nodes/Hotmart/v1/actions/sales/getParticipantesVendas.operation.ts`  
**Status**: Tem apenas dropdown simples

## IMPLEMENTAÇÃO:
- Idêntica ao getResumoVendas
- Mesmos 3 campos
- Mesma lógica

---

# 6️⃣ sales/solicitarReembolso - NÃO PRECISA ✅

**Arquivo**: `/nodes/Hotmart/v1/actions/sales/solicitarReembolso.operation.ts`  
**Status**: Operação de ação, não listagem

## MOTIVO:
- É uma operação que executa uma AÇÃO (reembolsar)
- Não é uma listagem/busca
- Precisa de transaction_code específico
- Não faz sentido ter "todos os produtos"

---

## 📊 RESUMO DAS MUDANÇAS NECESSÁRIAS

### Para cada operação (exceto getHistoricoVendas e solicitarReembolso):

1. **REMOVER**: Campo `productId` simples
2. **ADICIONAR**: 3 novos campos (productFilterMode, productId, productIdManual)
3. **ATUALIZAR**: Lógica de processamento no execute()
4. **MANTER**: Todos dentro da collection `filters`
5. **USAR**: displayOptions.hide para o productId (não show)

### Validações:
- Formato do ID: `prod_XXXXXXXXXX` (10 caracteres após prod_)
- Regex: `^prod_[a-zA-Z0-9]{10}$`

### Defaults:
- productFilterMode: 'all' (mais seguro para análises gerais)

### Total de implementações: 4 operações