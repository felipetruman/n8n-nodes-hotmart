# AI Agent Test Queries - Hotmart Integration

Este documento contém queries de teste para validar a integração do Hotmart com AI Agents no n8n.

## Como Usar

1. Configure o AI Agent no n8n com o modelo de sua preferência
2. Conecte o nó Hotmart como ferramenta disponível
3. Use as queries abaixo para testar diferentes operações

## Queries de Teste por Categoria

### PRODUTOS
- "Liste todos os produtos da Hotmart"
- "Mostre todos os produtos disponíveis com seus status"
- "Quais produtos estão ativos na minha conta?"
- "Liste produtos pausados ou inativos"
- "Mostre produtos em revisão ou rascunho"
- "Mostre produtos ativos e pausados com seus IDs"

### ASSINATURAS (Subscription) - getAll
- "Liste todas as assinaturas"
- "Mostre assinaturas ativas"
- "Quais assinaturas estão canceladas?"
- "Liste assinaturas em trial"
- "Mostre assinaturas vencidas ou atrasadas"
- "Quais assinaturas vencem nos próximos 7 dias?"
- "Liste assinaturas do produto 1458881 em todo o período até hoje"
- "Liste todas as assinaturas ativas e canceladas do produto 1458881"

### Sumário de Assinaturas - getSummary
- "Mostre o resumo das assinaturas ativas do produto Escola de Automação"
- "Qual o sumário de assinaturas dos últimos 30 dias?"
- "Mostre estatísticas de assinaturas deste mês"
- "Qual o resumo de assinaturas por status?"
- "Mostre métricas consolidadas de assinaturas"
- "Mostre o resumo das assinaturas dos últimos 30 dias"

### Transações - getTransactions
- "Liste as transações de assinatura"
- "Mostre transações dos últimos 30 dias"
- "Quais transações foram aprovadas hoje?"
- "Liste transações recusadas ou com erro"
- "Mostre transações de reembolso"
- "Liste transações de assinatura aprovadas hoje"

### Compras de Assinantes - getPurchases
- "Liste as compras do assinante RKZ36WYB"
- "Mostre histórico de compras da assinatura RKZ36WYB"
- "Quais produtos o assinante RKZ36WYB comprou?"
- "Liste todas as transações do subscriber_code RKZ36WYB"
- "Mostre compras do assinante RKZ36WYB"

### Cancelar Assinatura - cancel (COMENTADO - Operação sensível)
```
// "Cancele a assinatura sub_ABC123 sem enviar email"
// "Cancele a assinatura sub_XYZ789 e envie notificação"
// "Realize o cancelamento da assinatura sub_TEST123"
// "Cancele subscription sub_PROD456 imediatamente"
// "Cancele a assinatura sub_TEST001 sem enviar email"
```

### Cancelar Lista - cancelList (COMENTADO - Operação sensível)
```
// "Cancele as assinaturas sub_001, sub_002 e sub_003"
// "Realize cancelamento em massa das assinaturas sub_A1, sub_A2, sub_A3"
// "Cancele a lista de assinaturas: sub_X1, sub_X2, sub_X3, sub_X4"
```

### Reativar Assinatura - reactivate (COMENTADO - Operação sensível)
```
// "Reative a assinatura sub_XYZ789"
// "Reative e cobre a assinatura sub_ABC123"
// "Restaure a assinatura cancelada sub_TEST001"
// "Reative imediatamente a subscription sub_PROD789"
```

### Reativar Lista - reactivateList (COMENTADO - Operação sensível)
```
// "Reative as assinaturas sub_001, sub_002 e sub_003"
// "Reative em massa as subscriptions sub_B1, sub_B2, sub_B3"
// "Restaure a lista de assinaturas: sub_Y1, sub_Y2, sub_Y3"
// "Reative as assinaturas sub_A1, sub_A2, sub_A3"
```

### Alterar Data de Cobrança - changeBillingDate (COMENTADO - Operação sensível)
```
// "Altere a data de cobrança da assinatura sub_ABC123 para dia 15"
// "Mude o dia de vencimento da subscription sub_XYZ789 para dia 1"
// "Troque a data de cobrança de sub_TEST001 para dia 28"
// "Ajuste o vencimento da assinatura sub_PROD456 para dia 10"
```

