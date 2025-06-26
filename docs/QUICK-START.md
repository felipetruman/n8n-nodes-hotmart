# 🎯 Guia Rápido - Seu Primeiro Workflow em 5 Minutos

Este guia vai te levar do zero ao seu primeiro workflow funcionando com dados reais da Hotmart.

## 📋 Pré-requisitos

- ✅ [n8n-nodes-hotmart instalado](INSTALLATION.md)
- ✅ [Credenciais Hotmart configuradas](INSTALLATION.md#-configurar-credenciais)
- ✅ Conta Hotmart com produtos/vendas

## 🚀 Workflow 1: Listar Produtos

### Passo 1: Criar Workflow
1. No n8n, clique em **"New Workflow"**
2. Dê um nome: "Meus Produtos Hotmart"

### Passo 2: Adicionar Nó Hotmart
1. Clique no **"+"** para adicionar nó
2. Procure por **"Hotmart"**
3. Selecione **"Hotmart"**

### Passo 3: Configurar o Nó
```
Resource: Products
Operation: Get All
Credential: [Sua credencial Hotmart]
```

### Passo 4: Executar
1. Clique em **"Execute Workflow"**
2. Clique no nó Hotmart para ver os resultados

**🎉 Resultado:** Lista de todos os seus produtos com nome, ID, preço, etc.

## 🤖 Workflow 2: IA Conversacional

### Usando Comandos em Português Natural

1. Adicione um nó **Hotmart**
2. Configure com suas credenciais
3. Na configuração, use comandos como:

```
"Liste todas as vendas de hoje"
"Mostre assinaturas ativas dos últimos 30 dias"
"Qual produto vendeu mais este mês?"
```

**🎉 Resultado:** A IA processará seu comando e retornará os dados + insights automáticos.

## 📊 Workflow 3: Dashboard de Vendas

### Passo 1: Estrutura do Workflow
```
[Manual Trigger] → [Hotmart: Sales] → [Set Node] → [HTML Node]
```

### Passo 2: Configurar Vendas
```
Resource: Sales
Operation: Get Sales History
Date Filter: Last 30 days
Return All: true
```

### Passo 3: Processar Dados (Set Node)
```javascript
// Calcular métricas
const vendas = $input.all();
const totalVendas = vendas.length;
const totalReceita = vendas.reduce((sum, venda) => sum + venda.purchase.price.value, 0);
const ticketMedio = totalReceita / totalVendas;

return [{
  json: {
    totalVendas,
    totalReceita: new Intl.NumberFormat('pt-BR', { 
      style: 'currency', 
      currency: 'BRL' 
    }).format(totalReceita / 100),
    ticketMedio: new Intl.NumberFormat('pt-BR', { 
      style: 'currency', 
      currency: 'BRL' 
    }).format(ticketMedio / 100)
  }
}];
```

### Passo 4: Criar Dashboard (HTML Node)
```html
<h1>📊 Dashboard Hotmart</h1>
<div style="display: flex; gap: 20px;">
  <div style="padding: 20px; background: #f0f8ff; border-radius: 8px;">
    <h3>Total de Vendas</h3>
    <h2>{{ $json.totalVendas }}</h2>
  </div>
  <div style="padding: 20px; background: #f0fff0; border-radius: 8px;">
    <h3>Receita Total</h3>
    <h2>{{ $json.totalReceita }}</h2>
  </div>
  <div style="padding: 20px; background: #fff8f0; border-radius: 8px;">
    <h3>Ticket Médio</h3>
    <h2>{{ $json.ticketMedio }}</h2>
  </div>
</div>
```

**🎉 Resultado:** Dashboard visual com suas métricas de vendas.

## 📡 Workflow 4: Webhook de Vendas

### Passo 1: Configurar Webhook
1. Adicione um nó **"Hotmart Trigger"**
2. Configure:
```
Events: Purchase Approved
Mode: Smart (separate outputs)
```

### Passo 2: Processar Venda
1. Adicione um nó **"Set"** conectado ao output "Purchase Approved"
2. Configure para extrair dados importantes:
```javascript
return [{
  json: {
    cliente: $json.data.buyer.name,
    email: $json.data.buyer.email,
    produto: $json.data.product.name,
    valor: $json.data.purchase.price.value / 100,
    data: new Date($json.data.purchase.approved_date).toLocaleDateString('pt-BR')
  }
}];
```

### Passo 3: Ação Automática
Conecte a um nó de sua escolha:
- **Email** - Enviar notificação
- **Slack** - Postar no canal de vendas
- **Google Sheets** - Salvar dados
- **Discord** - Notificar equipe

**🎉 Resultado:** Automação que roda toda vez que uma venda acontece.

## 🎯 Exemplos de Comandos IA

Teste estes comandos no nó Hotmart:

### Vendas
```
"Vendas de hoje com análise de performance"
"Compare receita deste mês com o anterior"
"Produtos com maior ticket médio"
"Vendas por afiliado dos últimos 7 dias"
```

### Assinaturas
```
"Assinaturas que vencem esta semana"
"Clientes em risco de churn"
"Taxa de renovação do último trimestre"
"Assinaturas canceladas hoje"
```

### Análises
```
"Qual horário do dia vende mais?"
"Produtos com menor taxa de conversão"
"Afiliados top performers este mês"
"Análise de sazonalidade de vendas"
```

## 🚨 Dicas de Solução de Problemas

### ❌ "No data returned"
- Verifique se há dados no período selecionado
- Teste com um período maior (últimos 30 dias)
- Confirme que as credenciais estão corretas

### ❌ "Rate limit exceeded"
- Aguarde alguns minutos entre execuções
- Use paginação para grandes volumes de dados
- Implemente delays entre nós

### ❌ "Credential not working"
- Regenere as credenciais na Hotmart
- Verifique o redirect URI
- Teste a conexão nas configurações

## 🎉 Próximos Passos

Parabéns! Você já tem workflows funcionando. Agora explore:

- **[📊 Exemplos Avançados](EXAMPLES.md)** - Workflows mais complexos
- **[🔌 API Reference](API-REFERENCE.md)** - Todas as operações disponíveis
- **[📡 Webhooks](WEBHOOKS.md)** - Automações em tempo real
- **[🤖 IA Avançada](AI-INTEGRATION.md)** - Recursos de IA conversacional

## 💬 Comunidade

Compartilhe seus workflows e tire dúvidas:
- **[💬 Discord](COMMUNITY.md)** - Chat em tempo real
- **[📝 Fórum](COMMUNITY.md)** - Discussões e dúvidas
- **[⭐ Showcase](SHOWCASE.md)** - Mostre seus projetos

---

**⏱️ Tempo total:** 5-10 minutos para cada workflow