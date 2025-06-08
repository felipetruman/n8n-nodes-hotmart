# Relatório de Conformidade com Diretrizes UX do n8n

## Resumo Executivo

Este relatório identifica todas as não-conformidades encontradas nos arquivos de operação do projeto n8n-hotmart em relação às diretrizes oficiais de UX do n8n. Foram analisados 27 arquivos de operação e identificados **múltiplos problemas** que devem ser corrigidos.

## Problemas Identificados por Categoria

### 1. DisplayNames não estão em Title Case ❌

#### club/getAll.operation.ts
- **Linha 44**: `displayName: 'Subdomínio'` → Deveria ser `'Subdomain'` (em inglês)
- **Linha 64**: `displayName: 'Filtros'` → Deveria ser `'Filters'`
- **Linha 78**: `displayName: 'E-mail do Aluno'` → Deveria ser `'Student Email'`

#### club/getModules.operation.ts
- **Linha 6**: `displayName: 'Subdomínio'` → Deveria ser `'Subdomain'`
- **Linha 22**: `displayName: 'Módulos Extras'` → Deveria ser `'Extra Modules'`

#### club/getPages.operation.ts
- **Linha 9**: `displayName: 'Subdomínio'` → Deveria ser `'Subdomain'`
- **Linha 26**: `displayName: 'Filtrar por Produto'` → Deveria ser `'Filter by Product'`
- **Linha 56**: `displayName: 'Produto'` → Deveria ser `'Product'`
- **Linha 74**: `displayName: 'ID do Produto'` → Deveria ser `'Product ID'`
- **Linha 90**: `displayName: 'ID do Módulo'` → Deveria ser `'Module ID'`

#### club/getProgress.operation.ts
- **Linha 6**: `displayName: 'Subdomínio'` → Deveria ser `'Subdomain'`
- **Linha 22**: `displayName: 'ID do Aluno'` → Deveria ser `'Student ID'`

#### coupon/create.operation.ts
- **Linha 11**: `displayName: 'Produto'` → Deveria ser `'Product'`
- **Linha 39**: `displayName: 'Produto'` → Deveria ser `'Product'`
- **Linha 60**: `displayName: 'ID do Produto'` → Deveria ser `'Product ID'`
- **Linha 82**: `displayName: 'Código do Cupom'` → Deveria ser `'Coupon Code'`
- **Linha 98**: `displayName: 'Percentual de Desconto (%)'` → Deveria ser `'Discount Percentage (%)'`
- **Linha 120**: `displayName: 'Opções Adicionais'` → Deveria ser `'Additional Options'`
- **Linha 134**: `displayName: 'Data de Início'` → Deveria ser `'Start Date'`
- **Linha 141**: `displayName: 'Data de Término'` → Deveria ser `'End Date'`
- **Linha 150**: `displayName: 'ID do Afiliado'` → Deveria ser `'Affiliate ID'`
- **Linha 159**: `displayName: 'IDs das Ofertas'` → Deveria ser `'Offer IDs'`

#### coupon/delete.operation.ts
- **Linha 9**: `displayName: 'Filtrar por Produto'` → Deveria ser `'Filter by Product'`
- **Linha 36**: `displayName: 'Produto'` → Deveria ser `'Product'`
- **Linha 58**: `displayName: 'ID do Produto'` → Deveria ser `'Product ID'`
- **Linha 82**: `displayName: 'Filtrar por Cupom'` → Deveria ser `'Filter by Coupon'`
- **Linha 110**: `displayName: 'Cupom'` → Deveria ser `'Coupon'`
- **Linha 132**: `displayName: 'ID do Cupom'` → Deveria ser `'Coupon ID'`

