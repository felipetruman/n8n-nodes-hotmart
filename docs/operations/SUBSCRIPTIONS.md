# 📋 Operações de Assinaturas - Hotmart API

Referência completa das 10 operações de assinaturas disponíveis.

## 📊 Visão Geral

| Operação | Endpoint | Descrição | Modificação |
|----------|----------|-----------|-------------|
| **Get All Subscriptions** | `/subscriptions` | Lista assinaturas com filtros | ❌ Read |
| **Get Summary** | `/subscriptions/summary` | Métricas consolidadas | ❌ Read |
| **Get Transactions** | `/subscriptions/transactions` | Histórico de transações | ❌ Read |
| **Cancel Subscription** | `/subscriptions/{id}/cancel` | Cancelar assinatura | ✅ Write |
| **Reactivate Subscription** | `/subscriptions/{id}/reactivate` | Reativar assinatura | ✅ Write |
| **Change Billing Date** | `/subscriptions/{id}/billing-date` | Alterar data cobrança | ✅ Write |
| **Update Plan** | `/subscriptions/{id}/plan` | Trocar plano | ✅ Write |
| **Pause Subscription** | `/subscriptions/{id}/pause` | Pausar temporariamente | ✅ Write |
| **Resume Subscription** | `/subscriptions/{id}/resume` | Retomar assinatura | ✅ Write |
| **Get Customer Subscriptions** | `/subscriptions/customer/{email}` | Por cliente específico | ❌ Read |

## 🔍 Get All Subscriptions

### Descrição
Lista assinaturas com filtros avançados para análise e gestão.

### Parâmetros

#### Filtros de Status
- **Status Mode**: `all` | `list` | `manual`
- **Status List**: Array quando mode = `list`
- **Manual Status**: String única quando mode = `manual`

**Status disponíveis:**
- `active` - Assinaturas ativas
- `canceled` - Canceladas pelo cliente
- `overdue` - Pagamento em atraso
- `cancelled_by_seller` - Canceladas pelo vendedor
- `finished` - Finalizadas naturalmente
- `suspended` - Suspensas temporariamente
- `paused` - Pausadas pelo cliente

#### Filtros de Data
- **Date Mode**: `quick_period` | `manual` | `all_time`
- **Date Type**: `subscription_date` | `next_charge_date` | `last_charge_date`
- **Quick Period**: `today` | `this_week` | `this_month` | `last_30_days`
- **Start/End Date**: Para modo manual

#### Outros Filtros
- **Product ID**: Filtrar por produto
- **Customer Email**: Cliente específico
- **Plan ID**: Plano específico
- **Subscription ID**: Assinatura específica

#### Paginação
- **Return All**: `true` | `false`
- **Limit**: Registros por página (máx: 500)

### Exemplo de Response

```json
{
  "data": [
    {
      "subscription_id": "SUB123456789",
      "status": "active",
      "subscriber": {
        "name": "Maria Santos",
        "email": "maria@email.com",
        "document": "***.***.***-**"
      },
      "product": {
        "id": "PROD123",
        "name": "Curso Premium Mensal",
        "category": "Education"
      },
      "plan": {
        "id": "PLAN456",
        "name": "Plano Mensal",
        "price": {
          "value": 4900,
          "currency": "BRL",
          "formatted": "R$ 49,00"
        },
        "billing_cycle": "monthly"
      },
      "dates": {
        "subscription_date": "2024-01-15T10:30:00Z",
        "next_charge_date": "2024-07-15T00:00:00Z",
        "last_charge_date": "2024-06-15T08:15:00Z"
      },
      "payment": {
        "method": "CREDIT_CARD",
        "card_brand": "VISA",
        "card_last_digits": "1234"
      },
      "affiliate": {
        "name": "Parceiro XYZ",
        "email": "parceiro@xyz.com"
      },
      "metrics": {
        "total_paid": 29400,
        "successful_charges": 6,
        "failed_charges": 0,
        "months_active": 6
      }
    }
  ],
  "page_info": {
    "next_page_token": "eyJ...",
    "has_next_page": true,
    "total_results": 2847
  }
}
```

## 📈 Get Summary

### Descrição
Métricas consolidadas de assinaturas para dashboards executivos.

### Parâmetros
- Filtros de data padrão
- Filtros opcionais de produto e status

### Exemplo de Response

```json
{
  "summary": {
    "period": {
      "start_date": "2024-06-01",
      "end_date": "2024-06-30"
    },
    "totals": {
      "active_subscriptions": 2847,
      "new_subscriptions": 156,
      "canceled_subscriptions": 89,
      "churned_subscriptions": 67,
      "reactivated_subscriptions": 23
    },
    "revenue": {
      "mrr": {
        "current": 139430000,
        "formatted": "R$ 1.394.300,00"
      },
      "arr": {
        "projected": 1673160000,
        "formatted": "R$ 16.731.600,00"
      },
      "total_collected": 1425670000,
      "pending_charges": 145890000
    },
    "metrics": {
      "churn_rate": 2.4,
      "growth_rate": 5.8,
      "ltv_average": 58900,
      "average_subscription_age": 8.3,
      "conversion_rate": 12.5
    },
    "by_status": {
      "active": 2681,
      "overdue": 89,
      "canceled": 67,
      "paused": 10
    },
    "by_plan": [
      {
        "plan_name": "Premium Mensal",
        "subscribers": 1543,
        "mrr": 75607000,
        "churn_rate": 1.8
      },
      {
        "plan_name": "Básico Mensal",
        "subscribers": 987,
        "mrr": 29610000,
        "churn_rate": 3.2
      }
    ]
  }
}
```

