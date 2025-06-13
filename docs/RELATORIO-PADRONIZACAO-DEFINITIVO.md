# 📊 RELATÓRIO DEFINITIVO DE PADRONIZAÇÃO - n8n-nodes-hotmart

**Data**: 04/06/2025  
**Versão Atual**: 0.7.0  
**Objetivo**: Padronizar todos os recursos e ações para o padrão de 3 níveis e garantir consistência

## 🎯 Resumo Executivo

### Situação Atual
- **2 operações** com padrão 3 níveis completo ✅
- **45+ operações** sem padronização ❌
- **Inconsistências** em nomenclatura e estrutura
- **LoadOptions** subutilizados

### Proposta
Implementar padrão de 3 níveis (Todos/Selecionar da Lista/Inserir Manualmente) em todas as operações que fazem sentido, garantindo:
- Consistência de UX
- Facilidade para AI Agents
- Manutenibilidade
- Melhor experiência do usuário

## 📋 Análise por Recurso

### 1. **Club (Área de Membros)** 🎓

#### Operações e Padronização Necessária:

| Operação | Campo | Status Atual | Ação Necessária |
|----------|--------|--------------|-----------------|
| getAll | subdomain | ⚠️ Parcial (2 níveis) | Adicionar opção "Todos os Subdomínios" |
| getModules | subdomain | ❌ Campo texto simples | Implementar 3 níveis |
| getPages | product_id | ❌ Campo texto simples | Implementar 3 níveis |
| getPages | module_id | ❌ Campo texto simples | Implementar loadOptions dinâmico |
| getProgress | product_id | ❌ Campo texto simples | Implementar 3 níveis |

**⚠️ Nota**: Documentação indica que NÃO suporta "all" - considerar remover opção "Todos"

### 2. **Coupon (Cupons)** 🎟️

| Operação | Campo | Status Atual | Ação Necessária |
|----------|--------|--------------|-----------------|
| create | product_id | ❌ Campo texto simples | Implementar 3 níveis |
| delete | product_id | ❌ Campo texto simples | Implementar 3 níveis |
| delete | coupon_id | ❌ Campo texto simples | Implementar loadOptions: getCouponsByProduct |
| get | product_id | ❌ Campo texto simples | Implementar 3 níveis |

### 3. **Product (Produtos)** 📦

| Operação | Campo | Status Atual | Ação Necessária |
|----------|--------|--------------|-----------------|
| getAll | productSelectionMode | ⚠️ 2 níveis apenas | Adicionar "Todos os Produtos" como primeira opção |

**✅ Nota**: API suporta buscar todos os produtos com returnAll

### 4. **Sales (Vendas)** 💰

| Operação | Campo | Status Atual | Ação Necessária |
|----------|--------|--------------|-----------------|
| getHistoricoVendas | productFilterMode | ✅ 3 níveis completo | Manter |
| getComissoesVendas | product_id | ❌ Campo dropdown simples | Implementar 3 níveis |
| getComissoesVendas | affiliate_id | ❌ Campo texto | Considerar loadOptions |
| getDetalhamentoPrecos | product_id | ❌ Campo dropdown simples | Implementar 3 níveis |
| getParticipantesVendas | product_id | ❌ Campo dropdown simples | Implementar 3 níveis |
| getResumoVendas | product_id | ❌ Campo dropdown simples | Implementar 3 níveis |
| getResumoVendas | affiliate_id | ❌ Campo texto | Considerar loadOptions |
| solicitarReembolso | transaction | ❌ Campo texto | Manter simples (ID único) |

### 5. **Subscription (Assinaturas)** 📅

| Operação | Campo | Status Atual | Ação Necessária |
|----------|--------|--------------|-----------------|
| getAll | productMode | ✅ 3 níveis completo | Manter |
| getAll | statusMode | ⚠️ 2 níveis | Considerar adicionar "Todos" |
| getTransactions | Múltiplos filtros | ✅ 3 níveis (4 filtros) | Manter |
| cancel | subscriber_code | ❌ Campo texto | Manter simples (ID único) |
| cancelList | product_id | ❌ Campo dropdown | Implementar 3 níveis |
| changeBillingDate | subscriber_code | ❌ Campo texto | Manter simples (ID único) |
| getPurchases | subscriber_code | ❌ Campo texto | Manter simples (ID único) |
| getSummary | product_id | ❌ Campo dropdown | Implementar 3 níveis |
| getSummary | status | ❌ Campo dropdown | Implementar 3 níveis |
| reactivate | subscriber_code | ❌ Campo texto | Manter simples (ID único) |
| reactivateList | product_id | ❌ Campo dropdown | Implementar 3 níveis |

### 6. **Tickets (Ingressos)** 🎫

| Operação | Campo | Status Atual | Ação Necessária |
|----------|--------|--------------|-----------------|
| getAll | event_id | ❌ Campo dropdown | Implementar 3 níveis com getEventProducts |
| getInfo | product_id | ❌ Campo texto | Implementar 3 níveis |