#### product/getAll.operation.ts
- **Linha 69**: `displayName: 'Filtrar por Produto'` → Deveria ser `'Filter by Product'`
- **Linha 101**: `displayName: 'Produto'` → Deveria ser `'Product'`
- **Linha 121**: `displayName: 'ID do Produto'` → Deveria ser `'Product ID'`
- **Linha 144**: `displayName: 'Filtrar por Status'` → Deveria ser `'Filter by Status'`
- **Linha 175**: `displayName: 'Status'` → Deveria ser `'Status'` (correto, mas deveria ser consistente)
- **Linha 194**: `displayName: 'Status Manual'` → Deveria ser `'Manual Status'`
- **Linha 216**: `displayName: 'Filtrar por Formato'` → Deveria ser `'Filter by Format'`
- **Linha 249**: `displayName: 'Formato'` → Deveria ser `'Format'`
- **Linha 267**: `displayName: 'Formato Manual'` → Deveria ser `'Manual Format'`

#### sales/getHistoricoVendas.operation.ts
- **Linha 68**: `displayName: 'Filtrar por Produto'` → Deveria ser `'Filter by Product'`
- **Linha 100**: `displayName: 'Produto'` → Deveria ser `'Product'`
- **Linha 120**: `displayName: 'ID do Produto'` → Deveria ser `'Product ID'`
- **Linha 143**: `displayName: 'Filtrar por Status da Transação'` → Deveria ser `'Filter by Transaction Status'`
- **Linha 175**: `displayName: 'Status da Transação'` → Deveria ser `'Transaction Status'`
- **Linha 194**: `displayName: 'Status da Transação Manual'` → Deveria ser `'Manual Transaction Status'`
- **Linha 216**: `displayName: 'Filtrar por Tipo de Pagamento'` → Deveria ser `'Filter by Payment Type'`
- **Linha 248**: `displayName: 'Tipo de Pagamento'` → Deveria ser `'Payment Type'`
- **Linha 266**: `displayName: 'Código do Tipo de Pagamento'` → Deveria ser `'Payment Type Code'`
- **Linha 288**: `displayName: 'Filtrar por Comissionado Como'` → Deveria ser `'Filter by Commission As'`
- **Linha 321**: `displayName: 'Comissionado como'` → Deveria ser `'Commission As'`
- **Linha 339**: `displayName: 'Código do Papel na Venda'` → Deveria ser `'Sales Role Code'`
- **Linha 361**: `displayName: 'Filtros'` → Deveria ser `'Filters'`
- **Linha 377**: `displayName: 'Período'` → Deveria ser `'Period'`
- **Linha 390**: `displayName: 'Data Inicial'` → Deveria ser `'Start Date'`
- **Linha 399**: `displayName: 'Data Final'` → Deveria ser `'End Date'`
- **Linha 408**: `displayName: 'Origem da Venda (SRC)'` → Deveria ser `'Sales Source (SRC)'`
- **Linha 417**: `displayName: 'Código da Transação'` → Deveria ser `'Transaction Code'`
- **Linha 426**: `displayName: 'Nome do Comprador'` → Deveria ser `'Buyer Name'`
- **Linha 438**: `displayName: 'E-mail do Comprador'` → Deveria ser `'Buyer Email'`
- **Linha 452**: `displayName: 'Código da Oferta'` → Deveria ser `'Offer Code'`

