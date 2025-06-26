# 💰 Operações de Vendas - Hotmart API

Referência completa das 6 operações de vendas disponíveis.

## 📊 Visão Geral

| Operação | Endpoint | Descrição | Paginação |
|----------|----------|-----------|-----------|
| **Get Sales History** | `/sales/history` | Histórico completo de vendas | ✅ Sim |
| **Get Sales Summary** | `/sales/summary` | Resumo e métricas | ❌ Não |
| **Get Commissions** | `/sales/commissions` | Comissões detalhadas | ✅ Sim |
| **Get Price Breakdown** | `/sales/price-breakdown` | Detalhamento de preços | ✅ Sim |
| **Get Sales Participants** | `/sales/participants` | Participantes das vendas | ✅ Sim |
| **Process Refunds** | `/sales/refunds` | Processamento de reembolsos | ✅ Sim |

## 🔍 Get Sales History

### Descrição
Retorna o histórico completo de vendas com filtros avançados.

### Parâmetros

#### Filtros de Data
- **Date Mode**: `quick_period` | `manual` | `all_time`
- **Quick Period**: `today` | `yesterday` | `last_7_days` | `last_30_days` | `current_month` | `last_month`
- **Start Date**: Data inicial (formato: YYYY-MM-DD)
- **End Date**: Data final (formato: YYYY-MM-DD)

#### Filtros de Status
- **Status Mode**: `all` | `list` | `manual`
- **Status List**: Array de status quando mode = `list`
- **Manual Status**: String única quando mode = `manual`

**Status disponíveis:**
- `approved` - Vendas aprovadas
- `complete` - Vendas completadas
- `canceled` - Vendas canceladas
- `refunded` - Vendas reembolsadas
- `chargedback` - Chargebacks
- `blocked` - Vendas bloqueadas

#### Outros Filtros
- **Product ID**: Filtrar por produto específico
- **Affiliate Email**: Filtrar por afiliado
- **Customer Email**: Filtrar por cliente
- **Transaction ID**: Buscar transação específica

#### Paginação
- **Return All**: `true` | `false`
- **Limit**: Número de registros (máx: 1000)

### Exemplo de Response

```json
{
  "data": [
    {
      "transaction": "HP123456789",
      "purchase": {
        "approved_date": "2024-06-26T10:30:00Z",
        "price": {
          "value": 9900,
          "currency_code": "BRL"
        },
        "status": "approved",
        "payment": {
          "method": "CREDIT_CARD",
          "installments": 1
        }
      },
      "product": {
        "id": "12345",
        "name": "Curso de Marketing Digital",
        "category": "Education"
      },
      "buyer": {
        "name": "João Silva",
        "email": "joao@email.com",
        "document": "***.***.***-**"
      },
      "affiliates": [
        {
          "name": "Parceiro ABC",
          "email": "parceiro@abc.com",
          "commission": {
            "value": 3960,
            "percentage": 40.0
          }
        }
      ]
    }
  ],
  "page_info": {
    "next_page_token": "eyJ...",
    "has_next_page": true,
    "total_results": 1250
  }
}
```

## 📈 Get Sales Summary

### Descrição
Retorna métricas consolidadas de vendas para análise rápida.

### Parâmetros
- Mesmos filtros de data do Get Sales History
- Filtros opcionais de produto e status

### Exemplo de Response

```json
{
  "summary": {
    "period": {
      "start_date": "2024-06-01",
      "end_date": "2024-06-26"
    },
    "metrics": {
      "total_sales": 156,
      "total_revenue": {
        "value": 154440000,
        "currency": "BRL",
        "formatted": "R$ 1.544.400,00"
      },
      "average_ticket": {
        "value": 990000,
        "formatted": "R$ 9.900,00"
      },
      "conversion_rate": 8.5,
      "refund_rate": 2.1
    },
    "by_status": {
      "approved": 148,
      "complete": 142,
      "canceled": 6,
      "refunded": 3
    },
    "by_payment_method": {
      "CREDIT_CARD": 89,
      "PIX": 45,
      "BANK_SLIP": 22
    },
    "top_products": [
      {
        "id": "12345",
        "name": "Curso Marketing Digital",
        "sales_count": 45,
        "revenue": 44550000
      }
    ]
  }
}
```

## 💵 Get Commissions

### Descrição
Detalhamento das comissões pagas a afiliados e produtores.

### Parâmetros
- **Commission Type**: `affiliate` | `producer` | `all`
- **Affiliate Email**: Filtrar por afiliado específico
- Filtros de data padrão

### Exemplo de Response

```json
{
  "data": [
    {
      "transaction": "HP123456789",
      "commission": {
        "type": "affiliate",
        "recipient": {
          "name": "Afiliado Premium",
          "email": "afiliado@premium.com",
          "document": "***.***.***-**"
        },
        "amount": {
          "value": 3960000,
          "percentage": 40.0,
          "formatted": "R$ 39.600,00"
        },
        "status": "paid",
        "paid_date": "2024-06-27T15:30:00Z"
      },
      "sale": {
        "product_name": "Curso Avançado",
        "sale_value": 9900000,
        "sale_date": "2024-06-26T10:30:00Z"
      }
    }
  ]
}
```

## 🏷️ Get Price Breakdown

### Descrição
Detalhamento completo dos componentes de preço de cada venda.

### Exemplo de Response