### 7. **Negotiate (Negociação)** 💳

| Operação | Campo | Status Atual | Ação Necessária |
|----------|--------|--------------|-----------------|
| generateNegotiation | product_id | ❌ Campo texto | Implementar 3 níveis |

## 🔧 Padrões de Implementação

### 1. Nomenclatura Consistente

```typescript
// ✅ PADRÃO CORRETO
{
  displayName: 'Filtrar por Produto',
  name: 'productMode',  // Sempre terminar com "Mode"
  options: [
    { name: 'Todos os Produtos', value: 'all' },
    { name: 'Selecionar da Lista', value: 'list' },
    { name: 'Inserir Manualmente', value: 'manual' }
  ]
}

// Campos dependentes:
// - productMode: 'list' → product_id (dropdown)
// - productMode: 'manual' → productIdManual (texto)
```

### 2. Validação de IDs Manuais

```typescript
{
  displayName: 'ID do Produto',
  name: 'productIdManual',
  type: 'string',
  typeOptions: {
    validationRegex: '^[A-Z0-9_]+$',
    validationMessage: 'Use apenas letras maiúsculas, números e underscore'
  },
  hint: 'Exemplo: PROD_123456 ou 123456'
}
```

### 3. LoadOptions Disponíveis

- `getProducts` - Todos os produtos
- `getEventProducts` - Apenas produtos ETICKET
- `getCouponsByProduct` - Cupons por produto
- `getClubSubdomains` - Subdomínios (estático atualmente)
- `getSubscriptionStatuses` - Status de assinatura
- `getBillingTypes` - Tipos de cobrança
- `getRecurrencyStatuses` - Status de recorrência
- `getPaymentTypes` - Tipos de pagamento

## 📊 Priorização de Implementação

### 🔴 Prioridade ALTA (Mais Usados)
1. **subscription/getSummary** - product_id (impacto alto)
2. **subscription/cancelList** - product_id
3. **subscription/reactivateList** - product_id
4. **sales/getResumoVendas** - product_id
5. **sales/getComissoesVendas** - product_id
6. **product/getAll** - Adicionar "Todos os Produtos"

### 🟡 Prioridade MÉDIA
7. **club/getAll** - Completar subdomain com 3 níveis
8. **club/getModules** - subdomain
9. **club/getPages** - product_id e module_id
10. **tickets/getAll** - event_id
11. **coupon/create** - product_id

### 🟢 Prioridade BAIXA
12. **coupon/delete** - product_id e coupon_id
13. **coupon/get** - product_id
14. **negotiate/generateNegotiation** - product_id
15. **club/getProgress** - product_id

## ⚠️ Considerações Importantes

### 1. Limitações da API
- **Club**: Não suporta buscar "todos" - considerar remover esta opção
- **purchase_status**: Sem documentação de valores aceitos - manter como campo manual

### 2. Campos que NÃO devem ter 3 níveis
- `subscriber_code` - ID único específico
- `transaction` - Código de transação único
- `coupon_code` - Código único
- Campos de data - Manter date pickers
- Campos booleanos - Manter toggles

### 3. Novos LoadOptions a Criar
- `getModulesByProduct` - Módulos de um produto
- `getAffiliates` - Lista de afiliados (se API suportar)
- `getBuyers` - Lista de compradores (se API suportar)

## 📈 Impacto Esperado

### Benefícios
- ✅ **UX Consistente**: Mesma experiência em todas as operações
- ✅ **AI-Friendly**: Padrões claros para AI Agents
- ✅ **Flexibilidade**: Usuários escolhem nível de especificidade
- ✅ **Manutenibilidade**: Código padronizado e reutilizável
- ✅ **Performance**: Opção "Todos" evita múltiplas execuções

### Métricas de Sucesso
- 100% das operações com campos de seleção padronizados
- Redução de 80% em erros de "ID inválido"
- Aumento de 50% na velocidade de configuração de workflows
- 0 inconsistências de nomenclatura

## 🚀 Próximos Passos

1. **Implementar Prioridade ALTA** (1-2 dias)
2. **Criar testes para novos padrões** (1 dia)
3. **Implementar Prioridade MÉDIA** (2-3 dias)
4. **Documentar padrões para futuros desenvolvedores** (1 dia)
5. **Implementar Prioridade BAIXA** (1-2 dias)

**Tempo Total Estimado**: 5-7 dias de desenvolvimento

## 📝 Checklist de Implementação

Para cada operação a ser padronizada:
- [ ] Adicionar campo `[field]Mode` com 3 opções
- [ ] Implementar campo dropdown com loadOptions
- [ ] Implementar campo manual com validação regex
- [ ] Adicionar hints e descriptions em português
- [ ] Atualizar lógica de processamento
- [ ] Criar/atualizar testes
- [ ] Testar manualmente no n8n
- [ ] Documentar mudanças

---

**Preparado por**: Claude  
**Status**: Aguardando aprovação para início da implementação