#### subscription/getAll.operation.ts
- **Linha 74**: `displayName: 'Filtrar por Produto'` → Deveria ser `'Filter by Product'`
- **Linha 107**: `displayName: 'Produto'` → Deveria ser `'Product'`
- **Linha 129**: `displayName: 'ID do Produto'` → Deveria ser `'Product ID'`
- **Linha 151**: `displayName: 'Filtrar por Status da Assinatura'` → Deveria ser `'Filter by Subscription Status'`
- **Linha 184**: `displayName: 'Status da Assinatura'` → Deveria ser `'Subscription Status'`
- **Linha 203**: `displayName: 'Status da Assinatura (Manual)'` → Deveria ser `'Subscription Status (Manual)'`
- **Linha 221**: `displayName: 'Filtros Adicionais'` → Deveria ser `'Additional Filters'`
- **Linha 236**: `displayName: 'Nome do Plano'` → Deveria ser `'Plan Name'`
- **Linha 270**: `displayName: 'ID do Plano'` → Deveria ser `'Plan ID'`
- **Linha 293**: `displayName: 'Data de Início da Assinatura'` → Deveria ser `'Subscription Start Date'`
- **Linha 340**: `displayName: 'Data Final da Assinatura'` → Deveria ser `'Subscription End Date'`
- **Linha 373**: `displayName: 'Código do Assinante'` → Deveria ser `'Subscriber Code'`
- **Linha 395**: `displayName: 'E-mail do Assinante'` → Deveria ser `'Subscriber Email'`
- **Linha 421**: `displayName: 'Código da Transação'` → Deveria ser `'Transaction Code'`
- **Linha 444**: `displayName: 'Período de Teste'` → Deveria ser `'Trial Period'`
- **Linha 471**: `displayName: 'Data Inicial de Cancelamento'` → Deveria ser `'Cancellation Start Date'`
- **Linha 499**: `displayName: 'Data Final de Cancelamento'` → Deveria ser `'Cancellation End Date'`
- **Linha 515**: `displayName: 'Data da Próxima Cobrança'` → Deveria ser `'Next Charge Date'`
- **Linha 548**: `displayName: 'Data Final da Próxima Cobrança'` → Deveria ser `'Next Charge End Date'`

#### tickets/getAll.operation.ts
- **Linha 34**: `displayName: 'Filtrar por Evento'` → Deveria ser `'Filter by Event'`
- **Linha 62**: `displayName: 'Evento'` → Deveria ser `'Event'`
- **Linha 83**: `displayName: 'ID do Evento'` → Deveria ser `'Event ID'`
- **Linha 107**: `displayName: 'Filtrar por Status do Ingresso'` → Deveria ser `'Filter by Ticket Status'`
- **Linha 139**: `displayName: 'Status do Ingresso'` → Deveria ser `'Ticket Status'`
- **Linha 166**: `displayName: 'Status do Ingresso Manual'` → Deveria ser `'Manual Ticket Status'`
- **Linha 188**: `displayName: 'Filtrar por Tipo de Ingresso'` → Deveria ser `'Filter by Ticket Type'`
- **Linha 221**: `displayName: 'Tipo de Ingresso'` → Deveria ser `'Ticket Type'`
- **Linha 243**: `displayName: 'Tipo de Ingresso Manual'` → Deveria ser `'Manual Ticket Type'`
- **Linha 265**: `displayName: 'Filtrar por Status de Check-in'` → Deveria ser `'Filter by Check-in Status'`
- **Linha 298**: `displayName: 'Status do Check-In'` → Deveria ser `'Check-in Status'`
- **Linha 321**: `displayName: 'Status do Check-In Manual'` → Deveria ser `'Manual Check-in Status'`
- **Linha 342**: `displayName: 'Filtros'` → Deveria ser `'Filters'`
- **Linha 357**: `displayName: 'Email do Comprador'` → Deveria ser `'Buyer Email'`
- **Linha 366**: `displayName: 'Email do Participante'` → Deveria ser `'Participant Email'`
- **Linha 375**: `displayName: 'Última Atualização'` → Deveria ser `'Last Update'`
- **Linha 384**: `displayName: 'ID do Lote'` → Deveria ser `'Batch ID'`
- **Linha 393**: `displayName: 'ID do E-Ticket'` → Deveria ser `'E-Ticket ID'`
- **Linha 402**: `displayName: 'QR Code do Ingresso'` → Deveria ser `'Ticket QR Code'`

### 2. Descriptions não começam com verbo ❌

