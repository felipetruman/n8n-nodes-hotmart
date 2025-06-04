# 📋 IMPLEMENTAÇÃO CORRETA - PADRÃO 3 NÍVEIS PARA TODOS OS LOADOPTIONS

**Data**: 04/06/2025  
**REGRA**: TODOS os campos com loadOptions devem sair da collection e ter padrão 3 níveis

## 🎯 O PADRÃO CORRETO

**REGRA ABSOLUTA**: Se tem loadOptions → Precisa de 3 campos no primeiro nível

---

## 1️⃣ getResumoVendas (Sumário de Vendas)

### Campos que DEVEM sair da collection filters:

1. **ID do Produto** (tem loadOptions) → 3 campos no primeiro nível
2. **Tipo de Pagamento** (tem loadOptions) → 3 campos no primeiro nível  
3. **Status da Transação** (tem loadOptions) → 3 campos no primeiro nível

### IMPLEMENTAÇÃO:

```typescript
// FORA da collection, no primeiro nível:

// 1. PRODUTO - 3 campos
{
  displayName: 'Filtrar por Produto',
  name: 'productFilterMode',
  type: 'options',
  options: [
    { name: 'Todos os Produtos', value: 'all', description: 'Buscar vendas de todos os produtos' },
    { name: 'Selecionar da Lista', value: 'list', description: 'Escolher produto específico' },
    { name: 'Inserir ID Manualmente', value: 'manual', description: 'Digitar ID do produto' },
  ],
  default: 'all',
  displayOptions: {
    show: {
      resource: ['sales'],
      operation: ['getResumoVendas'],
    },
  },
},
{
  displayName: 'Produto',
  name: 'productId',
  type: 'options',
  typeOptions: {
    loadOptionsMethod: 'getProducts',
  },
  displayOptions: {
    show: {
      resource: ['sales'],
      operation: ['getResumoVendas'],
      productFilterMode: ['list'],
    },
  },
},
{
  displayName: 'ID do Produto',
  name: 'productIdManual',
  type: 'string',
  placeholder: 'prod_1234567890',
  displayOptions: {
    show: {
      resource: ['sales'],
      operation: ['getResumoVendas'],
      productFilterMode: ['manual'],
    },
  },
},

// 2. TIPO DE PAGAMENTO - 3 campos
{
  displayName: 'Filtrar por Tipo de Pagamento',
  name: 'paymentTypeMode',
  type: 'options',
  options: [
    { name: 'Todos os Tipos', value: 'all', description: 'Qualquer forma de pagamento' },
    { name: 'Selecionar da Lista', value: 'list', description: 'Escolher tipo específico' },
    { name: 'Inserir Manualmente', value: 'manual', description: 'Digitar código do tipo' },
  ],
  default: 'all',
  displayOptions: {
    show: {
      resource: ['sales'],
      operation: ['getResumoVendas'],
    },
  },
},
{
  displayName: 'Tipo de Pagamento',
  name: 'paymentType',
  type: 'options',
  typeOptions: {
    loadOptionsMethod: 'getPaymentTypes',
  },
  displayOptions: {
    show: {
      resource: ['sales'],
      operation: ['getResumoVendas'],
      paymentTypeMode: ['list'],
    },
  },
},
{
  displayName: 'Código do Tipo de Pagamento',
  name: 'paymentTypeManual',
  type: 'string',
  placeholder: 'CREDIT_CARD',
  displayOptions: {
    show: {
      resource: ['sales'],
      operation: ['getResumoVendas'],
      paymentTypeMode: ['manual'],
    },
  },
},

// 3. STATUS DA TRANSAÇÃO - 3 campos
{
  displayName: 'Filtrar por Status',
  name: 'transactionStatusMode',
  type: 'options',
  options: [
    { name: 'Todos os Status', value: 'all', description: 'Qualquer status de transação' },
    { name: 'Selecionar da Lista', value: 'list', description: 'Escolher status específico' },
    { name: 'Inserir Manualmente', value: 'manual', description: 'Digitar código do status' },
  ],
  default: 'all',
  displayOptions: {
    show: {
      resource: ['sales'],
      operation: ['getResumoVendas'],
    },
  },
},
{
  displayName: 'Status da Transação',
  name: 'transactionStatus',
  type: 'options',
  typeOptions: {
    loadOptionsMethod: 'getTransactionStatuses',
  },
  displayOptions: {
    show: {
      resource: ['sales'],
      operation: ['getResumoVendas'],
      transactionStatusMode: ['list'],
    },
  },
},
{
  displayName: 'Código do Status',
  name: 'transactionStatusManual',
  type: 'string',
  placeholder: 'APPROVED',
  displayOptions: {
    show: {
      resource: ['sales'],
      operation: ['getResumoVendas'],
      transactionStatusMode: ['manual'],
    },
  },
},
```

### Collection filters agora só terá campos SEM loadOptions:
- start_date
- end_date
- sales_source
- affiliate_name
- offer_code
- transaction

---

## 2️⃣ getComissoesVendas

### Campos que DEVEM sair da collection:

1. **ID do Produto** → 3 campos no primeiro nível
2. **Status da Transação** → 3 campos no primeiro nível

### Collection filters mantém:
- start_date
- end_date
- transaction
- commission_as (não tem loadOptions, é texto simples)

---

## 3️⃣ getDetalhamentoPrecos

### Campos que DEVEM sair da collection:

1. **ID do Produto** → 3 campos no primeiro nível
2. **Status da Transação** → 3 campos no primeiro nível
3. **Tipo de Pagamento** → 3 campos no primeiro nível

### Collection filters mantém:
- start_date
- end_date
- transaction

---

## 4️⃣ getParticipantesVendas

### Campos que DEVEM sair da collection:

1. **ID do Produto** → 3 campos no primeiro nível
2. **Comissionado Como** → 3 campos no primeiro nível
3. **Status da Transação** → 3 campos no primeiro nível

### Collection filters mantém:
- start_date
- end_date
- buyer_email
- sales_source
- transaction
- buyer_name
- affiliate_name

---

## 📊 RESUMO DO PADRÃO

### REGRA SIMPLES:
1. **TEM loadOptions?** → SAI da collection → 3 campos no primeiro nível
2. **NÃO tem loadOptions?** → FICA na collection

### Para cada campo com loadOptions:
1. Campo `[field]Mode` com 3 opções (all/list/manual)
2. Campo original com displayOptions (só aparece quando mode=list)
3. Campo `[field]Manual` para entrada manual (só aparece quando mode=manual)

### Exemplo de processamento:
```typescript
// Para cada campo com 3 níveis
const productFilterMode = this.getNodeParameter('productFilterMode', i, 'all') as string;
let productId: string | undefined;

if (productFilterMode === 'list') {
  productId = this.getNodeParameter('productId', i) as string;
} else if (productFilterMode === 'manual') {
  productId = this.getNodeParameter('productIdManual', i) as string;
}

// Só adiciona ao query se não for 'all'
if (productId) {
  qs.product_id = productId;
}
```

## ✅ TOTAL DE IMPLEMENTAÇÕES:

- **getResumoVendas**: 3 campos × 3 = 9 novos campos
- **getComissoesVendas**: 2 campos × 3 = 6 novos campos
- **getDetalhamentoPrecos**: 3 campos × 3 = 9 novos campos
- **getParticipantesVendas**: 3 campos × 3 = 9 novos campos

**TOTAL**: 33 novos campos no primeiro nível!