# Relatório Completo - Campos de Data no n8n-nodes-hotmart

## Resumo Executivo

Este relatório lista TODOS os campos de data (type: 'dateTime' ou campos com 'date' no name) encontrados em todos os arquivos de operações do projeto n8n-nodes-hotmart.

Total de arquivos analisados: 27
Total de campos de data encontrados: 23 campos em 10 arquivos

## Campos de Data por Arquivo

### 1. sales/getHistoricoVendas.operation.ts

#### Campo: Data Inicial (linha 389-396)
```typescript
{
  displayName: 'Data Inicial',
  name: 'startDate',
  type: 'dateTime',
  default: '',
  description: 'Data inicial do período de vendas (formato: YYYY-MM-DD)',
  hint: 'IMPORTANTE: Este endpoint exige datas em milliseconds. O n8n converterá automaticamente qualquer formato inserido. Deixe vazio para buscar desde o início.',
}
```

#### Campo: Data Final (linha 398-405)
```typescript
{
  displayName: 'Data Final',
  name: 'endDate',
  type: 'dateTime',
  default: '',
  description: 'Data final do período de vendas (formato: YYYY-MM-DD)',
  hint: 'IMPORTANTE: Este endpoint exige datas em milliseconds. O n8n converterá automaticamente qualquer formato inserido. Deixe vazio para buscar até hoje.',
}
```

### 2. sales/getResumoVendas.operation.ts

#### Campo: Data Inicial (linha 298-305)
```typescript
{
  displayName: 'Data Inicial',
  name: 'startDate',
  type: 'dateTime',
  default: '',
  description: 'Data inicial para análise de métricas. Formato: YYYY-MM-DD',
  hint: 'Defina períodos para comparação de resultados',
}
```

#### Campo: Data Final (linha 307-314)
```typescript
{
  displayName: 'Data Final',
  name: 'endDate',
  type: 'dateTime',
  default: '',
  description: 'Data final para análise de métricas. Formato: YYYY-MM-DD',
  hint: 'Compare diferentes períodos de vendas',
}
```

### 3. sales/getComissoesVendas.operation.ts

#### Campo: Data Inicial (linha 299-306)
```typescript
{
  displayName: 'Data Inicial',
  name: 'startDate',
  type: 'dateTime',
  default: '',
  description: 'Data inicial do período de comissões (formato: YYYY-MM-DD)',
  hint: 'Deixe vazio para buscar desde o início',
}
```

#### Campo: Data Final (linha 308-315)
```typescript
{
  displayName: 'Data Final',
  name: 'endDate',
  type: 'dateTime',
  default: '',
  description: 'Data final do período de comissões (formato: YYYY-MM-DD)',
  hint: 'Deixe vazio para buscar até hoje',
}
```

### 4. sales/getParticipantesVendas.operation.ts

#### Campo: Data Inicial (linha 299-306)
```typescript
{
  displayName: 'Data Inicial',
  name: 'startDate',
  type: 'dateTime',
  default: '',
  description: 'Data inicial do período de análise (formato: YYYY-MM-DD)',
  hint: 'Analise performance de afiliados por período',
}
```

#### Campo: Data Final (linha 308-315)
```typescript
{
  displayName: 'Data Final',
  name: 'endDate',
  type: 'dateTime',
  default: '',
  description: 'Data final do período de análise (formato: YYYY-MM-DD)',
  hint: 'Compare períodos para identificar melhores afiliados',
}
```

### 5. sales/getDetalhamentoPrecos.operation.ts

#### Campo: Data Inicial (linha 298-305)
```typescript
{
  displayName: 'Data Inicial',
  name: 'startDate',
  type: 'dateTime',
  default: '',
  description: 'Data inicial do período de análise (formato: YYYY-MM-DD)',
  hint: 'Útil para análise de evolução de custos',
}
```

#### Campo: Data Final (linha 307-314)
```typescript
{
  displayName: 'Data Final',
  name: 'endDate',
  type: 'dateTime',
  default: '',
  description: 'Data final do período de análise (formato: YYYY-MM-DD)',
  hint: 'Compare períodos para identificar tendências',
}
```

