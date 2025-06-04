# 📋 ESPECIFICAÇÃO TÉCNICA DETALHADA - Padronização n8n-nodes-hotmart

**Data**: 04/06/2025  
**Versão**: 1.0  
**Status**: Para Aprovação

## 🎯 Objetivo
Detalhar tecnicamente cada implementação necessária para padronizar todos os recursos e ações do n8n-nodes-hotmart.

---

# 🔴 PRIORIDADE ALTA - Implementações Críticas

## 1. subscription/getSummary - Adicionar 3 níveis para product_id

### 📍 Arquivo: `nodes/Hotmart/v1/actions/subscription/getSummary.operation.ts`

### 🎯 Objetivo
Permitir que usuários possam:
- Ver sumário de TODAS as assinaturas (sem filtro)
- Selecionar um produto específico da lista
- Inserir manualmente um ID de produto

### 📊 Implementação Detalhada

#### 1.1 Adicionar campo productMode
```typescript
{
  displayName: 'Filtrar por Produto',
  name: 'productMode',
  type: 'options',
  options: [
    {
      name: 'Todos os Produtos',
      value: 'all',
      description: 'Buscar sumário de assinaturas de todos os produtos (padrão)',
    },
    {
      name: 'Selecionar da Lista',
      value: 'list',
      description: 'Escolher um produto específico da lista',
    },
    {
      name: 'Inserir Manualmente',
      value: 'manual',
      description: 'Digitar manualmente o ID do produto',
    },
  ],
  default: 'all',
  noDataExpression: false,
  description: 'Como você deseja filtrar as assinaturas por produto?',
  displayOptions: {
    show: {
      resource: ['subscription'],
      operation: ['getSummary'],
    },
  },
}
```

#### 1.2 Campo dropdown para seleção
```typescript
{
  displayName: 'Produto',
  name: 'product_id',
  type: 'options',
  typeOptions: {
    loadOptionsMethod: 'getProducts',
  },
  default: '',
  description: 'Selecione o produto para filtrar o sumário',
  displayOptions: {
    show: {
      resource: ['subscription'],
      operation: ['getSummary'],
      productMode: ['list'],
    },
  },
}
```

#### 1.3 Campo manual
```typescript
{
  displayName: 'ID do Produto',
  name: 'productIdManual',
  type: 'string',
  default: '',
  placeholder: 'PROD_123456',
  description: 'ID do produto para filtrar o sumário',
  hint: 'Use o ID exato do produto. Exemplo: PROD_123456 ou 123456',
  typeOptions: {
    validationRegex: '^[A-Z0-9_]+$',
    validationMessage: 'Use apenas letras maiúsculas, números e underscore',
  },
  displayOptions: {
    show: {
      resource: ['subscription'],
      operation: ['getSummary'],
      productMode: ['manual'],
    },
  },
}
```

#### 1.4 Lógica de processamento
```typescript
// No execute():
const productMode = this.getNodeParameter('productMode', i, 'all') as string;
let productId: string | undefined;

if (productMode === 'list') {
  productId = this.getNodeParameter('product_id', i) as string;
} else if (productMode === 'manual') {
  productId = this.getNodeParameter('productIdManual', i) as string;
  if (productId && !/^[A-Z0-9_]+$/.test(productId)) {
    throw new Error(`ID do produto inválido: "${productId}"`);
  }
}

// Adicionar ao queryParams apenas se não for 'all'
if (productId && productId.trim()) {
  queryParams.product_id = productId.trim();
}
```

### ⚠️ Considerações
- Manter compatibilidade com workflows existentes
- Campo product_id atual deve ser removido após migração
- Adicionar testes para os 3 cenários

---

## 2. subscription/cancelList - Adicionar 3 níveis para product_id

### 📍 Arquivo: `nodes/Hotmart/v1/actions/subscription/cancelList.operation.ts`

### 🎯 Objetivo
Permitir cancelamento em massa de assinaturas:
- De TODOS os produtos
- De um produto específico selecionado
- De um produto inserido manualmente