#### club/getAll.operation.ts
- **Linha 12**: `description: 'Se deseja buscar todos os alunos...'` → Deveria ser `'Search for all students or limit results...'`
- **Linha 22**: `description: 'Quantos alunos retornar...'` → Deveria ser `'Limit how many students to return...'`
- **Linha 33**: `description: 'Limite total de alunos...'` → Deveria ser `'Set the total limit of students...'`
- **Linha 50**: `description: 'Subdomínio da área de membros...'` → Deveria ser `'Enter the member area subdomain...'`
- **Linha 69**: `description: 'Filtros opcionais...'` → Deveria ser `'Apply optional filters...'`
- **Linha 84**: `description: 'E-mail completo do aluno...'` → Deveria ser `'Search by complete student email...'`

#### club/getModules.operation.ts
- **Linha 13**: `description: 'Subdomínio da Área de Membros...'` → Deveria ser `'Enter the member area subdomain...'`
- **Linha 27**: `description: 'Ative para retornar apenas...'` → Deveria ser `'Enable to return only extra modules...'`

#### club/getPages.operation.ts
- **Linha 16**: `description: 'Subdomínio do Club...'` → Deveria ser `'Enter the Club subdomain...'`
- **Linha 29**: `description: 'Como você deseja filtrar...'` → Deveria ser `'Choose how to filter by product'`
- **Linha 64**: `description: 'Selecione o produto...'` → Deveria ser `'Select the product to list pages'`
- **Linha 77**: `description: 'ID completo do produto'` → Deveria ser `'Enter the complete product ID'`
- **Linha 97**: `description: 'ID único do módulo...'` → Deveria ser `'Enter the unique module ID...'`

#### coupon/create.operation.ts
- **Linha 29**: `description: 'Como você deseja identificar...'` → Deveria ser `'Choose how to identify the product'`
- **Linha 48**: `description: 'Selecione o produto...'` → Deveria ser `'Select the product for the coupon'`
- **Linha 67**: `description: 'ID completo do produto'` → Deveria ser `'Enter the complete product ID'`
- **Linha 88**: `description: 'Código único que seus clientes...'` → Deveria ser `'Create a unique code that customers will use...'`
- **Linha 104**: `description: 'Percentual de desconto...'` → Deveria ser `'Set the discount percentage...'`
- **Linha 125**: `description: 'Configure validade...'` → Deveria ser `'Configure validity and exclusivity options...'`

### 3. Placeholders genéricos ou inconsistentes ❌

#### club/getAll.operation.ts
- **Linha 49**: `placeholder: 'minha-area-de-membros'` → Muito específico, deveria ser mais genérico como `'subdomain'`
- **Linha 82**: `placeholder: 'aluno@email.com'` → Deveria ser consistente com outros campos de email: `'email@example.com'`

#### coupon/create.operation.ts
- **Linha 87**: `placeholder: 'PROMO2024, DESCONTO20, BLACKFRIDAY'` → Múltiplos exemplos confundem, use apenas um: `'PROMO2024'`
- **Linha 103**: `placeholder: '10, 20, 50'` → Múltiplos valores confundem, use apenas um: `'10'`
- **Linha 154**: `placeholder: 'ABC123DEF456'` → Muito específico, use formato mais claro: `'affiliate-id'`
- **Linha 163**: `placeholder: 'offer_123, offer_456, offer_789'` → Múltiplos exemplos, use apenas um: `'offer_123'`

#### sales/getHistoricoVendas.operation.ts
- **Linha 412**: `placeholder: 'nome_da_campanha'` → Deveria ser em inglês: `'campaign_name'`
- **Linha 429**: `placeholder: 'João Silva'` → Deveria ser genérico em inglês: `'John Doe'`
- **Linha 444**: `placeholder: 'cliente@exemplo.com'` → Deveria ser consistente: `'email@example.com'`

### 4. Uso inconsistente de emojis ❌