### 6. subscription/getAll.operation.ts

#### Campo: Data de Início da Assinatura (linha 292-298)
```typescript
{
  displayName: 'Data de Início da Assinatura',
  name: 'accessionDate',
  type: 'dateTime',
  default: '',
  description: 'Data a partir da qual filtrar assinaturas criadas. Formato: YYYY-MM-DD',
  hint: 'Campo funciona corretamente. Busca assinaturas criadas a partir desta data (inclusive). A data será automaticamente convertida para milliseconds.',
}
```

#### Campo: Data Final da Assinatura (linha 340-346)
```typescript
{
  displayName: 'Data Final da Assinatura',
  name: 'endAccessionDate',
  type: 'dateTime',
  default: '',
  description: 'Data até a qual filtrar assinaturas criadas. Formato: YYYY-MM-DD',
  hint: 'Campo funciona corretamente. Busca assinaturas criadas até esta data (inclusive). A data será automaticamente convertida para milliseconds.',
}
```

#### Campo: Data Inicial de Cancelamento (linha 471-477)
```typescript
{
  displayName: 'Data Inicial de Cancelamento',
  name: 'cancelationDate',
  type: 'dateTime',
  default: '',
  description: 'Data a partir da qual filtrar assinaturas canceladas. Formato: YYYY-MM-DD',
  hint: 'Campo funciona corretamente. Busca assinaturas canceladas a partir desta data. A data será automaticamente convertida para milliseconds.',
}
```

#### Campo: Data Final de Cancelamento (linha 498-504)
```typescript
{
  displayName: 'Data Final de Cancelamento',
  name: 'endCancelationDate',
  type: 'dateTime',
  default: '',
  description: 'Data até a qual filtrar assinaturas canceladas. Formato: YYYY-MM-DD',
  hint: 'Campo funciona corretamente. Busca assinaturas canceladas até esta data. A data será automaticamente convertida para milliseconds.',
}
```

#### Campo: Data da Próxima Cobrança (linha 515-521)
```typescript
{
  displayName: 'Data da Próxima Cobrança',
  name: 'dateNextCharge',
  type: 'dateTime',
  default: '',
  description: 'Data a partir da qual filtrar próximas cobranças. Formato: YYYY-MM-DD',
  hint: 'Útil para identificar assinaturas que serão cobradas em breve',
}
```

#### Campo: Data Final da Próxima Cobrança (linha 547-553)
```typescript
{
  displayName: 'Data Final da Próxima Cobrança',
  name: 'endDateNextCharge',
  type: 'dateTime',
  default: '',
  description: 'Data até a qual filtrar próximas cobranças. Formato: YYYY-MM-DD',
  hint: 'Define o período máximo para buscar próximas cobranças',
}
```

### 7. subscription/getSummary.operation.ts

#### Campo: Data de Início (linha 153-159)
```typescript
{
  displayName: 'Data de Início',
  name: 'accessionDate',
  type: 'dateTime',
  default: '',
  description: 'Data inicial para filtrar assinaturas criadas. Formato: YYYY-MM-DD',
  hint: 'Considera assinaturas criadas a partir desta data',
}
```

#### Campo: Data Final (linha 161-167)
```typescript
{
  displayName: 'Data Final',
  name: 'endAccessionDate',
  type: 'dateTime',
  default: '',
  description: 'Data final para filtrar assinaturas. Formato: YYYY-MM-DD',
  hint: 'Considera assinaturas criadas até esta data',
}
```

#### Campo: Data da Próxima Cobrança (linha 169-175)
```typescript
{
  displayName: 'Data da Próxima Cobrança',
  name: 'dateNextCharge',
  type: 'dateTime',
  default: '',
  description: 'Filtrar por data da próxima cobrança. Formato: YYYY-MM-DD',
  hint: 'Útil para identificar cobranças futuras',
}
```

### 8. subscription/getTransactions.operation.ts

