# 🧪 PLANO DE TESTES SANDBOX COMPLETO - API HOTMART

Baseado na análise completa da documentação oficial da Hotmart.

## 📊 Resumo da Cobertura

- **Total de Endpoints Documentados**: 26
- **Endpoints GET (Somente Leitura)**: 17
- **Endpoints POST/PUT/DELETE**: 9
- **Módulos**: 7 (Products, Sales, Subscription, Coupon, Club, Tickets, Webhooks)

## 🎯 ESTRATÉGIA DE TESTES

### Fase 1: Testes de Leitura (GET) - SEGUROS
Testar todos os endpoints GET com variações de parâmetros.

### Fase 2: Testes de Escrita (POST/PUT/DELETE) - COM CUIDADO
Apenas com dados de teste/sandbox.

### Fase 3: Validações e Edge Cases
Testar limites, formatos inválidos e comportamentos extremos.

---

## 📋 PLANO DETALHADO POR MÓDULO

### 1. **PRODUCTS** (1 endpoint)

#### GET /products
**Parâmetros**:
- `name` (string, opcional) - filtro por nome
- `ucode` (string, opcional) - código único
- `max_results` (int, opcional, default: 50, max: 500)
- `page_token` (string, opcional) - paginação

**Testes**:
```javascript
// Básicos
{ } // sem parâmetros
{ max_results: 10 }
{ max_results: 500 } // limite máximo
{ max_results: 501 } // acima do limite - deve dar erro
{ max_results: 0 } // zero
{ max_results: -1 } // negativo

// Filtros
{ name: "curso" }
{ name: "CURSO" } // case sensitive?
{ name: "" } // vazio
{ name: "a".repeat(256) } // muito longo

// Paginação
{ page_token: "token_valido" }
{ page_token: "token_invalido" }
```

---

### 2. **SALES** (6 endpoints)

#### GET /sales/history
**Parâmetros**:
- `transaction_status` (array, opcional)
- `product_id` (int 7 dígitos, opcional)
- `buyer_email` (string, opcional)
- `max_results` (int, max: 500)
- `page_token` (string)

**Testes**:
```javascript
// Status válidos
{ transaction_status: ["APPROVED"] }
{ transaction_status: ["COMPLETE"] }
{ transaction_status: ["APPROVED", "COMPLETE"] }
{ transaction_status: ["REFUNDED"] } // outros status
{ transaction_status: ["INVALID_STATUS"] } // inválido

// Filtros
{ product_id: 1234567 } // 7 dígitos
{ product_id: 123 } // menos de 7 dígitos
{ product_id: 12345678 } // mais de 7 dígitos
{ buyer_email: "test@example.com" }
{ buyer_email: "invalid-email" } // sem @
```

#### GET /sales/summary
**Parâmetros**:
- `product_id` (int 7 dígitos)
- `affiliate_email` (string)
- `buyer_email` (string)
- `buyer_name` (string)
- `buyer_phone` (string)
- `start_date` (long milliseconds)
- `end_date` (long milliseconds)
- `transaction_status` (array)

**Regra**: Sem filtros, retorna apenas APPROVED e COMPLETE

**Testes**:
```javascript
// Datas - CRÍTICO: devem ser millisegundos!
{ 
  start_date: new Date("2024-01-01").getTime(),
  end_date: new Date("2024-01-31").getTime()
}
{ 
  start_date: "2024-01-01", // string - deve dar erro
  end_date: "2024-01-31"
}
{ 
  start_date: new Date("2024-01-31").getTime(),
  end_date: new Date("2024-01-01").getTime() // invertidas
}

// Filtros múltiplos
{
  product_id: 1234567,
  transaction_status: ["APPROVED"],
  start_date: new Date("2024-01-01").getTime()
}
```

#### GET /sales/commissions
**Parâmetros**:
- `commission_as` (string: PRODUCER ou AFFILIATE)
- `product_id` (int 7 dígitos)
- `transaction_status` (array)
- `start_date` (long)
- `end_date` (long)
- `max_results` (int)
- `page_token` (string)