### 📊 Implementação Detalhada

#### 2.1 Estrutura similar ao getSummary
- Mesmo padrão de 3 campos (productMode, product_id, productIdManual)
- Mesmas validações e displayOptions

#### 2.2 Diferença na descrição
```typescript
{
  displayName: 'Filtrar por Produto',
  name: 'productMode',
  // ... outras propriedades ...
  description: 'Escolha quais assinaturas listar para cancelamento',
  hint: '⚠️ CUIDADO: Esta operação cancela assinaturas em massa!',
}
```

#### 2.3 Validação adicional
```typescript
// Adicionar confirmação para modo 'all'
if (productMode === 'all') {
  console.warn('[AVISO] Listando assinaturas de TODOS os produtos para cancelamento');
}
```

---

## 3. subscription/reactivateList - Adicionar 3 níveis para product_id

### 📍 Arquivo: `nodes/Hotmart/v1/actions/subscription/reactivateList.operation.ts`

### 🎯 Objetivo
Permitir reativação em massa de assinaturas canceladas

### 📊 Implementação
- Idêntica ao cancelList
- Ajustar mensagens para contexto de reativação
- Hint: "✅ Esta operação reativa e cobra assinaturas canceladas"

---

## 4. sales/getResumoVendas - Adicionar 3 níveis para product_id

### 📍 Arquivo: `nodes/Hotmart/v1/actions/sales/getResumoVendas.operation.ts`

### 🎯 Objetivo
Permitir visualização de resumo de vendas com filtro flexível

### 📊 Implementação Detalhada

#### 4.1 Mover product_id de additionalFilters para top-level
```typescript
// Remover de additionalFilters.options
// Adicionar como campos top-level com padrão 3 níveis
```

#### 4.2 Adicionar validação de datas
```typescript
// Se productMode === 'all' e não tiver datas, limitar resultados
if (productMode === 'all' && !startDate && !endDate) {
  console.warn('Buscando vendas de todos os produtos sem filtro de data - pode ser lento');
}
```

---

## 5. sales/getComissoesVendas - Adicionar 3 níveis para product_id

### 📍 Arquivo: `nodes/Hotmart/v1/actions/sales/getComissoesVendas.operation.ts`

### 🎯 Objetivo
Filtrar comissões por produto de forma flexível

### 📊 Implementação
- Padrão idêntico aos anteriores
- Considerar adicionar também para affiliate_id no futuro

---

## 6. product/getAll - Adicionar opção "Todos os Produtos"

### 📍 Arquivo: `nodes/Hotmart/v1/actions/product/getAll.operation.ts`

### 🎯 Objetivo
Completar o padrão de 3 níveis que já existe parcialmente

### 📊 Implementação Detalhada

#### 6.1 Atualizar productSelectionMode
```typescript
{
  displayName: 'Seleção de Produtos',
  name: 'productSelectionMode',
  type: 'options',
  options: [
    {
      name: 'Todos os Produtos',  // NOVA OPÇÃO
      value: 'all',
      description: 'Buscar todos os produtos disponíveis (padrão)',
    },
    {
      name: 'Selecionar da Lista',
      value: 'dropdown',
      description: 'Escolher produtos específicos da lista',
    },
    {
      name: 'Inserir ID Manualmente',
      value: 'manual',
      description: 'Digitar manualmente o ID do produto',
    },
  ],
  default: 'all',  // MUDAR DEFAULT
}
```

#### 6.2 Ajustar lógica
```typescript
// Se productSelectionMode === 'all', não adicionar filtro de ID
if (productSelectionMode !== 'all') {
  // Lógica existente para dropdown e manual
}
```

---

# 🟡 PRIORIDADE MÉDIA - Implementações Importantes

## 7. club/getAll - Completar 3 níveis para subdomain

### 📍 Arquivo: `nodes/Hotmart/v1/actions/club/getAll.operation.ts`

### ⚠️ ATENÇÃO: Verificar se API suporta buscar de todos os subdomínios