## 💳 Get Transactions

### Descrição
Histórico detalhado de todas as transações de cobrança.

### Parâmetros
- **Transaction Type**: `all` | `successful` | `failed` | `pending`
- **Subscription ID**: Transações de assinatura específica
- Filtros de data padrão

### Exemplo de Response

```json
{
  "data": [
    {
      "transaction_id": "TXN987654321",
      "subscription_id": "SUB123456789",
      "type": "recurring_charge",
      "status": "successful",
      "amount": {
        "value": 4900,
        "currency": "BRL",
        "formatted": "R$ 49,00"
      },
      "payment": {
        "method": "CREDIT_CARD",
        "processor": "CIELO",
        "authorization_code": "AUTH123456"
      },
      "dates": {
        "charge_date": "2024-06-15T08:15:00Z",
        "processed_date": "2024-06-15T08:17:23Z",
        "settlement_date": "2024-06-16T00:00:00Z"
      },
      "billing_cycle": {
        "period": "2024-06-15 to 2024-07-14",
        "cycle_number": 6
      },
      "fees": {
        "platform_fee": 245,
        "payment_fee": 147,
        "total_fees": 392
      }
    }
  ]
}
```

## ❌ Cancel Subscription

### Descrição
Cancela uma assinatura ativa imediatamente ou no final do período.

### Parâmetros
- **Subscription ID**: ID da assinatura (obrigatório)
- **Cancel Type**: `immediate` | `end_of_period`
- **Reason**: Motivo do cancelamento
- **Notify Customer**: `true` | `false`
- **Refund Last Charge**: `true` | `false` (apenas immediate)

### Exemplo de Request

```json
{
  "subscription_id": "SUB123456789",
  "cancel_type": "end_of_period",
  "reason": "Cliente solicitou cancelamento",
  "notify_customer": true,
  "refund_last_charge": false
}
```

### Exemplo de Response

```json
{
  "cancellation": {
    "subscription_id": "SUB123456789",
    "status": "scheduled_for_cancellation",
    "cancel_date": "2024-07-15T00:00:00Z",
    "reason": "Cliente solicitou cancelamento",
    "refund_processed": false,
    "customer_notified": true,
    "effective_immediately": false
  }
}
```

## ✅ Reactivate Subscription

### Descrição
Reativa uma assinatura cancelada ou suspensa.

### Parâmetros
- **Subscription ID**: ID da assinatura
- **New Billing Date**: Nova data de cobrança (opcional)
- **Charge Immediately**: `true` | `false`
- **Notify Customer**: `true` | `false`

### Exemplo de Response

```json
{
  "reactivation": {
    "subscription_id": "SUB123456789",
    "status": "active",
    "next_charge_date": "2024-07-01T00:00:00Z",
    "immediate_charge_processed": true,
    "charge_amount": 4900,
    "customer_notified": true
  }
}
```

## 📅 Change Billing Date

### Descrição
Altera a data de cobrança de uma assinatura ativa.

### Parâmetros
- **Subscription ID**: ID da assinatura
- **New Billing Date**: Nova data (formato: YYYY-MM-DD)
- **Prorate**: `true` | `false` - Calcular proporcional
- **Notify Customer**: `true` | `false`

### Exemplo de Response

```json
{
  "billing_change": {
    "subscription_id": "SUB123456789",
    "old_billing_date": "2024-07-15",
    "new_billing_date": "2024-07-01",
    "proration_credit": 700,
    "next_charge_amount": 4200,
    "customer_notified": true
  }
}
```

## 🔄 Update Plan

### Descrição
Troca o plano de uma assinatura existente.

### Parâmetros
- **Subscription ID**: ID da assinatura
- **New Plan ID**: ID do novo plano
- **Upgrade Type**: `immediate` | `next_cycle`
- **Prorate**: `true` | `false`

### Exemplo de Response

```json
{
  "plan_change": {
    "subscription_id": "SUB123456789",
    "old_plan": {
      "id": "PLAN456",
      "name": "Básico Mensal",
      "price": 2900
    },
    "new_plan": {
      "id": "PLAN789",
      "name": "Premium Mensal", 
      "price": 4900
    },
    "effective_date": "2024-06-26T15:30:00Z",
    "proration_charge": 1300,
    "upgrade_processed": true
  }
}
```

## ⏸️ Pause/Resume Subscription

### Descrição
Pausa temporariamente ou retoma uma assinatura.

