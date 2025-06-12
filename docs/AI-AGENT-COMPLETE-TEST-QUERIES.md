# 🤖 Queries Completas para Testar TODOS os Endpoints via AI Agent

## 📦 PRODUTOS (Product)

```javascript
[
  "Liste todos os produtos da Hotmart",
  "Mostre todos os produtos disponíveis com seus status",
  "Quais produtos estão ativos na minha conta?",
  "Liste produtos pausados ou inativos",
  "Mostre produtos em revisão ou rascunho"
]
```

## 📊 ASSINATURAS (Subscription)

### getAll - Listar Assinaturas
```javascript
[
  "Liste todas as assinaturas",
  "Mostre assinaturas ativas",
  "Quais assinaturas estão canceladas?",
  "Liste assinaturas em trial",
  "Mostre assinaturas vencidas ou atrasadas",
  "Quais assinaturas vencem nos próximos 7 dias?",
  "Liste assinaturas do produto 1458881"
]
```

### getSummary - Sumário de Assinaturas
```javascript
[
  "Mostre o resumo das assinaturas ativas",
  "Qual o sumário de assinaturas dos últimos 30 dias?",
  "Mostre estatísticas de assinaturas deste mês",
  "Qual o resumo de assinaturas por status?",
  "Mostre métricas consolidadas de assinaturas"
]
```

### getTransactions - Transações
```javascript
[
  "Liste as transações de assinatura",
  "Mostre transações dos últimos 30 dias",
  "Quais transações foram aprovadas hoje?",
  "Liste transações recusadas ou com erro",
  "Mostre transações de reembolso"
]
```

### getPurchases - Compras de Assinantes
```javascript
[
  "Liste as compras do assinante sub_ABC123",
  "Mostre histórico de compras da assinatura sub_XYZ789",
  "Quais produtos o assinante sub_123456 comprou?",
  "Liste todas as transações do subscriber_code SUB_TEST001"
]
```

### cancel - Cancelar Assinatura
```javascript
[
  "Cancele a assinatura sub_ABC123 sem enviar email",
  "Cancele a assinatura sub_XYZ789 e envie notificação",
  "Realize o cancelamento da assinatura sub_TEST123",
  "Cancele subscription sub_PROD456 imediatamente"
]
```

### cancelList - Cancelar Lista
```javascript
[
  "Cancele as assinaturas sub_001, sub_002 e sub_003",
  "Realize cancelamento em massa das assinaturas sub_A1, sub_A2, sub_A3",
  "Cancele a lista de assinaturas: sub_X1, sub_X2, sub_X3, sub_X4"
]
```

### reactivate - Reativar Assinatura
```javascript
[
  "Reative a assinatura sub_XYZ789",
  "Reative e cobre a assinatura sub_ABC123",
  "Restaure a assinatura cancelada sub_TEST001",
  "Reative imediatamente a subscription sub_PROD789"
]
```

### reactivateList - Reativar Lista
```javascript
[
  "Reative as assinaturas sub_001, sub_002 e sub_003",
  "Reative em massa as subscriptions sub_B1, sub_B2, sub_B3",
  "Restaure a lista de assinaturas: sub_Y1, sub_Y2, sub_Y3"
]
```

### changeBillingDate - Alterar Data de Cobrança
```javascript
[
  "Altere a data de cobrança da assinatura sub_ABC123 para dia 15",
  "Mude o dia de vencimento da subscription sub_XYZ789 para dia 1",
  "Troque a data de cobrança de sub_TEST001 para dia 28",
  "Ajuste o vencimento da assinatura sub_PROD456 para dia 10"
]
```

## 💰 VENDAS (Sales)

### getHistoricoVendas - Histórico
```javascript
[
  "Quais foram as vendas dos últimos 30 dias?",
  "Mostre o histórico completo de vendas",
  "Liste vendas aprovadas desta semana",
  "Quais vendas foram canceladas este mês?",
  "Mostre vendas com status de reembolso",
  "Liste vendas do produto 4168346",
  "Quais vendas foram feitas via boleto?"
]
```

### getComissoesVendas - Comissões
```javascript
[
  "Mostre as comissões de afiliados do mês atual",
  "Qual o valor de comissões como produtor?",
  "Liste comissões pendentes de pagamento",
  "Mostre comissões de co-produção",
  "Qual o total de comissões dos últimos 90 dias?"
]
```

