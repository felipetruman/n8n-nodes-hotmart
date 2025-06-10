# Relatório Completo de Conformidade - API Hotmart

## 1. Arquivos de Documentação Analisados

### Documentação Geral
- start-Sobre Hotmart Developers.txt
- start-Autenticação.txt
- start-Autenticação de Usuários.txt
- start-Custom Response.txt
- start-Códigos de Resposta HTTP.txt
- start-Paginação.txt
- start-Rate Limit.txt
- start-Sandbox.txt

### Documentação por Módulo
- **Products**: product-Obter Produtos.txt
- **Sales**: 
  - sales-Introdução.txt
  - sales-Histórico de vendas.txt
  - sales-Comissões de vendas.txt
  - sales-Participantes de vendas.txt
  - sales-Detalhamento de preços de vendas.txt
  - sales-Reembolso de vendas.txt
  - sales-Sumário de vendas.txt
- **Subscription**:
  - subscription-Introdução.txt
  - subscription-Obter assinaturas.txt
  - subscription-Cancelar assinatura.txt
  - subscription-Cancelar lista de assinaturas.txt
  - subscription-Reativar e cobrar assinatura.txt
  - subscription-Reativar e cobrar lista de assinaturas.txt
  - subscription-Alterar dia de cobrança.txt
  - subscription-Sumário de Assinaturas.txt
  - subscription-Obter compras de assinantes.txt
  - subscription-Transações de Assinatura.txt
- **Coupon**:
  - coupon-Criar Cupom.txt
  - coupon-Obter Cupom.txt
  - coupon-Excluir Cupom.txt
- **Club**:
  - club-Introdução.txt
  - club-Obter alunos.txt
  - club-Obter módulos.txt
  - club-Obter Páginas.txt
  - club-Obter o progresso do aluno.txt
- **Tickets**:
  - tickets-Lista de ingressos e participantes.txt
  - tickets-Informações do Evento.txt
- **Webhooks**:
  - webhooks/1.0.0-Usando Webhooks.txt
  - webhooks/1.0.0-Códigos de Resposta HTTP.txt
  - webhooks/2.0.0-Eventos de pedido.txt
  - webhooks/2.0.0-Evento de cancelamento de assinatura.txt
  - webhooks/2.0.0-Evento de troca de plano.txt
  - webhooks/2.0.0-Evento de troca do dia de cobrança de assinatura.txt
  - webhooks/2.0.0-Evento de módulo completo.txt
  - webhooks/2.0.0-Evento de primeiro acesso.txt
  - webhooks/2.0.0-Evento de abandono de carrinho.txt

## 2. Configurações Gerais da API

### Autenticação OAuth 2.0
- **Endpoint**: `https://api-sec-vlc.hotmart.com/security/oauth/token`
- **Grant Type**: `client_credentials`
- **Headers Obrigatórios**:
  - `Authorization: Basic {basic_token}`
  - `Content-Type: application/json`
- **Parâmetros**:
  - `client_id`: ID do cliente
  - `client_secret`: Secret do cliente
- **Token de Resposta**:
  - `access_token`: Token de acesso
  - `expires_in`: Tempo de expiração em segundos
  - `token_type`: "bearer"
  - `scope`: "read write"

### Rate Limit
- **Limite**: 500 chamadas por minuto
- **Status Code**: 429 quando excedido
- **Headers de Resposta**:
  - `RateLimit-Limit`: Limite total
  - `RateLimit-Remaining`: Requisições restantes
  - `RateLimit-Reset`: Tempo para reset (segundos)
  - `X-RateLimit-Limit-Minute`: Limite por minuto
  - `X-RateLimit-Remaining-Minute`: Restantes no minuto

### Paginação
- **Tipo**: Cursor pagination
- **Parâmetros**:
  - `max_results`: Máximo de itens por página
  - `page_token`: Cursor para navegação
- **Resposta**:
  - `items`: Array de resultados
  - `page_info`:
    - `total_results`: Total de resultados
    - `next_page_token`: Token próxima página
    - `prev_page_token`: Token página anterior
    - `results_per_page`: Resultados por página

## 3. Endpoints Documentados

### 3.1 PRODUCTS

#### GET /products/api/v1/products
**Parâmetros Query**:
- `max_results` (integer): Máximo por página (padrão: 50)
- `page_token` (string): Cursor paginação
- `id` (long): ID do produto (7 dígitos)
- `status` (string): Status do produto
  - Valores: `DRAFT`, `ACTIVE`, `PAUSED`, `NOT_APPROVED`, `IN_REVIEW`, `DELETED`, `CHANGES_PENDING_ON_PRODUCT`