#### Campo: Data Inicial da Transação (linha 593-600)
```typescript
{
  displayName: 'Data Inicial da Transação',
  name: 'transaction_date',
  type: 'dateTime',
  default: '',
  description: 'Data inicial para buscar transações. Formato: YYYY-MM-DD',
  hint: 'Busca transações realizadas a partir desta data',
}
```

#### Campo: Data Final da Transação (linha 602-609)
```typescript
{
  displayName: 'Data Final da Transação',
  name: 'end_transaction_date',
  type: 'dateTime',
  default: '',
  description: 'Data final para buscar transações. Formato: YYYY-MM-DD',
  hint: 'Busca transações realizadas até esta data',
}
```

### 9. coupon/create.operation.ts

#### Campo: Data de Início (linha 134-140)
```typescript
{
  displayName: 'Data de Início',
  name: 'start_date',
  type: 'dateTime',
  default: '',
  description: 'Data e hora em que o cupom começará a ser válido. Deixe vazio para ativar imediatamente',
  hint: 'Útil para campanhas programadas como Black Friday ou lançamentos. O cupom só funcionará a partir desta data',
}
```

#### Campo: Data de Término (linha 142-148)
```typescript
{
  displayName: 'Data de Término',
  name: 'end_date',
  type: 'dateTime',
  default: '',
  description: 'Data e hora em que o cupom expirará e não poderá mais ser usado. Deixe vazio para cupom sem prazo',
  hint: 'Crie senso de urgência definindo uma data limite. Após esta data, o cupom será automaticamente desativado',
}
```

### 10. tickets/getAll.operation.ts

#### Campo: Última Atualização (linha 374-382)
```typescript
{
  displayName: 'Última Atualização',
  name: 'last_update',
  type: 'number',  // NOTA: Este campo não é dateTime, mas aceita datas
  default: '',
  placeholder: '1640995200000',
  description: 'Data da última atualização do ingresso (timestamp em milissegundos)',
  hint: 'ESPECIAL: Este endpoint aceita QUALQUER formato de data! Você pode usar: milliseconds (1704067200000), ISO string (2024-01-01T00:00:00Z), formato BR (01/01/2024) ou formato simples (2024-01-01). O n8n converterá automaticamente.',
}
```

## Padrões Identificados

### 1. Formato Padrão
- Todos os campos `dateTime` usam o formato `YYYY-MM-DD`
- As datas são automaticamente convertidas para milliseconds quando necessário

### 2. Hints Consistentes
- **Sales**: "O n8n converterá automaticamente qualquer formato inserido"
- **Subscription**: "A data será automaticamente convertida para milliseconds"
- **Coupon**: Hints focados no uso prático (campanhas, urgência)
- **Tickets**: Campo especial que aceita múltiplos formatos

### 3. Conversão de Datas
- Maioria usa a função `convertToTimestamp()` do helper `dateUtils.ts`
- Subscription/getTransactions converte inline: `new Date(value).getTime()`
- Tickets/getAll tem tratamento especial para múltiplos formatos

### 4. Campos em Pares
- Quase todos os endpoints têm campos de data inicial e final
- Padrão: `startDate`/`endDate`, `accessionDate`/`endAccessionDate`, etc.

## Observações Importantes

1. **Consistência**: Todos os campos seguem padrão similar de nomenclatura e descrição
2. **Flexibilidade**: Hints deixam claro que o n8n aceita múltiplos formatos e converte automaticamente
3. **Documentação**: Todos os campos têm descriptions e hints claros
4. **Validação**: Nenhum campo de data tem validação de regex (aceita qualquer formato válido)
5. **Caso Especial**: tickets/getAll tem um campo `last_update` type number que aceita datas

## Recomendações

1. Manter a consistência atual nos hints sobre conversão automática
2. Considerar adicionar exemplos de formatos aceitos nos placeholders
3. Documentar claramente que todos os campos aceitam múltiplos formatos de data
4. Para novos campos, seguir o padrão estabelecido de hints informativos