### VENDAS (Sales)
- "Quais foram as vendas dos últimos 30 dias?"
- "Mostre o histórico completo de vendas"
- "Liste vendas aprovadas desta semana"
- "Quais vendas foram canceladas este mês?"
- "Mostre vendas com status de reembolso"
- "Liste vendas do produto 4168346"
- "Quais vendas foram feitas via boleto?"
- "Liste vendas aprovadas do produto 1355458 acima de R$ 500 dos últimos 7 dias"
- "Mostre vendas entre 01/06/2025 e 11/06/2025"
- "Mostre vendas acima de R$ 1000"
- "Mostre vendas APPROVED, COMPLETE ou BILLET_PRINTED"
- "Liste vendas ordenadas por valor decrescente"
- "Mostre as próximas 50 vendas após a página 2"

### Comissões - getComissoesVendas
- "Mostre as comissões de afiliados do mês atual"
- "Qual o valor de comissões como produtor?"
- "Liste comissões pendentes de pagamento"
- "Mostre comissões de co-produção"
- "Qual o total de comissões dos últimos 90 dias?"

### Resumo de Vendas - getResumoVendas
- "Mostre o resumo de vendas deste mês"
- "Qual o sumário de vendas por produto?"
- "Apresente KPIs de vendas consolidados"
- "Mostre métricas de performance de vendas"
- "Qual o resumo de vendas por forma de pagamento?"
- "Apresente o resumo de vendas com KPIs"

### Participantes - getParticipantesVendas
- "Liste todos os participantes das vendas"
- "Quem são os afiliados das minhas vendas?"
- "Mostre produtores e co-produtores envolvidos"
- "Identifique todos os envolvidos nas vendas deste mês"
- "Liste participantes da venda TRX_123456"

### Detalhamento de Preços - getDetalhamentoPrecos
- "Mostre o detalhamento de preços das vendas"
- "Qual o breakdown de valores da venda HP2231748418?"
- "Detalhe taxas e impostos das vendas de hoje"
- "Mostre valor bruto vs líquido das vendas"
- "Qual a composição de preços das últimas vendas?"

### Reembolso - solicitarReembolso (COMENTADO - Operação sensível)
```
// "Solicite reembolso da venda TRX_ABC123"
// "Processe o reembolso da transação TRX_XYZ789"
// "Reembolse a venda TRX_TEST001 com motivo 'Produto não entregue'"
// "Realize estorno da transaction TRX_PROD456"
```

### CUPONS (Coupon) - create
- "Crie um cupom NATAL2025 com 25% de desconto pra A Fantástica Fábrica de Automações"
- "Gere cupom BLACKFRIDAY com 50% para o produto 4168346"
- "Crie código promocional WELCOME10 com 10% de desconto pra A Fantástica Fábrica de Automações"
- "Adicione cupom ESPECIAL30 com 30% off válido por 7 dias pra A Fantástica Fábrica de Automações"
- "Crie cupom VIP2025 com 40% de desconto limitado a 100 usos pro A Fantástica Fábrica de Automações"
- "Crie um cupom NATAL2025 com 25% de desconto para produto 4168346"

### CUPONS - get
- "Liste todos os cupons do produto 4168346"
- "Mostre cupons ativos disponíveis"
- "Quais cupons estão expirados?"
- "Liste cupons com mais de 20% de desconto"
- "Mostre informações do cupom NATAL2025"
- "Liste todos os cupons ativos"

### CUPONS - delete
- "Exclua o cupom NATAL2025 do produto 4168346"
- "Delete o código promocional BLACKFRIDAY"
- "Remova o cupom ESPECIAL30 do produto 4168346"
- "Apague o cupom de desconto INVALIDO"
- "Exclua o cupom VIP2025"

### ÁREA DE MEMBROS (Club) - Módulos
- "Liste todos os módulos da área de membros desafiode5diasdasiaslucrativas"
- "Mostre módulos disponíveis em desafiode5diasdasiaslucrativas"
- "Quais módulos existem no club desafiode5diasdasiaslucrativas?"
- "Liste a estrutura de módulos da área principal"
- "Liste módulos da área desafiode5diasdasiaslucrativas"

### Páginas
- "Mostre as páginas do módulo Me1MPD0WeY em replayinfinitofantasticafabric"
- "Liste páginas do módulo de introdução em replayinfinitofantasticafabric"
- "Quais páginas tem no módulo Me1MPD0WeY?"
- "Mostre conteúdo do módulo principal"
- "Mostre páginas do módulo Me1MPD0WeY em replayinfinitofantasticafabric"