### getResumoVendas - Sumário
```javascript
[
  "Mostre o resumo de vendas deste mês",
  "Qual o sumário de vendas por produto?",
  "Apresente KPIs de vendas consolidados",
  "Mostre métricas de performance de vendas",
  "Qual o resumo de vendas por forma de pagamento?"
]
```

### getParticipantesVendas - Participantes
```javascript
[
  "Liste todos os participantes das vendas",
  "Quem são os afiliados das minhas vendas?",
  "Mostre produtores e co-produtores envolvidos",
  "Identifique todos os envolvidos nas vendas deste mês",
  "Liste participantes da venda TRX_123456"
]
```

### getDetalhamentoPrecos - Detalhamento
```javascript
[
  "Mostre o detalhamento de preços das vendas",
  "Qual o breakdown de valores da venda TRX_789456?",
  "Detalhe taxas e impostos das vendas de hoje",
  "Mostre valor bruto vs líquido das vendas",
  "Qual a composição de preços das últimas vendas?"
]
```

### solicitarReembolso - Reembolso
```javascript
[
  "Solicite reembolso da venda TRX_ABC123",
  "Processe o reembolso da transação TRX_XYZ789",
  "Reembolse a venda TRX_TEST001 com motivo 'Produto não entregue'",
  "Realize estorno da transaction TRX_PROD456"
]
```

## 🎟️ CUPONS (Coupon)

### create - Criar Cupom
```javascript
[
  "Crie um cupom NATAL2025 com 25% de desconto",
  "Gere cupom BLACKFRIDAY com 50% para o produto 1458881",
  "Crie código promocional WELCOME10 com 10% de desconto",
  "Adicione cupom ESPECIAL30 com 30% off válido por 7 dias",
  "Crie cupom VIP2025 com 40% de desconto limitado a 100 usos"
]
```

### get - Obter Cupons
```javascript
[
  "Liste todos os cupons do produto 1458881",
  "Mostre cupons ativos disponíveis",
  "Quais cupons estão expirados?",
  "Liste cupons com mais de 20% de desconto",
  "Mostre informações do cupom NATAL2025"
]
```

### delete - Excluir Cupom
```javascript
[
  "Exclua o cupom OLDPROMO do produto 1458881",
  "Delete o código promocional EXPIRED2024",
  "Remova o cupom TEST123 do produto 4168346",
  "Apague o cupom de desconto INVALIDO"
]
```

## 🎓 ÁREA DE MEMBROS (Club)

### getModules - Módulos
```javascript
[
  "Liste todos os módulos da área de membros automacao-prime",
  "Mostre módulos disponíveis em area-premium",
  "Quais módulos existem no club escola-automacao?",
  "Liste a estrutura de módulos da área principal"
]
```

### getPages - Páginas
```javascript
[
  "Mostre as páginas do módulo MOD_001 em automacao-prime",
  "Liste páginas do módulo de introdução em area-premium",
  "Quais páginas tem no módulo MOD_BONUS?",
  "Mostre conteúdo do módulo principal"
]
```

### getAll - Alunos
```javascript
[
  "Quantos alunos tenho na área de membros automacao-prime?",
  "Liste todos os estudantes de area-premium",
  "Mostre alunos ativos em escola-automacao",
  "Quais alunos acessaram hoje?",
  "Liste alunos que nunca acessaram"
]
```

### getProgress - Progresso
```javascript
[
  "Mostre o progresso do aluno com email teste@exemplo.com em automacao-prime",
  "Qual o avanço do estudante USER_123 em area-premium?",
  "Verifique progresso do aluno com ID 456789",
  "Mostre estatísticas de conclusão do user teste@hotmart.com"
]
```

## 🎫 EVENTOS/INGRESSOS (Tickets)

### getAll - Participantes
```javascript
[
  "Liste os participantes do evento EVT_12345",
  "Mostre todos que compraram ingresso para EVT_CONFERENCE",
  "Quais pessoas confirmaram presença no evento EVT_WORKSHOP?",
  "Liste participantes com check-in realizado",
  "Mostre lista de presença do evento EVT_SUMMIT2025"
]
```

