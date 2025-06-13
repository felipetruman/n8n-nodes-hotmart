# 📋 Padrão de Filtro em 3 Níveis - Documentação Oficial

> Documentação do padrão de UX implementado para filtros condicionais no n8n-nodes-hotmart

## 🎯 Visão Geral

Este padrão foi desenvolvido para melhorar a experiência do usuário ao selecionar filtros, oferecendo 3 opções claras:

1. **Todos** - Não aplica filtro (mais rápido)
2. **Selecionar da Lista** - Usa loadOptions para buscar opções
3. **Inserir Manualmente** - Permite entrada direta de IDs

## 🏗️ Estrutura de Implementação

### 1. Campo Principal (Mode Selector)

```typescript
{
  displayName: 'Filtrar por [Recurso]',
  name: '[recurso]Mode',
  type: 'options',
  options: [
    {
      name: 'Todos os [Recursos]',
      value: 'all',
      description: 'Buscar todos os [recursos] (padrão)',
    },
    {
      name: 'Selecionar da Lista',
      value: 'list',
      description: 'Escolher um [recurso] específico da lista',
    },
    {
      name: 'Inserir ID do [Recurso]',
      value: 'manual',
      description: 'Digitar manualmente o ID do [recurso]',
    },
  ],
  default: 'all',
  noDataExpression: false,
  description: 'Como você deseja filtrar por [recurso]?',
  hint: 'Dica: "Todos os [Recursos]" é mais rápido para análises gerais',
  displayOptions: {
    show: {
      resource: ['[resource]'],
      operation: ['[operation]'],
    },
  },
}
```

### 2. Campo Lista (LoadOptions)

```typescript
{
  displayName: '[Recurso]',
  name: '[recurso]Id',
  type: 'options',
  typeOptions: {
    loadOptionsMethod: 'get[Recursos]',
  },
  default: '',
  required: false,
  noDataExpression: false,
  description: 'Selecione o [recurso] para filtrar. IMPORTANTE: O valor enviado será o ID numérico.',
  placeholder: 'Digite para buscar...',
  displayOptions: {
    show: {
      resource: ['[resource]'],
      operation: ['[operation]'],
      [recurso]Mode: ['list'],
    },
  },
  hint: 'AI AGENTS: Este campo retorna o ID numérico (value) do [recurso], não o nome (name).',
}
```

### 3. Campo Manual (String Input)

```typescript
{
  displayName: 'ID do [Recurso]',
  name: '[recurso]IdManual',
  type: 'string',
  default: '',
  noDataExpression: false,
  placeholder: '1234567',
  description: 'ID numérico do [recurso]. ATENÇÃO: Use apenas números!',
  hint: 'APENAS NÚMEROS! Exemplo: 1234567',
  displayOptions: {
    show: {
      resource: ['[resource]'],
      operation: ['[operation]'],
      [recurso]Mode: ['manual'],
    },
  },
  typeOptions: {
    validationRegex: '^[0-9]+$',
    validationMessage: 'Use apenas números. O ID deve conter apenas dígitos',
  },
}
```

## 🔧 Implementação no Execute

```typescript
// No método execute da operação
const [recurso]Mode = this.getNodeParameter('[recurso]Mode', i, 'all') as string;

// Determinar qual ID usar baseado no modo selecionado
let [recurso]Id: string | undefined;

if ([recurso]Mode === 'list') {
  // Pegar ID da lista selecionada
  [recurso]Id = this.getNodeParameter('[recurso]Id', i) as string;
} else if ([recurso]Mode === 'manual') {
  // Pegar ID inserido manualmente
  [recurso]Id = this.getNodeParameter('[recurso]IdManual', i) as string;
  
  // Validação adicional para IDs manuais
  if ([recurso]Id && !/^\d+$/.test([recurso]Id)) {
    throw new Error(`ID do [recurso] inválido: "${[recurso]Id}". Deve conter apenas números.`);
  }
}
// Se mode === 'all', [recurso]Id permanece undefined (não envia filtro)

// Adicionar ao objeto de query apenas se houver valor
const queryParams: any = {};
if ([recurso]Id) {
  queryParams.[recurso]_id = [recurso]Id;
}
```

## 📝 Exemplos de Implementação

### Exemplo 1: Filtro por Produto (subscription/getAll)

```typescript
// Campos na description
productMode: 'all' | 'list' | 'manual'
productId: campo com loadOptionsMethod: 'getProducts'
productIdManual: campo string para entrada manual

// No execute
const productMode = this.getNodeParameter('productMode', i, 'all') as string;
let productId: string | undefined;

if (productMode === 'list') {
  productId = this.getNodeParameter('productId', i) as string;
} else if (productMode === 'manual') {
  productId = this.getNodeParameter('productIdManual', i) as string;
}

if (productId) {
  queryParams.product_id = productId;
}
```

### Exemplo 2: Filtro por Status (mesmo padrão)

```typescript
// Similar structure for status filtering
statusMode: 'all' | 'specific'
status: multiOptions field with loadOptionsMethod
```

## ✅ Checklist de Implementação

- [ ] Criar campo `[recurso]Mode` com 3 opções
- [ ] Criar campo `[recurso]Id` com loadOptions (show apenas quando mode='list')
- [ ] Criar campo `[recurso]IdManual` com validação (show apenas quando mode='manual')
- [ ] Implementar lógica no execute para determinar qual valor usar
- [ ] Adicionar validação para entrada manual (apenas números se for ID)
- [ ] Testar os 3 cenários: all, list, manual
- [ ] Adicionar hints para AI Agents quando relevante

## 🎯 Benefícios do Padrão

1. **Performance**: "Todos" não envia parâmetro, tornando a requisição mais rápida
2. **UX Clara**: 3 opções distintas sem confusão
3. **Flexibilidade**: Usuário escolhe entre conveniência (lista) ou controle (manual)
4. **AI-Friendly**: Hints específicos para AI Agents entenderem os valores esperados
5. **Validação**: Entrada manual tem validação específica

## 🚀 Onde Aplicar

Este padrão deve ser aplicado em todas as operações que permitem filtrar por:
- Produto (`product_id`)
- Afiliado (`affiliate_id`)
- Comprador (`buyer_id`)
- Qualquer outro recurso que tenha ID numérico

## ⚠️ Observações Importantes

1. **Sempre use `noDataExpression: false`** para campos de seleção do modo
2. **LoadOptions deve retornar `{ name: string, value: string }`** onde value é o ID
3. **Validação de IDs manuais é crítica** para evitar erros de API
4. **"Todos" deve ser sempre o padrão** para melhor performance inicial

---

**Última atualização**: 04/06/2025
**Autor**: @thaleslaray & Claude
**Status**: Padrão aprovado e em uso