#### product/getAll.operation.ts
- **Linha 31**: `description: '⚡ Retornar TODOS os produtos...'` → Remover emoji
- **Linha 32**: `hint: '🔄 Com esta opção ativada...'` → Remover emoji

#### coupon/delete.operation.ts
- **Linha 140**: `hint: '⚠️ Verifique o ID antes de excluir...'` → Remover emoji

### 5. Hints ausentes onde seriam úteis ❌

Muitos campos complexos não têm hints para ajudar o usuário:

#### club/getAll.operation.ts
- Campo `filters` (linha 64) não tem hint explicando como usar os filtros

#### coupon/create.operation.ts
- Campo `discount` (linha 98) poderia ter hint sobre valores aceitos
- Campo `code` (linha 82) poderia ter hint sobre caracteres aceitos

### 6. Jargão técnico sem explicação ❌

#### club/getAll.operation.ts
- **Linha 59**: `validationRegex: '^[a-z0-9-]+$'` → validationMessage não explica claramente o formato

#### product/getAll.operation.ts
- **Linha 210**: `validationRegex: '^[A-Z_]+$'` → Mensagem poderia ser mais clara sobre formato esperado

#### sales/getHistoricoVendas.operation.ts
- **Linha 408**: `'Origem da Venda (SRC)'` → Termo técnico 'SRC' não explicado adequadamente

### 7. Mensagens de validação pouco claras ❌

#### coupon/create.operation.ts
- **Linha 78**: `validationMessage: "Formato inválido. Use apenas números (ex: 1234567)"` → Poderia ser mais específico: `'Product ID must contain only numbers, like 1234567'`

#### product/getAll.operation.ts
- **Linha 138**: `validationMessage: "Formato inválido. Use apenas números (ex: 1234567)"` → Repetitivo e em português

### 8. Padrão de nomenclatura inconsistente ❌

Os campos alternam entre padrões diferentes:
- Alguns usam `product_id`, outros `productId`
- Alguns usam `Manual` no final (ex: `productIdManual`), outros no início
- Mistura de snake_case e camelCase nos nomes internos

### 9. Falta de padrão na estrutura de opções ❌

Algumas opções têm 3 níveis (all, list, manual), outras têm apenas 2, sem consistência clara sobre quando usar cada padrão.

### 10. Valores default inconsistentes ❌

- Alguns campos de filtro têm `default: 'all'`
- Outros têm `default: ''`
- Sem padrão claro sobre quando usar cada um

## Recomendações de Correção

### 1. Padronizar todos os textos em inglês
- Converter todos os displayNames, descriptions, placeholders e hints para inglês
- Seguir padrão Title Case para displayNames
- Começar descriptions com verbos no imperativo

### 2. Remover todos os emojis
- Limpar qualquer emoji de descriptions, hints ou placeholders

### 3. Adicionar hints úteis
- Todo campo complexo deve ter hint
- Hints devem dar exemplos práticos
- Evitar repetir a description no hint

### 4. Simplificar placeholders
- Um único exemplo por campo
- Usar formatos genéricos em inglês
- Manter consistência (ex: sempre `email@example.com` para emails)

### 5. Melhorar mensagens de validação
- Sempre em inglês
- Explicar claramente o formato esperado
- Dar exemplo do formato correto

### 6. Padronizar estrutura de campos
- Decidir entre padrão 2 níveis ou 3 níveis e aplicar consistentemente
- Usar mesma nomenclatura para campos similares
- Manter consistência de defaults

## Conclusão

O projeto possui **múltiplas violações graves** das diretrizes de UX do n8n. É necessária uma refatoração completa de todos os arquivos de operação para:

1. Traduzir tudo para inglês
2. Aplicar Title Case nos displayNames
3. Reescrever descriptions começando com verbos
4. Remover emojis
5. Padronizar placeholders
6. Adicionar hints úteis
7. Melhorar mensagens de validação

Essa refatoração é **crítica** para a certificação e publicação oficial do node na comunidade n8n.