### getInfo - Informações
```javascript
[
  "Mostre informações do evento EVT_12345",
  "Quais os detalhes do evento EVT_CONFERENCE?",
  "Apresente dados sobre o evento EVT_WORKSHOP",
  "Mostre localização e data do evento EVT_SUMMIT2025"
]
```

## 💳 NEGOCIAÇÃO (Negotiate)

### generateNegotiation - Gerar Proposta
```javascript
[
  "Gere uma negociação de 3x para o valor de R$ 997",
  "Crie proposta de parcelamento em 6x para R$ 1997",
  "Gere link de pagamento parcelado em 12x de R$ 297",
  "Crie negociação com entrada de R$ 500 + 5x de R$ 200"
]
```

## 🔧 CASOS ESPECIAIS E FILTROS

```javascript
[
  // Filtros por data
  "Mostre vendas entre 01/06/2025 e 11/06/2025",
  "Liste assinaturas criadas na última semana",
  "Quais transações ocorreram ontem?",
  
  // Filtros por valor
  "Mostre vendas acima de R$ 1000",
  "Liste transações entre R$ 100 e R$ 500",
  
  // Filtros por status múltiplos
  "Liste assinaturas com status ACTIVE ou TRIALING",
  "Mostre vendas APPROVED, COMPLETE ou BILLET_PRINTED",
  
  // Paginação
  "Mostre as próximas 50 vendas após a página 2",
  "Liste 100 assinaturas começando do registro 200",
  
  // Ordenação
  "Liste vendas ordenadas por valor decrescente",
  "Mostre assinaturas mais recentes primeiro",
  
  // Combinações complexas
  "Liste vendas aprovadas do produto 1458881 dos últimos 30 dias acima de R$ 500",
  "Mostre assinaturas ativas que vencem este mês ordenadas por data"
]
```

## 📋 ARRAY COMPLETO PARA COPIAR

```javascript
[
  // PRODUTOS
  "Liste todos os produtos da Hotmart",
  "Mostre produtos ativos e pausados com seus IDs",
  
  // ASSINATURAS - Todas operações
  "Liste todas as assinaturas ativas",
  "Mostre o resumo das assinaturas dos últimos 30 dias",
  "Liste transações de assinatura aprovadas hoje",
  "Mostre compras do assinante sub_ABC123",
  "Cancele a assinatura sub_TEST001 sem enviar email",
  "Cancele as assinaturas sub_001, sub_002 e sub_003",
  "Reative a assinatura sub_XYZ789",
  "Reative as assinaturas sub_A1, sub_A2, sub_A3",
  "Altere a data de cobrança da assinatura sub_ABC123 para dia 15",
  
  // VENDAS - Todas operações
  "Quais foram as vendas dos últimos 30 dias?",
  "Mostre as comissões de afiliados do mês atual",
  "Apresente o resumo de vendas com KPIs",
  "Liste todos os participantes das vendas",
  "Mostre o detalhamento de preços das vendas",
  "Solicite reembolso da venda TRX_ABC123",
  
  // CUPONS - Todas operações
  "Crie um cupom NATAL2025 com 25% de desconto para produto 1458881",
  "Liste todos os cupons ativos",
  "Exclua o cupom OLDPROMO",
  
  // ÁREA DE MEMBROS - Todas operações
  "Liste módulos da área automacao-prime",
  "Mostre páginas do módulo MOD_001 em automacao-prime",
  "Quantos alunos tenho na área de membros?",
  "Mostre o progresso do aluno teste@exemplo.com",
  
  // EVENTOS - Todas operações
  "Liste os participantes do evento EVT_12345",
  "Mostre informações detalhadas do evento EVT_SUMMIT2025",
  
  // NEGOCIAÇÃO
  "Gere uma negociação de 3x para o valor de R$ 997",
  
  // CASOS COMPLEXOS
  "Liste vendas aprovadas do produto 1458881 acima de R$ 500 dos últimos 7 dias",
  "Mostre assinaturas ACTIVE ou TRIALING que vencem este mês"
]
```

## 🚀 Como usar no n8n

1. Copie o array completo acima
2. Cole no nó "Example Queries" do workflow
3. Execute o workflow
4. O AI Agent testará TODOS os endpoints automaticamente
5. Verifique os resultados agregados no final

Isso garante que 100% dos endpoints sejam testados via AI Agent! 🎯