**Testes**:
```javascript
{ commission_as: "PRODUCER" }
{ commission_as: "AFFILIATE" }
{ commission_as: "BOTH" } // inválido
{ commission_as: "" } // vazio
```

#### GET /sales/participants
**Parâmetros**:
- `product_id` (int 7 dígitos)
- `email` (string)
- `cpf` (string)
- `phone` (string)
- `type` (string)

**Testes**:
```javascript
{ email: "test@example.com" }
{ cpf: "12345678901" } // CPF válido
{ cpf: "123.456.789-01" } // CPF formatado
{ cpf: "00000000000" } // CPF inválido
{ phone: "+5511999999999" }
{ phone: "11999999999" } // sem código país
```

#### GET /sales/price-details
**Parâmetros**:
- `transaction` (string, obrigatório)
- `product_offer_code` (string, opcional)

**Testes**:
```javascript
{ transaction: "HP123456789" }
{ transaction: "" } // vazio - deve dar erro
{ transaction: "INVALID" } // formato inválido
{ 
  transaction: "HP123456789",
  product_offer_code: "OFFER123"
}
```

---

### 3. **SUBSCRIPTION** (9 endpoints)

#### GET /subscriptions
**Parâmetros**:
- `product_id` (int 7 dígitos)
- `plan` (string)
- `accession_date` (long)
- `end_accession_date` (long)
- `date_created` (long)
- `date_modified` (long)
- `transaction` (string)
- `subscriber_email` (string)
- `subscriber_code` (string)
- `subscription_id` (string)
- `status` (array de strings)
- `max_results` (int)
- `page_token` (string)

**Status válidos** (descobertos no teste anterior):
- ACTIVE, INACTIVE, DELAYED, CANCELLED_BY_CUSTOMER, CANCELLED_BY_SELLER, CANCELLED_BY_ADMIN, OVERDUE

**Testes**:
```javascript
// Status
{ status: ["ACTIVE"] }
{ status: ["INACTIVE"] }
{ status: ["ACTIVE", "INACTIVE"] } // múltiplos
{ status: ["EXPIRED"] } // inválido (descobrimos que não existe)

// Datas em millisegundos
{
  date_created: new Date("2024-01-01").getTime(),
  date_modified: new Date("2024-12-31").getTime()
}

// Filtros específicos
{ subscriber_code: "ABC123" }
{ subscription_id: "SUB123" }
{ transaction: "HP123456789" }
```

#### GET /subscriptions/purchases/{subscription_id}
**Testes**:
```javascript
// IDs válidos e inválidos
"SUB123456" // ID válido
"" // vazio
"INVALID-ID" // formato inválido
```

#### GET /subscriptions/summary
**Nota**: Defasagem de até 24h nos dados

**Parâmetros**:
- `product_id` (int 7 dígitos)
- `plan` (string)
- `accession_date_begin` (long)
- `accession_date_end` (long)
- `page` (int)
- `rows` (int)

**Testes**:
```javascript
{ page: 1, rows: 10 }
{ page: 0, rows: 10 } // página zero
{ page: 1, rows: 0 } // zero registros
{ page: 1, rows: 1000 } // muitos registros
```

---

### 4. **COUPON** (3 endpoints)

#### GET /coupons/{coupon_code}
**Testes**:
```javascript
"VALIDCOUPON" // cupom existente
"INVALID123" // cupom inexistente
"" // vazio
"TEST-COUPON-123" // com hífens
"TEST_COUPON_123" // com underscores
```

#### POST /coupons (CUIDADO - Cria cupom real!)
**Parâmetros**:
- `coupon_code` (string, obrigatório)
- `product_id` (int 7 dígitos, obrigatório)
- `percentage_discount` (decimal 0-0.99)
- `value_discount` (decimal)
- `max_use` (int)
- `max_installments` (int)
- `expiration_date` (long)
- `activation_date` (long)

**Regra**: Não pode ter percentage_discount E value_discount