- `format` (string): Formato do produto
  - Valores: `EBOOK`, `SOFTWARE`, `MOBILE_APPS`, `VIDEOS`, `AUDIOS`, `TEMPLATES`, `IMAGES`, `ONLINE_COURSE`, `SERIAL_CODES`, `ETICKET`, `ONLINE_SERVICE`, `ONLINE_EVENT`, `BUNDLE`, `COMMUNITY`

**Resposta**:
```json
{
  "items": [{
    "id": long,
    "name": string,
    "ucode": string,
    "status": string,
    "created_at": long,
    "format": string,
    "is_subscription": boolean,
    "warranty_period": integer
  }],
  "page_info": {...}
}
```

### 3.2 SALES

#### GET /payments/api/v1/sales/history
**Parâmetros Query**:
- `max_results` (integer)
- `page_token` (string)
- `product_id` (long)
- `start_date` (long): Milissegundos desde 1970
- `end_date` (long): Milissegundos desde 1970
- `sales_source` (string): Código SRC
- `transaction` (string): Ex: HP17715690036014
- `buyer_name` (string)
- `buyer_email` (string)
- `transaction_status` (string): 
  - Valores: `APPROVED`, `BLOCKED`, `CANCELLED`, `CHARGEBACK`, `COMPLETE`, `EXPIRED`, `NO_FUNDS`, `OVERDUE`, `PARTIALLY_REFUNDED`, `PRE_ORDER`, `PRINTED_BILLET`, `PROCESSING_TRANSACTION`, `PROTESTED`, `REFUNDED`, `STARTED`, `UNDER_ANALISYS`, `WAITING_PAYMENT`
- `payment_type` (string):
  - Valores: `BILLET`, `CASH_PAYMENT`, `CREDIT_CARD`, `DIRECT_BANK_TRANSFER`, `DIRECT_DEBIT`, `FINANCED_BILLET`, `FINANCED_INSTALLMENT`, `GOOGLE_PAY`, `HOTCARD`, `HYBRID`, `MANUAL_TRANSFER`, `PAYPAL`, `PAYPAL_INTERNACIONAL`, `PICPAY`, `PIX`, `SAMSUNG_PAY`, `WALLET`
- `offer_code` (string)
- `commission_as` (string): `PRODUCER`, `COPRODUCER`, `AFFILIATE`

**Nota**: Sem filtros `transaction` ou `transaction_status`, retorna apenas `APPROVED` e `COMPLETE`.

#### GET /payments/api/v1/sales/commissions
**Parâmetros Query**:
- `max_results` (integer)
- `page_token` (string)
- `product_id` (long)
- `start_date` (long)
- `end_date` (long)
- `transaction` (string)
- `commission_as` (string): `PRODUCER`, `COPRODUCER`, `AFFILIATE`
- `transaction_status` (string): Mesmos valores de sales/history

#### GET /payments/api/v1/sales/users
**Parâmetros Query**:
- `transaction` (string)
- `transaction_status` (string)
- `max_results` (integer)
- `page_token` (string)
- `product_id` (long)
- `start_date` (long)
- `end_date` (long)
- `buyer_email` (string)
- `sales_source` (string)
- `buyer_name` (string)
- `affiliate_name` (string)
- `commission_as` (string)

#### GET /payments/api/v1/sales/price/details
**Parâmetros Query**: Similares aos anteriores, incluindo `payment_type`

#### PUT /payments/api/v1/sales/{transaction_code}/refund
**Critérios**:
- Venda deve ter status `APPROVED` ou `COMPLETE`
- Não pode ser trial
- Não pode ser BACS ou SEPA
- Prazo: 7-30 dias (extensível até 60 dias)

#### GET /payments/api/v1/sales/summary
**Parâmetros Query**: Similares aos anteriores
**Resposta**: Resumo de comissões por moeda

### 3.3 SUBSCRIPTION

#### GET /payments/api/v1/subscriptions
**Parâmetros Query**:
- `max_results` (integer)
- `page_token` (string)
- `product_id` (long)
- `plan` (array[string]): Nomes dos planos
- `plan_id` (long)
- `accession_date` (long): Padrão: hoje - 30 dias
- `end_accession_date` (long)
- `status` (string): `ACTIVE`, `INACTIVE`, `DELAYED`, `CANCELLED_BY_CUSTOMER`, `CANCELLED_BY_SELLER`, `CANCELLED_BY_ADMIN`, `STARTED`, `OVERDUE`
- `subscriber_code` (string)
- `subscriber_email` (string)
- `transaction` (string)
- `trial` (boolean)
- `cancelation_date` (long): Padrão: hoje - 30 dias
- `end_cancelation_date` (long): Padrão: hoje
- `date_next_charge` (date): Padrão: hoje
- `end_date_next_charge` (date): Padrão: hoje