### 📊 Implementação Condicional

```typescript
// SE a API suportar 'all':
{
  name: 'Todos os Subdomínios',
  value: 'all',
  description: 'Buscar alunos de todas as áreas de membros',
}

// SE NÃO suportar, manter apenas 2 níveis e documentar:
// "A API da Hotmart não permite buscar alunos de todos os subdomínios simultaneamente"
```

---

## 8. club/getModules - Adicionar 3 níveis para subdomain

### 📍 Arquivo: `nodes/Hotmart/v1/actions/club/getModules.operation.ts`

### 📊 Implementação
- Substituir campo text por padrão 3 níveis
- LoadOptions: getClubSubdomains (já existe)
- Validação: lowercase, números e hífens apenas

---

## 9. club/getPages - Adicionar 3 níveis para product_id e module_id

### 📍 Arquivo: `nodes/Hotmart/v1/actions/club/getPages.operation.ts`

### 📊 Implementação Especial - Campos Dependentes

#### 9.1 product_id com 3 níveis (padrão normal)

#### 9.2 module_id com LoadOptions dinâmico
```typescript
// Criar novo método loadOptions
async getModulesByProduct(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
  const productId = this.getCurrentNodeParameter('product_id') as string;
  if (!productId) {
    return [];
  }
  
  // Chamar API para buscar módulos do produto
  // GET /club/api/v1/courses/{product_id}/modules
}
```

---

## 10. tickets/getAll - Adicionar 3 níveis para event_id

### 📍 Arquivo: `nodes/Hotmart/v1/actions/tickets/getAll.operation.ts`

### 📊 Implementação
- LoadOptions: getEventProducts (já existe)
- Adicionar opção "Todos os Eventos"
- Validação para IDs de eventos

---

## 11. coupon/create - Adicionar 3 níveis para product_id

### 📍 Arquivo: `nodes/Hotmart/v1/actions/coupon/create.operation.ts`

### 📊 Implementação
- Padrão normal de 3 níveis
- Importante: Não faz sentido criar cupom para "todos os produtos"
- Considerar remover opção "all" neste caso

---

# 🟢 PRIORIDADE BAIXA - Implementações Complementares

## 12-15. Demais implementações

### 📊 Padrão Geral
1. Adicionar campo [field]Mode
2. Adicionar campos dependentes (dropdown e manual)
3. Implementar lógica de processamento
4. Adicionar validações
5. Criar testes

---

# 📊 Resumo de Effort Points

| Prioridade | Implementações | Effort Points | Tempo Estimado |
|------------|----------------|---------------|----------------|
| 🔴 Alta | 6 | 18 | 2-3 dias |
| 🟡 Média | 5 | 20 | 2-3 dias |
| 🟢 Baixa | 4 | 12 | 1-2 dias |
| **TOTAL** | **15** | **50** | **5-8 dias** |

# ✅ Critérios de Aceitação

Para cada implementação:
1. [ ] Campos implementados conforme especificação
2. [ ] Validações funcionando corretamente
3. [ ] Hints e descriptions em português
4. [ ] Compatibilidade com workflows existentes
5. [ ] Testes unitários criados
6. [ ] Testado manualmente no n8n
7. [ ] Sem breaking changes

# 🚀 Plano de Execução Sugerido

## Sprint 1 (2-3 dias) - Prioridade Alta
- Day 1: Implementar subscription (getSummary, cancelList, reactivateList)
- Day 2: Implementar sales (getResumoVendas, getComissoesVendas)
- Day 3: Implementar product/getAll + testes

## Sprint 2 (2-3 dias) - Prioridade Média
- Day 4: Implementar club (getAll, getModules, getPages)
- Day 5: Implementar tickets/getAll e coupon/create
- Day 6: Testes de integração

## Sprint 3 (1-2 dias) - Prioridade Baixa
- Day 7: Implementar demais operações
- Day 8: Documentação e refinamentos

---

**Status**: Aguardando aprovação para início  
**Próximo passo**: Aprovar e iniciar Sprint 1