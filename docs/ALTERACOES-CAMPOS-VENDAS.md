# 📋 ALTERAÇÕES DETALHADAS DOS CAMPOS - OPERAÇÕES DE VENDAS

**Data**: 04/06/2025  
**Objetivo**: Mostrar EXATAMENTE quais campos serão alterados em cada operação

---

## 1️⃣ sales/getHistoricoVendas ✅ (JÁ IMPLEMENTADO - MODELO)

**Localização**: Collection `filters`

### Campos Atuais:
| Campo | Tipo | Status |
|-------|------|--------|
| productFilterMode | options (all/list/manual) | ✅ MANTER |
| productId | options c/ loadOptions | ✅ MANTER |
| productIdManual | string c/ validação | ✅ MANTER |
| dateRange | options | ❌ PODE REMOVER (não é param da API) |
| startDate | dateTime | ✅ MANTER |
| endDate | dateTime | ✅ MANTER |
| salesSource | string | ✅ MANTER |
| transaction | string | ✅ MANTER |
| buyerName | string | ✅ MANTER |
| buyerEmail | string | ✅ MANTER |
| transactionStatus | options | ✅ MANTER |
| paymentType | options | ✅ MANTER |
| offerCode | string | ✅ MANTER |
| commissionAs | options | ✅ MANTER |

**NENHUMA ALTERAÇÃO NECESSÁRIA** - Já está perfeito!

---

## 2️⃣ sales/getResumoVendas ❌

**Localização**: Collection `filters`

### Alterações:
| Campo Atual | Ação | Campo Novo |
|-------------|------|------------|
| productId (dropdown simples) | 🔄 MODIFICAR | productFilterMode (3 níveis) |
| - | ➕ ADICIONAR | productId (com displayOptions) |
| - | ➕ ADICIONAR | productIdManual (campo manual) |

### Campos que NÃO mudam:
- ✅ startDate
- ✅ endDate  
- ✅ salesSource
- ✅ affiliateName
- ✅ paymentType
- ✅ offerCode
- ✅ transaction
- ✅ transactionStatus

### Resultado Final:
```
filters:
  ├── productFilterMode (NOVO - 3 opções)
  ├── productId (MODIFICADO - agora com displayOptions)
  ├── productIdManual (NOVO - entrada manual)
  ├── startDate (mantém)
  ├── endDate (mantém)
  ├── salesSource (mantém)
  ├── affiliateName (mantém)
  ├── paymentType (mantém)
  ├── offerCode (mantém)
  ├── transaction (mantém)
  └── transactionStatus (mantém)
```

---

## 3️⃣ sales/getComissoesVendas ❌

**Localização**: Collection `filters`

### Alterações:
| Campo Atual | Ação | Campo Novo |
|-------------|------|------------|
| productId (dropdown simples) | 🔄 MODIFICAR | productFilterMode (3 níveis) |
| - | ➕ ADICIONAR | productId (com displayOptions) |
| - | ➕ ADICIONAR | productIdManual (campo manual) |

### Campos que NÃO mudam:
- ✅ startDate
- ✅ endDate
- ✅ transaction
- ✅ commissionAs
- ✅ transactionStatus

### Resultado Final:
```
filters:
  ├── productFilterMode (NOVO)
  ├── productId (MODIFICADO)
  ├── productIdManual (NOVO)
  ├── startDate (mantém)
  ├── endDate (mantém)
  ├── transaction (mantém)
  ├── commissionAs (mantém)
  └── transactionStatus (mantém)
```

---

## 4️⃣ sales/getDetalhamentoPrecos ❌

**Localização**: Collection `filters`

### Alterações:
| Campo Atual | Ação | Campo Novo |
|-------------|------|------------|
| productId (dropdown simples) | 🔄 MODIFICAR | productFilterMode (3 níveis) |
| - | ➕ ADICIONAR | productId (com displayOptions) |
| - | ➕ ADICIONAR | productIdManual (campo manual) |

### Campos que NÃO mudam:
- ✅ startDate
- ✅ endDate
- ✅ transaction
- ✅ transactionStatus
- ✅ paymentType

### Resultado Final:
```
filters:
  ├── productFilterMode (NOVO)
  ├── productId (MODIFICADO)
  ├── productIdManual (NOVO)
  ├── startDate (mantém)
  ├── endDate (mantém)
  ├── transaction (mantém)
  ├── transactionStatus (mantém)
  └── paymentType (mantém)
```

---

## 5️⃣ sales/getParticipantesVendas ❌

**Localização**: Collection `filters`

### Alterações:
| Campo Atual | Ação | Campo Novo |
|-------------|------|------------|
| productId (dropdown simples) | 🔄 MODIFICAR | productFilterMode (3 níveis) |
| - | ➕ ADICIONAR | productId (com displayOptions) |
| - | ➕ ADICIONAR | productIdManual (campo manual) |

### Campos que NÃO mudam:
- ✅ startDate
- ✅ endDate
- ✅ buyerEmail
- ✅ salesSource
- ✅ transaction
- ✅ buyerName
- ✅ affiliateName
- ✅ commissionAs
- ✅ transactionStatus

### Resultado Final:
```
filters:
  ├── productFilterMode (NOVO)
  ├── productId (MODIFICADO)
  ├── productIdManual (NOVO)
  ├── startDate (mantém)
  ├── endDate (mantém)
  ├── buyerEmail (mantém)
  ├── salesSource (mantém)
  ├── transaction (mantém)
  ├── buyerName (mantém)
  ├── affiliateName (mantém)
  ├── commissionAs (mantém)
  └── transactionStatus (mantém)
```

---

## 6️⃣ sales/solicitarReembolso ✅

**NÃO TEM COLLECTION FILTERS** - Operação de ação, não listagem

### Campos Atuais (diretos, não em collection):
- transaction (required) - ✅ MANTER
- refundReason (dropdown) - ✅ MANTER  
- confirmRefund (boolean) - ✅ MANTER

**NENHUMA ALTERAÇÃO** - Não é operação de listagem

---

## 📊 RESUMO GERAL DAS ALTERAÇÕES

### Operações que precisam de mudanças: 4
1. getResumoVendas
2. getComissoesVendas
3. getDetalhamentoPrecos
4. getParticipantesVendas

### Mudança padrão para todas as 4:
```
ANTES:
- productId (dropdown simples)

DEPOIS:
- productFilterMode (options: all/list/manual)
- productId (dropdown com displayOptions)
- productIdManual (string com validação)
```

### Campos que NUNCA mudam:
- Todos os campos de data (startDate, endDate)
- Todos os campos de texto simples (transaction, buyerEmail, etc.)
- Todos os dropdowns de status e tipos
- Campos específicos de cada operação

### Total de campos afetados:
- **1 campo modificado** por operação (productId)
- **2 campos adicionados** por operação (productFilterMode, productIdManual)
- **0 campos removidos** (exceto dateRange opcional em getHistoricoVendas)