#### POST /payments/api/v1/subscriptions/{subscriber_code}/cancel
**Body**:
```json
{
  "send_mail": boolean
}
```

#### POST /payments/api/v1/subscriptions/cancel
**Body**:
```json
{
  "subscriber_code": ["code1", "code2"],
  "send_mail": boolean
}
```
**Resposta**: `success_subscriptions` e `fail_subscriptions`

#### POST /payments/api/v1/subscriptions/{subscriber_code}/reactivate
**Body**:
```json
{
  "charge": boolean
}
```
**Nota**: Assinante deve aceitar via email (validade: 3 dias)

#### POST /payments/api/v1/subscriptions/reactivate
**Body**: Similar ao cancelamento em lote

#### PATCH /payments/api/v1/subscriptions/{subscriber_code}
**Body**:
```json
{
  "due_day": integer (1-31)
}
```
**Restrições**:
- Apenas status `ACTIVE` ou `DELAYED`
- Não funciona em trial
- Alteração aplica no mês subsequente

#### GET /payments/api/v1/subscriptions/summary
**Parâmetros Query**:
- `max_results` (integer)
- `page_token` (string)
- `product_id` (integer)
- `subscriber_code` (integer)
- `accession_date` (integer)
- `end_accession_date` (integer)
- `date_next_charge` (date)

**Nota**: Dados podem ter até 24h de defasagem

#### GET /payments/api/v1/subscriptions/{subscriber_code}/purchases
**Resposta**: Lista de pagamentos da assinatura

#### GET /payments/api/v1/subscriptions/transactions
**Parâmetros Query** (extensivos):
- Todos os anteriores mais:
- `billing_type`: `SUBSCRIPTION`, `SMART_INSTALLMENT`, `SMART_RECOVERY`
- `subscription_status`: Estados específicos por tipo
- `recurrency_status`: `PAID`, `NOT_PAID`, `CLAIMED`, `REFUNDED`, `CHARGEBACK`
- `purchase_status` (string)
- `transaction_date` (long)
- `end_transaction_date` (long)
- `offer_code` (string)
- `purchase_payment_type` (string)

### 3.4 COUPON

#### POST /products/api/v1/product/{product_id}/coupon
**Body**:
```json
{
  "code": string (max 25 chars),
  "discount": double (0 < x < 0.99),
  "start_date": long,
  "end_date": long,
  "affiliate": long,
  "offer_ids": [long]
}
```

#### GET /products/api/v1/coupon/product/{product_id}
**Query**:
- `code` (string)
- `page_token` (string)

#### DELETE /products/api/v1/coupon/{coupon_id}

### 3.5 CLUB (Área de Membros)

#### GET /club/api/v1/users
**Query**:
- `subdomain` (string, obrigatório)
- `email` (string): Filtro parcial ou completo

**Papéis (`role`)**:
- `STUDENT`, `FREE_STUDENT`, `OWNER`, `ADMIN`, `CONTENT_EDITOR`, `MODERATOR`

**Status**:
- `ACTIVE`, `BLOCKED`, `BLOCKED_BY_OWNER`, `OVERDUE`

**Tipos (`type`)**:
- `BUYER`, `IMPORTED`, `FREE`, `OWNER`, `GUEST`

**Plus Access**:
- `WITHOUT_PLUS_ACCESS`, `HOLDER`, `HOLDER_WITH_DEPENDENTS`, `HOLDER_WITHOUT_DEPENDENTS`, `DEPENDENT`

#### GET /club/api/v1/modules
**Query**:
- `subdomain` (string, obrigatório)
- `is_extra` (boolean): Padrão false

#### GET /club/api/v1/modules/{module_id}/pages
**Query**:
- `subdomain` (string, obrigatório)

**Tipos de Página**:
- `CONTENT`, `ADVERTISEMENT`, `QUIZ`, `WEBINAR`

**Tipo de Liberação**:
- `BY_DATE`, `BY_DAYS`

#### GET /club/api/v1/users/{user_id}/lessons
**Query**:
- `subdomain` (string, obrigatório)

### 3.6 TICKETS (Ingressos)

#### GET /events/api/v1/{event_id}/participants
**Query**:
- `max_results` (integer)
- `page_token` (string)
- `buyer_email` (string)
- `participant_email` (string)
- `last_update` (long)
- `id_lot` (long)
- `ticket_status` (string): `SOLD`, `INVITE`, `INVITE_CANCELED`, `REFUNDED`, `CHARGEBACK`, `EXCLUDED`, `AVAILABLE`, `RESERVED`
- `ticket_type` (object): `PAID`, `FREE`, `ALL`
- `checkin_status` (object): `PENDING`, `PARTIAL`, `CONCLUDED`, `ALL`
- `id_eticket` (long)
- `ticket_qr_code` (string)