**Testes** (apenas em sandbox):
```javascript
// Desconto percentual
{
  coupon_code: "TEST_" + Date.now(),
  product_id: 1234567,
  percentage_discount: 0.10 // 10%
}

// Limites de desconto
{ percentage_discount: 0 } // 0%
{ percentage_discount: 0.99 } // 99%
{ percentage_discount: 1.0 } // 100% - deve dar erro
{ percentage_discount: -0.1 } // negativo

// Conflito de descontos
{
  percentage_discount: 0.1,
  value_discount: 10.0 // ERRO: ambos definidos
}

// Datas
{
  activation_date: new Date().getTime(),
  expiration_date: new Date().getTime() + 86400000 // +1 dia
}
```

---

### 5. **CLUB** (4 endpoints)

#### GET /club/api/v1/users
**Parâmetros obrigatórios**:
- `subdomain` (string) - SEMPRE obrigatório!

**Parâmetros opcionais**:
- `email` (string)
- `name` (string)
- `phone` (string)
- `document` (string)
- `status` (string)
- `date_created_begin` (long)
- `date_created_end` (long)
- `page` (int)
- `items` (int)

**Testes**:
```javascript
{ subdomain: "test" } // mínimo obrigatório
{ } // sem subdomain - ERRO esperado
{ subdomain: "" } // vazio - ERRO esperado

// Com filtros
{
  subdomain: "test",
  email: "aluno@example.com"
}

// Paginação
{
  subdomain: "test",
  page: 1,
  items: 10
}
```

#### GET /club/api/v1/modules
**Sempre requer subdomain!**

**Testes**:
```javascript
{ subdomain: "test" }
{ 
  subdomain: "test",
  student_id: "STU123" 
}
```

---

### 6. **TICKETS** (2 endpoints)

#### GET /tickets/participants/events/{event_id}
**Parâmetros**:
- `page` (int)
- `items` (int)
- `name` (string)
- `email` (string)
- `phone` (string)
- `document` (string)
- `date_created_begin/end` (long)
- `date_updated_begin/end` (long)

**Testes**:
```javascript
// Event ID válido
"EVT123456"

// Filtros
{ 
  email: "participante@example.com",
  page: 1,
  items: 20
}

// Datas
{
  date_created_begin: new Date("2024-01-01").getTime(),
  date_created_end: new Date("2024-12-31").getTime()
}
```

---

## ⚡ EDGE CASES E VALIDAÇÕES ESPECIAIS

### 1. **Limites de Paginação**
```javascript
// Testar limites máximos documentados
{ max_results: 500 } // máximo permitido
{ max_results: 501 } // acima do máximo
{ max_results: 0 }
{ max_results: -1 }
```

### 2. **Formatos de Data**
```javascript
// Sempre millisegundos Unix timestamp
new Date().getTime() // correto
"2024-01-01" // ERRO - string
1704067200000 // correto - número
```

### 3. **IDs de Produto**
```javascript
1234567 // correto - 7 dígitos
123456 // ERRO - 6 dígitos
12345678 // ERRO - 8 dígitos
"1234567" // string?
```

### 4. **Emails**
```javascript
"test@example.com" // válido
"invalid-email" // inválido
"@example.com" // inválido
"test@" // inválido
"" // vazio
```

### 5. **Rate Limiting**
- Limite: 500 requisições/minuto
- Testar comportamento ao atingir limite

---

## 🚀 SCRIPT DE EXECUÇÃO

```javascript
// Executar testes em ordem de segurança:
1. Testes GET sem efeitos colaterais
2. Validações de parâmetros
3. Edge cases
4. Testes de criação (POST) apenas em sandbox
5. Nunca executar DELETE em produção
```

## 📊 MÉTRICAS ESPERADAS

- **Cobertura de Endpoints**: 100% dos documentados
- **Cobertura de Parâmetros**: Todos obrigatórios + principais opcionais
- **Validações**: Todos os formatos e limites
- **Edge Cases**: Principais cenários de erro

## 🔒 SEGURANÇA

- **NUNCA** executar POST/PUT/DELETE em produção
- **SEMPRE** usar IDs de teste para modificações
- **VERIFICAR** ambiente antes de executar
- **DOCUMENTAR** todos os recursos criados para limpeza posterior