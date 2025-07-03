# 📡 Webhooks Hotmart - Guia Completo

Receba eventos da Hotmart em tempo real com o nó trigger mais avançado do ecossistema n8n.

## 🎯 O Que São Webhooks?

Webhooks são notificações automáticas que a Hotmart envia quando eventos importantes acontecem:

- ✅ Nova venda aprovada
- 💳 Pagamento processado  
- ❌ Venda cancelada
- 🔄 Assinatura renovada
- 📚 Acesso à área de membros

## 🚀 Configuração Rápida (3 minutos)

### Passo 1: Adicionar Nó Trigger

1. **No n8n**: Adicione nó **"Hotmart Trigger"**
2. **Configure webhook URL** (gerada automaticamente)
3. **Escolha o modo de operação**

### Passo 2: Configurar na Hotmart

1. **Acesse:** [Hotmart → Configurações → Webhooks](https://app.hotmart.com/tools/webhooks)

2. **Adicione webhook:**
   ```
   URL: https://seu-n8n.com/webhook/hotmart-trigger-id
   Eventos: Selecione os eventos desejados
   Status: Ativo
   ```

3. **Teste** enviando um evento de teste

### Passo 3: Processar Eventos

Configure o workflow para reagir aos eventos recebidos.

## 🎛️ Modos de Operação

### 🔹 Modo Padrão (Single Output)
Todos os eventos saem em uma única saída.

**Quando usar:** Processamento simples ou filtragem manual.

```javascript
// Filtrar por tipo de evento
if ($json.event === 'PURCHASE_APPROVED') {
  // Processar venda aprovada
}
```

### 🔹 Modo Smart (Multiple Outputs)
Cada tipo de evento sai em uma saída diferente automaticamente.

**Quando usar:** Fluxos específicos para cada tipo de evento.

```
Output 1: Purchase Events (Vendas)
Output 2: Subscription Events (Assinaturas)  
Output 3: Refund Events (Reembolsos)
Output 4: Club Events (Área de Membros)
...
```

### 🔹 Modo Super Smart (Ultra Específico)
Separação ultra-granular incluindo sub-tipos.

**Quando usar:** Automações complexas com lógicas muito específicas.

```
Output 1: New Purchase (Compra nova)
Output 2: New Subscription (Nova assinatura)
Output 3: Subscription Renewal (Renovação)
Output 4: Purchase Cancellation (Cancelamento de compra)
...
```

## 📋 Tipos de Eventos Suportados

### 💰 Eventos de Vendas

| Evento | Descrição | Output (Smart Mode) |
|--------|-----------|---------------------|
| `PURCHASE_APPROVED` | Venda aprovada | 1 - Purchase Events |
| `PURCHASE_COMPLETE` | Venda finalizada | 1 - Purchase Events |
| `PURCHASE_CANCELED` | Venda cancelada | 3 - Refund Events |
| `PURCHASE_BILLET_PRINTED` | Boleto gerado | 1 - Purchase Events |
| `PURCHASE_DELAYED` | Pagamento atrasado | 1 - Purchase Events |

### 📋 Eventos de Assinatura

| Evento | Descrição | Output (Smart Mode) |
|--------|-----------|---------------------|
| `SUBSCRIPTION_CANCELLATION` | Cancelamento | 2 - Subscription Events |
| `SUBSCRIPTION_CANCELLATION_REACTIVATION` | Reativação | 2 - Subscription Events |
| `SUBSCRIPTION_DELAYED` | Pagamento atrasado | 2 - Subscription Events |
| `SUBSCRIPTION_REFUND` | Reembolso | 3 - Refund Events |
| `SWITCH_PLAN` | Mudança de plano | 2 - Subscription Events |

### 📚 Eventos da Área de Membros

| Evento | Descrição | Output (Smart Mode) |
|--------|-----------|---------------------|
| `CLUB_FIRST_ACCESS` | Primeiro acesso | 4 - Club Events |
| `CLUB_MODULE_COMPLETED` | Módulo concluído | 4 - Club Events |
| `CLUB_POST_COMMENTED` | Comentário em post | 4 - Club Events |
| `CLUB_LESSON_COMPLETED` | Aula assistida | 4 - Club Events |

## 🎯 Exemplos Práticos

### 1. Notificação de Nova Venda

```json
{
  "nome": "Alerta de Venda",
  "trigger": "PURCHASE_APPROVED",
  "acao": "Enviar notificação Discord/Slack",
  "dados": {
    "cliente": "{{ $json.buyer.name }}",
    "produto": "{{ $json.product.name }}",
    "valor": "{{ $json.purchase.price.value }}"
  }
}
```

### 2. Onboarding Automático

```json
{
  "nome": "Onboarding de Cliente",
  "trigger": "PURCHASE_COMPLETE",
  "acoes": [
    "Adicionar ao CRM",
    "Enviar email de boas-vindas",
    "Criar usuário na plataforma",
    "Agendar sequência de emails"
  ]
}
```

### 3. Gestão de Churn

```json
{
  "nome": "Prevenção de Churn",
  "trigger": "SUBSCRIPTION_CANCELLATION",
  "acoes": [
    "Enviar pesquisa de cancelamento",
    "Oferecer desconto de retenção",
    "Notificar equipe comercial",
    "Analisar motivo do cancelamento"
  ]
}
```

### 4. Analytics Avançado

```json
{
  "nome": "Tracking Avançado",
  "trigger": "Todos os eventos",
  "acoes": [
    "Enviar para Google Analytics",
    "Atualizar dashboard em tempo real",
    "Calcular métricas de conversão",
    "Alimentar sistema de BI"
  ]
}
```

## 🔧 Configuração Avançada

### Filtros por Produto

```javascript
// Processar apenas vendas de produtos específicos
const produtosMonitorados = ['12345', '67890'];
if (produtosMonitorados.includes($json.product.id)) {
  // Processar evento
}
```

### Filtros por Valor

```javascript
// Alertas apenas para vendas acima de R$ 1000
if ($json.purchase.price.value > 100000) { // Valor em centavos
  // Enviar alerta para vendas VIP
}
```

### Filtros por Afiliado

```javascript
// Processar vendas de afiliados específicos
if ($json.affiliates && $json.affiliates.length > 0) {
  const afiliadoId = $json.affiliates[0].id;
  if (afiliadoId === 'afiliado-vip-123') {
    // Processar venda de afiliado VIP
  }
}
```

## 🚨 Tratamento de Erros

### Reenvio Automático

A Hotmart reenvia webhooks automaticamente se:
- Seu endpoint não responder em 5 segundos
- Retornar erro HTTP (não 2xx)
- Tentativas: 3x com intervalos crescentes

### Validação de Assinatura

```javascript
// Validar que o webhook veio realmente da Hotmart
const crypto = require('crypto');

function validateWebhook(payload, signature, secret) {
  const hash = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('hex');
  
  return hash === signature;
}
```

### Logs e Monitoramento

```javascript
// Log estruturado para debugging
console.log(JSON.stringify({
  timestamp: new Date().toISOString(),
  event: $json.event,
  transaction: $json.purchase?.transaction,
  product: $json.product?.id,
  status: 'processed'
}));
```

## 📊 Monitoramento e Métricas

### Dashboard de Webhooks

Monitore a saúde dos seus webhooks:

- ✅ **Taxa de sucesso:** 99.5%+
- ⏱️ **Tempo de resposta:** <2s
- 🔄 **Eventos processados/hora:** Variável
- ❌ **Falhas:** <0.5%

### Alertas Recomendados

```yaml
# Configurações de alerta
alertas:
  webhook_down: 
    condicao: "3 falhas consecutivas"
    acao: "Notificar DevOps"
  
  alto_volume:
    condicao: ">1000 eventos/hora"
    acao: "Monitorar performance"
  
  eventos_suspeitos:
    condicao: "Padrão anômalo detectado"
    acao: "Investigar"
```

## 🛡️ Segurança

### Whitelist de IPs

Configure whitelist dos IPs da Hotmart:
```
189.8.7.0/24
177.54.145.0/24
```

### Validação de Origem

```javascript
// Verificar User-Agent
if (req.headers['user-agent'] !== 'Hotmart Webhook') {
  return res.status(403).json({ error: 'Forbidden' });
}
```

### Rate Limiting

```javascript
// Implementar rate limiting por IP
const rateLimit = require('express-rate-limit');

const webhookLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minuto
  max: 100, // máximo 100 requests
  message: 'Too many webhook requests'
});
```

## 🚀 Casos de Uso Avançados

### 1. Sistema de Afiliados Inteligente

```
Webhook → Análise de Performance → Pagamento Automático
```

### 2. Customer Success Automático

```
Eventos de Uso → IA Analysis → Ações Proativas
```

### 3. Inventário Dinâmico

```
Vendas → Atualizar Estoque → Reativar/Pausar Produtos
```

### 4. Análise Comportamental

```
Todos Eventos → Data Lake → ML Insights → Ações
```

## 📚 Recursos Adicionais

- **[📊 Exemplos de Workflows](EXAMPLES.md#webhooks)** - Workflows prontos
- **[🚨 Troubleshooting](TROUBLESHOOTING.md#webhooks)** - Resolver problemas
- **[📖 FAQ](FAQ.md#webhooks)** - Perguntas frequentes
- **[🔧 API Reference](API-REFERENCE.md)** - Estrutura completa dos eventos

## 💡 Dicas Profissionais

### Performance
1. **Resposta rápida:** Sempre responda em <2s
2. **Processamento assíncrono:** Use filas para lógica pesada
3. **Idempotência:** Prepare-se para eventos duplicados

### Confiabilidade
1. **Timeout adequado:** Configure 30s no mínimo
2. **Retry logic:** Implemente retry com backoff
3. **Dead letter queue:** Para eventos não processáveis

### Monitoramento
1. **Health checks:** Endpoint para verificar status
2. **Metrics collection:** Colete métricas de performance
3. **Alerting:** Configure alertas proativos

---

**📡 Webhooks transformam eventos em ações instantâneas e automáticas!**