### Alunos
- "Quantos alunos tenho na área de membros replayinfinitofantasticafabric?"
- "Liste todos os estudantes de replayinfinitofantasticafabric"
- "Mostre alunos ativos em replayinfinitofantasticafabric"
- "Quais alunos acessaram hoje na area de memebros replayinfinitofantasticafabric?"
- "Liste alunos que nunca acessaram na area de membros replayinfinitofantasticafabric"
- "Quantos alunos tenho na área de membros replayinfinitofantasticafabric?"

### Progresso
- "Mostre o progresso do aluno com email bena.estrategista@gmail.com em replayinfinitofantasticafabric"
- "Qual o avanço do estudante V733096D73 em replayinfinitofantasticafabric?"
- "Verifique progresso do aluno com ID V733096D73"
- "Mostre estatísticas de conclusão do user bena.estrategista@gmail.com"
- "Mostre o progresso do aluno bena.estrategista@gmail.com"

### EVENTOS/INGRESSOS (Tickets) - Participantes
- "Liste os participantes do evento Workshop de Automação Inteligente - Evento Demonstrativo"
- "Mostre todos que compraram ingresso para o evento Workshop de Automação Inteligente - Evento Demonstrativo"
- "Quais pessoas confirmaram presença no evento Workshop de Automação Inteligente - Evento Demonstrativo?"
- "Liste participantes com check-in realizado"
- "Mostre lista de presença do evento Workshop de Automação Inteligente - Evento Demonstrativo"

### EVENTOS/INGRESSOS - Informações
- "Mostre informações do evento 5655136"
- "Quais os detalhes do evento Workshop de Automação Inteligente - Evento Demonstrativo?"
- "Apresente dados sobre o evento Workshop de Automação Inteligente - Evento Demonstrativo"
- "Mostre localização e data do evento Workshop de Automação Inteligente - Evento Demonstrativo"
- "Mostre informações detalhadas do evento Workshop de Automação Inteligente - Evento Demonstrativo"

### NEGOCIAÇÃO (Negotiate) (COMENTADO - Operação sensível)
```
// "Gere uma negociação de 3x para o valor de R$ 997"
// "Crie proposta de parcelamento em 6x para R$ 1997"
// "Gere link de pagamento parcelado em 12x de R$ 297"
// "Crie negociação com entrada de R$ 500 + 5x de R$ 200"
```

### CASOS ESPECIAIS E FILTROS
- "Liste assinaturas criadas na última semana"
- "Quais transações ocorreram ontem?"
- "Liste transações entre R$ 100 e R$ 500"
- "Liste assinaturas com status ACTIVE ou TRIALING"
- "Liste 100 assinaturas começando do registro 200"
- "Mostre assinaturas mais recentes primeiro"
- "Mostre assinaturas ACTIVE ou TRIALING que vencem este mês"
- "Mostre assinaturas ativas que vencem este mês ordenadas por data"
- "Liste vendas aprovadas do produto 1355458 dos últimos 30 dias acima de R$ 500"

## Observações

1. **Operações Sensíveis**: Algumas operações estão comentadas por serem destrutivas ou modificarem dados. Use com cuidado em ambiente de produção.

2. **IDs de Exemplo**: Os IDs usados (produtos, assinaturas, etc.) são exemplos e devem ser substituídos por IDs reais do seu ambiente.

3. **Datas**: As queries com datas podem precisar de ajustes para refletir períodos relevantes.

4. **Validação**: Use estas queries para validar que o AI Agent está:
   - Interpretando corretamente as intenções
   - Mapeando para as operações corretas
   - Passando os parâmetros adequados
   - Retornando dados no formato esperado

## Como Testar

1. **Setup Inicial**:
   ```
   - Configure credenciais OAuth2 da Hotmart
   - Adicione o nó Hotmart como ferramenta do AI Agent
   - Configure o modelo de AI de sua preferência
   ```

2. **Execução**:
   ```
   - Copie uma query por vez
   - Cole no campo de input do AI Agent
   - Execute e valide o resultado
   ```

3. **Relatório**:
   ```
   - Documente queries que funcionaram perfeitamente
   - Identifique queries que precisam de ajustes
   - Registre melhorias necessárias
   ```

## Atualização: Junho 2025

Este documento foi criado durante os testes da versão v0.9.3 do n8n-nodes-hotmart.