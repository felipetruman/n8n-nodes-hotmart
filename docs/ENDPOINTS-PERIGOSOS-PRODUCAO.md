# 🚨 ENDPOINTS PERIGOSOS - NÃO TESTAR EM PRODUÇÃO!

## ❌ NUNCA TESTAR EM PRODUÇÃO

### 1. **sales.solicitarReembolso** (POST)
```javascript
// ⚠️ PERIGO: Reembolsa vendas REAIS!
POST /payments/api/v1/sales/refund
{
  "transaction_code": "TRX_REAL_123",
  "reason": "Teste"
}
```
**Por que é perigoso**: 
- Reembolsa dinheiro REAL aos clientes
- Ação IRREVERSÍVEL
- Pode gerar problemas financeiros e contábeis

### 2. **subscription.cancel** (POST)
```javascript
// ⚠️ PERIGO: Cancela assinaturas REAIS!
POST /subscriptions/api/v1/subscriptions/{subscription_code}/cancel
```
**Por que é perigoso**:
- Cancela assinaturas de clientes reais
- Cliente perde acesso ao produto
- Pode gerar reclamações e problemas

### 3. **subscription.cancelList** (POST)
```javascript
// ⚠️ PERIGO: Cancela MÚLTIPLAS assinaturas!
POST /subscriptions/api/v1/subscriptions/cancel
{
  "subscriptions_code": ["sub_1", "sub_2", "sub_3"]
}
```
**Por que é perigoso**:
- Cancela várias assinaturas de uma vez
- Impacto em massa
- Muito mais perigoso que cancelamento individual

### 4. **coupon.delete** (DELETE)
```javascript
// ⚠️ PERIGO: Deleta cupons ativos!
DELETE /products/api/v1/coupon
{
  "product_id": "123",
  "coupon_code": "BLACKFRIDAY"
}
```
**Por que é perigoso**:
- Remove cupons que podem estar em campanhas ativas
- Clientes não conseguem mais usar o cupom
- Pode quebrar campanhas de marketing

### 5. **subscription.changeBillingDate** (PUT)
```javascript
// ⚠️ CUIDADO: Altera data de cobrança!
PUT /subscriptions/api/v1/subscriptions/{subscription_code}
{
  "day": 15
}
```
**Por que é perigoso**:
- Muda quando o cliente é cobrado
- Pode causar cobranças duplas ou falhas
- Afeta fluxo de caixa do cliente

### 6. **negotiate.generateNegotiation** (POST)
```javascript
// ⚠️ CUIDADO: Cria links de pagamento reais!
POST /negotiate/api/v1/negotiations
{
  "installments": 3,
  "total_value": 99700,
  "buyer_email": "cliente@real.com"
}
```
**Por que é perigoso**:
- Cria links de pagamento reais
- Pode confundir clientes se receberem o link
- Gera transações se alguém pagar

## ⚠️ TESTAR COM MUITO CUIDADO

### 1. **subscription.reactivate** e **reactivateList**
```javascript
// ⚠️ Reativa e COBRA o cliente!
POST /subscriptions/api/v1/subscriptions/{code}/reactivate
{
  "charge": true  // Se true, cobra imediatamente!
}
```
**Cuidado**: 
- Se `charge: true`, cobra o cliente na hora
- Use apenas com IDs que você tem certeza que não existem

### 2. **coupon.create**
```javascript
// ⚠️ Cria cupons reais no sistema
POST /products/api/v1/coupon
{
  "product_id": "123",
  "coupon_code": "TESTE_12345",
  "discount": 0.99  // 99% de desconto!
}
```
**Cuidado**:
- Cria cupons que funcionam de verdade
- Se alguém descobrir, pode comprar com 99% de desconto
- Use códigos únicos como "TEST_" + timestamp

## ✅ SEGUROS PARA TESTAR (Apenas Leitura)

### Totalmente seguros:
- Todos os GET (consultas)
- product.getAll
- subscription.getAll, getSummary, getTransactions
- sales.getHistoricoVendas, getComissoesVendas, etc.
- club.getAll, getModules, getPages, getProgress
- tickets.getAll, getInfo
- coupon.get (listar cupons)

## 🛡️ ESTRATÉGIA DE TESTES SEGUROS

### 1. **Use IDs fake/inexistentes**
```javascript
// ✅ SEGURO - IDs que não existem
const FAKE_IDS = {
  subscription: 'sub_FAKE_' + Date.now(),
  transaction: 'TRX_FAKE_' + Date.now(),
  coupon: 'TEST_COUPON_' + Date.now()
};
```

### 2. **Teste apenas operações de LEITURA**
```javascript
// ✅ SEGURO - Apenas consultas
const SAFE_OPERATIONS = [
  'GET /products',
  'GET /subscriptions',
  'GET /sales/history',
  'GET /club/users'
];
```

### 3. **Se precisar testar escrita, use Sandbox**
```javascript
// ✅ Melhor prática
if (isProduction) {
  // Apenas operações de leitura
  testOnlyReadOperations();
} else {
  // Sandbox: pode testar tudo
  testAllOperations();
}
```

## 📋 Checklist de Segurança

Antes de testar qualquer endpoint em produção:

- [ ] É uma operação de LEITURA (GET)? → ✅ Seguro
- [ ] É uma operação de ESCRITA (POST/PUT/DELETE)? → ⚠️ Perigoso
- [ ] Afeta dados financeiros? → ❌ NÃO TESTE
- [ ] Cancela ou modifica assinaturas? → ❌ NÃO TESTE
- [ ] Cria ou deleta cupons? → ⚠️ Muito cuidado
- [ ] Usa IDs reais de clientes? → ❌ NÃO TESTE

## 🎯 Resumo

### NUNCA em produção:
1. Reembolsos
2. Cancelamentos de assinatura
3. Deleção de cupons
4. Alteração de datas de cobrança

### OK para testar:
1. Todas as consultas (GET)
2. Operações com IDs fake
3. Listagens e relatórios

### Regra de ouro:
**"Se pode afetar um cliente real ou dinheiro real, NÃO TESTE EM PRODUÇÃO!"**