### Parâmetros (Pause)
- **Subscription ID**: ID da assinatura
- **Pause Duration**: Número de dias/meses
- **Resume Date**: Data específica para retomar (opcional)

### Parâmetros (Resume)
- **Subscription ID**: ID da assinatura
- **Resume Immediately**: `true` | `false`
- **New Billing Date**: Data da próxima cobrança

### Exemplo de Response (Pause)

```json
{
  "pause": {
    "subscription_id": "SUB123456789",
    "status": "paused",
    "pause_date": "2024-06-26T15:30:00Z",
    "resume_date": "2024-08-26T00:00:00Z",
    "pause_duration_days": 61,
    "billing_suspended": true
  }
}
```

## 👤 Get Customer Subscriptions

### Descrição
Lista todas as assinaturas de um cliente específico.

### Parâmetros
- **Customer Email**: Email do cliente (obrigatório)
- **Include Canceled**: `true` | `false`
- **Status Filter**: Array de status desejados

### Exemplo de Response

```json
{
  "customer": {
    "email": "maria@email.com",
    "name": "Maria Santos",
    "total_subscriptions": 3
  },
  "subscriptions": [
    {
      "subscription_id": "SUB123456789",
      "product_name": "Curso Premium",
      "status": "active",
      "monthly_value": 4900,
      "start_date": "2024-01-15"
    },
    {
      "subscription_id": "SUB987654321", 
      "product_name": "Mentoria Individual",
      "status": "canceled",
      "monthly_value": 19900,
      "start_date": "2024-03-01",
      "end_date": "2024-05-15"
    }
  ],
  "summary": {
    "active_subscriptions": 1,
    "total_monthly_value": 4900,
    "customer_ltv": 127560,
    "avg_subscription_duration": 4.5
  }
}
```

## 🎯 Casos de Uso Comuns

### 1. Dashboard de Churn Analysis

```javascript
// Obter cancelamentos do mês
const cancelamentos = await hotmart.getSubscriptions({
  statusMode: 'list',
  statusList: ['canceled'],
  dateMode: 'quick_period',
  quickPeriod: 'current_month'
});

// Análise de motivos
const motivosCancelamento = {};
cancelamentos.forEach(sub => {
  const motivo = sub.cancellation_reason || 'Não informado';
  motivosCancelamento[motivo] = (motivosCancelamento[motivo] || 0) + 1;
});
```

### 2. Automação de Retenção

```javascript
// Identificar assinaturas em risco (overdue)
const emRisco = await hotmart.getSubscriptions({
  statusMode: 'manual',
  manualStatus: 'overdue'
});

// Para cada uma, tentar reativar com desconto
for (const sub of emRisco) {
  if (sub.days_overdue <= 7) {
    // Enviar email de retenção
    await enviarEmailRetencao(sub.subscriber.email);
  } else if (sub.days_overdue <= 15) {
    // Oferecer desconto
    await oferecerDesconto(sub.subscription_id, 0.20);
  } else {
    // Cancelar automaticamente
    await hotmart.cancelSubscription({
      subscriptionId: sub.subscription_id,
      cancelType: 'immediate',
      reason: 'Inadimplência superior a 15 dias'
    });
  }
}
```

### 3. Análise de Revenue Mensal

```javascript
// Obter summary do mês
const summary = await hotmart.getSubscriptionsSummary({
  dateMode: 'quick_period',
  quickPeriod: 'current_month'
});

// Calcular métricas importantes
const metricas = {
  mrr: summary.revenue.mrr.current,
  crescimentoMensal: summary.metrics.growth_rate,
  churnRate: summary.metrics.churn_rate,
  ltvMedio: summary.metrics.ltv_average,
  
  // Comparativo com mês anterior
  novasAssinaturas: summary.totals.new_subscriptions,
  cancelamentos: summary.totals.canceled_subscriptions,
  saldoLiquido: summary.totals.new_subscriptions - summary.totals.canceled_subscriptions
};
```

## ⚠️ Considerações Importantes

### Estados de Assinatura
```mermaid
stateDiagram-v2
    [*] --> Active: Nova assinatura
    Active --> Overdue: Falha no pagamento
    Active --> Paused: Cliente pausa
    Active --> Canceled: Cancelamento
    
    Overdue --> Active: Pagamento recuperado
    Overdue --> Canceled: Inadimplência
    
    Paused --> Active: Cliente retoma
    Paused --> Canceled: Durante pausa
    
    Canceled --> [*]: Final
```

### Rate Limits Específicos
- **Operações de leitura**: 100 req/min
- **Operações de escrita**: 20 req/min
- **Bulk operations**: 5 req/min

### Webhooks Relacionados
Configure webhooks para receber eventos em tempo real:
- `SUBSCRIPTION_CANCELLATION`
- `SUBSCRIPTION_CHARGE_SUCCESS`
- `SUBSCRIPTION_CHARGE_FAILED`
- `SUBSCRIPTION_REACTIVATION`

---

**📋 Assinaturas são a base do revenue recorrente - gerencie com inteligência!**