```json
{
  "data": [
    {
      "transaction": "HP123456789",
      "price_breakdown": {
        "gross_value": 9900000,
        "taxes": {
          "total": 891000,
          "details": [
            {
              "type": "ISS",
              "rate": 5.0,
              "value": 495000
            },
            {
              "type": "PIS/COFINS",
              "rate": 4.0,
              "value": 396000
            }
          ]
        },
        "fees": {
          "total": 693000,
          "hotmart_fee": 594000,
          "payment_processor_fee": 99000
        },
        "commissions": {
          "affiliate": 3960000,
          "producer": 4356000
        },
        "net_value": 4356000
      }
    }
  ]
}
```

## 👥 Get Sales Participants

### Descrição
Lista todos os participantes de cada venda (comprador, afiliados, co-produtores).

### Exemplo de Response

```json
{
  "data": [
    {
      "transaction": "HP123456789",
      "participants": {
        "buyer": {
          "role": "customer",
          "name": "João Silva",
          "email": "joao@email.com",
          "document": "***.***.***-**",
          "phone": "(11) 99999-9999"
        },
        "producer": {
          "role": "producer",
          "name": "Escola Digital",
          "email": "contato@escoladigital.com",
          "commission_percentage": 60.0
        },
        "affiliates": [
          {
            "role": "affiliate",
            "tier": 1,
            "name": "Parceiro Premium",
            "email": "parceiro@premium.com",
            "commission_percentage": 30.0
          },
          {
            "role": "sub_affiliate",
            "tier": 2,
            "name": "Sub-parceiro",
            "email": "sub@parceiro.com",
            "commission_percentage": 10.0
          }
        ]
      }
    }
  ]
}
```

## 🔄 Process Refunds

### Descrição
Processa reembolsos para vendas específicas.

### Parâmetros
- **Transaction ID**: ID da transação (obrigatório)
- **Refund Type**: `full` | `partial`
- **Refund Amount**: Valor (apenas para refund parcial)
- **Reason**: Motivo do reembolso
- **Notify Customer**: `true` | `false`

### Exemplo de Request

```json
{
  "transaction_id": "HP123456789",
  "refund_type": "full",
  "reason": "Produto não entregue",
  "notify_customer": true
}
```

### Exemplo de Response

```json
{
  "refund": {
    "id": "RF987654321",
    "transaction_id": "HP123456789",
    "status": "processing",
    "amount": {
      "value": 9900000,
      "formatted": "R$ 99.000,00"
    },
    "processed_date": "2024-06-26T16:45:00Z",
    "estimated_completion": "2024-06-28T00:00:00Z",
    "reason": "Produto não entregue"
  }
}
```

## 🔧 Configuração no n8n

### Exemplo de Configuração: Sales History

```yaml
resource: "sales"
operation: "getSalesHistory"
dateMode: "quick_period"
quickPeriod: "last_30_days"
statusMode: "list"
statusList: ["approved", "complete"]
returnAll: true
```

### Exemplo de Configuração: Commissions

```yaml
resource: "sales"  
operation: "getCommissions"
commissionType: "affiliate"
dateMode: "manual"
startDate: "2024-06-01"
endDate: "2024-06-30"
```

## 📊 Casos de Uso Comuns

### 1. Dashboard de Vendas Diário
```javascript
// Configuração
resource: "sales"
operation: "getSalesHistory"
dateMode: "quick_period"
quickPeriod: "today"

// Processamento
const vendas = $input.all();
const totalVendas = vendas.length;
const receita = vendas.reduce((sum, v) => 
  sum + v.purchase.price.value, 0);
```

### 2. Relatório de Comissões Mensal
```javascript
// Configuração
resource: "sales"
operation: "getCommissions"
commissionType: "affiliate"
dateMode: "quick_period"
quickPeriod: "current_month"

// Análise por afiliado
const comissoesPorAfiliado = {};
$input.all().forEach(c => {
  const email = c.commission.recipient.email;
  if (!comissoesPorAfiliado[email]) {
    comissoesPorAfiliado[email] = {
      nome: c.commission.recipient.name,
      total: 0,
      vendas: 0
    };
  }
  comissoesPorAfiliado[email].total += c.commission.amount.value;
  comissoesPorAfiliado[email].vendas += 1;
});
```

### 3. Análise de Performance de Produtos
```javascript
// Configuração
resource: "sales"
operation: "getSalesHistory"
dateMode: "quick_period"
quickPeriod: "last_30_days"
statusMode: "list"
statusList: ["approved", "complete"]

// Análise
const produtoStats = {};
$input.all().forEach(venda => {
  const produtoId = venda.product.id;
  if (!produtoStats[produtoId]) {
    produtoStats[produtoId] = {
      nome: venda.product.name,
      vendas: 0,
      receita: 0
    };
  }
  produtoStats[produtoId].vendas += 1;
  produtoStats[produtoId].receita += venda.purchase.price.value;
});
```

## ⚠️ Limitações e Considerações

### Rate Limits
- **Máximo**: 100 requests por minuto
- **Recomendado**: 50 requests por minuto para operações pesadas
- **Retry**: Implementado automaticamente com backoff

### Limites de Data
- **Máximo**: 12 meses por request
- **Paginação**: Máximo 1000 registros por página
- **Performance**: Períodos menores = resposta mais rápida

### Campos Sensíveis
Alguns campos são ofuscados por privacidade:
- CPF/CNPJ: `***.***.***-**`
- Cartão: `****-****-****-1234`
- Email parcial: `joao***@email.com` (em alguns contextos)

---

**💰 As operações de vendas são o coração da automação Hotmart - use com sabedoria!**