#### GET /events/api/v1/{event_id}/info
**Resposta**: Informações do evento e lotes

### 3.7 NEGOTIATE

**Nota**: Não foi encontrada documentação específica sobre endpoints de negociação na pasta fornecida.

## 4. Webhooks - Versão 2.0.0

### Configuração Geral
- **Token de Segurança**: `X-HOTMART-HOTTOK` no header HTTP
- **Versão**: 2.0.0
- **Formato**: JSON

### Eventos Disponíveis

#### Eventos de Compra
- `PURCHASE_CANCELED`
- `PURCHASE_COMPLETE`
- `PURCHASE_BILLET_PRINTED`
- `PURCHASE_APPROVED`
- `PURCHASE_PROTEST`
- `PURCHASE_REFUNDED`
- `PURCHASE_CHARGEBACK`
- `PURCHASE_EXPIRED`
- `PURCHASE_DELAYED`
- `PURCHASE_OUT_OF_SHOPPING_CART` (abandono de carrinho)

#### Eventos de Assinatura
- `SUBSCRIPTION_CANCELLATION`
- `SWITCH_PLAN`
- `UPDATE_SUBSCRIPTION_CHARGE_DATE`

#### Eventos de Club
- `CLUB_FIRST_ACCESS`
- `CLUB_MODULE_COMPLETED`

### Estrutura Geral do Webhook
```json
{
  "id": "uuid",
  "creation_date": long,
  "event": "EVENT_NAME",
  "version": "2.0.0",
  "data": {
    // Dados específicos do evento
  }
}
```

## 5. Regras de Negócio Importantes

### Autenticação
1. Token expira conforme `expires_in`
2. Ao expirar (401), gerar novo token com mesmas credenciais
3. Manter credenciais seguras

### Rate Limit
1. 500 requisições por minuto
2. Monitorar headers de resposta
3. Implementar retry com backoff ao receber 429

### Paginação
1. Usar `page_token` exatamente como retornado
2. Não modificar tokens
3. `total_results` pode ser aproximado

### Sales
1. Sem filtros específicos, retorna apenas `APPROVED` e `COMPLETE`
2. Para todos os status, usar filtros `transaction` ou `transaction_status`

### Subscriptions
1. Cancelamento notifica por email (configurável)
2. Reativação requer aceite do assinante (3 dias)
3. Alteração de dia de cobrança aplica no mês seguinte
4. Sumário tem defasagem de até 24h

### Reembolso
1. Prazo: 7-30 dias (extensível até 60)
2. Status deve ser `APPROVED` ou `COMPLETE`
3. Não aplicável a trial, BACS ou SEPA

### Club
1. `subdomain` sempre obrigatório
2. Módulos extras requerem parâmetro específico
3. Progresso mostra páginas concluídas e pendentes

### Webhooks
1. Sempre validar `X-HOTMART-HOTTOK`
2. Datas em milissegundos Unix timestamp
3. Responder rapidamente (timeout padrão)

## 6. Peculiaridades e Avisos

1. **Datas**: Sempre em milissegundos desde 1970-01-01 00:00:00 UTC
2. **IDs de Produto**: Sempre 7 dígitos
3. **Moedas**: ISO 4217 (BRL, USD, etc.)
4. **Status de Transação**: Lista extensa, consultar documentação de suporte
5. **Sandbox**: Ambiente isolado com dados fictícios
6. **Defasagem de Dados**: Alguns endpoints (ex: sumário) têm até 24h de atraso
7. **Limites de Caracteres**: Código de cupom máximo 25 caracteres
8. **Validações de Cupom**: Desconto entre 0 e 0.99 (0% a 99%)

## 7. Endpoints Não Documentados

Baseado na análise, os seguintes endpoints mencionados no código mas não encontrados na documentação:
- Negotiate/Generate Negotiation
- Qualquer endpoint específico de negociação de pagamentos

## 8. Recomendações de Implementação

1. **Cache de Token**: Implementar cache do access_token respeitando `expires_in`
2. **Retry Logic**: Implementar retry com exponential backoff para 429 e 5xx
3. **Validação de Webhook**: Sempre validar token antes de processar
4. **Paginação Completa**: Implementar loop para buscar todas as páginas
5. **Tratamento de Erros**: Mapear todos os status codes documentados
6. **Timezone**: Converter timestamps Unix para timezone local quando necessário
7. **Logs**: Registrar headers de rate limit para monitoramento

---

**Data da Análise**: 08/06/2025
**Versão da API**: Conforme documentação fornecida
**Observação**: Este relatório baseia-se exclusivamente nos arquivos de documentação fornecidos na pasta `.local/docs/docs-ht`.