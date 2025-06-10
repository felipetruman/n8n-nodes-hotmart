# 📅 Melhorias para Campos de Período - n8n Hotmart

## 🎯 Opções de Período Pré-definidas Adicionais

### 1. **Períodos Comerciais** 💼
```typescript
{
  name: 'Trimestre Atual',
  value: 'currentQuarter',
  description: 'Do início do trimestre atual até hoje'
},
{
  name: 'Trimestre Passado',
  value: 'lastQuarter',
  description: 'Todo o trimestre anterior'
},
{
  name: 'Semestre Atual',
  value: 'currentSemester',
  description: 'Do início do semestre até hoje'
},
{
  name: 'Semestre Passado',
  value: 'lastSemester',
  description: 'Todo o semestre anterior'
},
```

### 2. **Períodos de Vendas** 🛍️
```typescript
{
  name: 'Black Friday (Último)',
  value: 'lastBlackFriday',
  description: 'Período da última Black Friday (Nov)'
},
{
  name: 'Natal (Último)',
  value: 'lastChristmas',
  description: 'Período natalino do ano passado (Dez)'
},
{
  name: 'Cyber Monday',
  value: 'cyberMonday',
  description: 'Período da Cyber Monday'
},
{
  name: 'Dia dos Namorados',
  value: 'valentinesDay',
  description: 'Período do Dia dos Namorados (Jun)'
},
```

### 3. **Períodos Relativos** 📊
```typescript
{
  name: 'Últimas 24 horas',
  value: 'last24Hours',
  description: 'Exatamente 24 horas atrás até agora'
},
{
  name: 'Últimas 48 horas',
  value: 'last48Hours',
  description: 'Exatamente 48 horas atrás até agora'
},
{
  name: 'Últimas 2 semanas',
  value: 'last2Weeks',
  description: '14 dias atrás até hoje'
},
{
  name: 'Últimos 60 dias',
  value: 'last60Days',
  description: '2 meses aproximadamente'
},
{
  name: 'Últimos 180 dias',
  value: 'last180Days',
  description: '6 meses aproximadamente'
},
{
  name: 'Último ano',
  value: 'lastYear',
  description: '365 dias atrás até hoje'
},
{
  name: 'Período Total',
  value: 'allTime',
  description: 'Desde a primeira venda até hoje'
},
```

### 4. **Períodos Fiscais** 📋
```typescript
{
  name: 'Ano Fiscal Atual',
  value: 'currentFiscalYear',
  description: 'Do início do ano fiscal até hoje'
},
{
  name: 'Ano Fiscal Anterior',
  value: 'lastFiscalYear',
  description: 'Todo o ano fiscal anterior'
},
{
  name: 'Período de Declaração IR',
  value: 'taxPeriod',
  description: 'Período para declaração de IR (Mar-Abr)'
},
```

### 5. **Comparações** 📈
```typescript
{
  name: 'Mesmo Período Ano Passado',
  value: 'samePeridLastYear',
  description: 'Compara com o mesmo período do ano anterior'
},
{
  name: 'Período Anterior',
  value: 'previousPeriod',
  description: 'Período anterior ao selecionado'
},
```

## 🚀 Outras Melhorias de UX

### 1. **Agrupamento Visual**
```typescript
{
  displayName: 'Período',
  name: 'dateRange',
  type: 'options',
  options: [
    // Grupo: Períodos Rápidos
    { name: '─── Períodos Rápidos ───', value: 'divider1', disabled: true },
    { name: 'Hoje', value: 'today' },
    { name: 'Ontem', value: 'yesterday' },
    { name: 'Últimos 7 dias', value: 'last7Days' },
    
    // Grupo: Meses
    { name: '─── Meses ───', value: 'divider2', disabled: true },
    { name: 'Mês atual', value: 'currentMonth' },
    { name: 'Mês passado', value: 'lastMonth' },
    
    // Grupo: Períodos Comerciais
    { name: '─── Comercial ───', value: 'divider3', disabled: true },
    { name: 'Trimestre atual', value: 'currentQuarter' },
    { name: 'Ano atual', value: 'currentYear' },
  ]
}
```

### 2. **Atalhos de Teclado**
```typescript
hint: 'Dica: Use H para Hoje, O para Ontem, S para Semana, M para Mês'
```

### 3. **Preview de Datas**
```typescript
{
  name: 'Últimos 30 dias',
  value: 'last30Days',
  description: `${format(subDays(new Date(), 30), 'dd/MM')} até ${format(new Date(), 'dd/MM')}`
}
```

### 4. **Filtros Inteligentes para Assinaturas**
```typescript
{
  name: 'Período de Renovação',
  value: 'renewalPeriod',
  description: 'Próximos 7 dias de renovações'
},
{
  name: 'Período de Churn Risk',
  value: 'churnRisk',
  description: 'Assinaturas vencendo em 30 dias'
},
{
  name: 'Período de Trial',
  value: 'trialPeriod',
  description: 'Assinaturas em período de teste'
},
```

### 5. **Campos Condicionais Inteligentes**
```typescript
// Se selecionar "Personalizado", mostrar:
{
  displayName: 'Tipo de Período',
  name: 'customPeriodType',
  type: 'options',
  options: [
    { name: 'Dias específicos', value: 'specificDays' },
    { name: 'Semanas completas', value: 'fullWeeks' },
    { name: 'Meses completos', value: 'fullMonths' },
    { name: 'Comparar períodos', value: 'comparison' },
  ],
  displayOptions: {
    show: {
      dateRange: ['custom']
    }
  }
}
```

## 🎨 Melhorias Visuais

### 1. **Ícones para Períodos**
```typescript
{
  name: '📅 Hoje',
  value: 'today',
},
{
  name: '📊 Últimos 30 dias',
  value: 'last30Days',
},
{
  name: '💰 Período de Vendas',
  value: 'salesPeriod',
},
```

### 2. **Cores por Categoria**
- Verde: Períodos ativos (hoje, semana atual)
- Azul: Períodos históricos (mês passado, ano passado)
- Laranja: Períodos especiais (Black Friday, Natal)
- Roxo: Períodos de comparação

### 3. **Tooltips Informativos**
```typescript
tooltip: 'Black Friday 2024: 29/11 até 02/12'
```

## 🔧 Implementação Técnica

### Helper para Cálculo de Períodos
```typescript
export function getDateRangeFromPreset(preset: string): { start: Date, end: Date } {
  const now = new Date();
  const today = startOfDay(now);
  
  switch (preset) {
    case 'today':
      return { start: today, end: endOfDay(now) };
    
    case 'yesterday':
      return { 
        start: startOfDay(subDays(now, 1)), 
        end: endOfDay(subDays(now, 1)) 
      };
    
    case 'currentQuarter':
      return { 
        start: startOfQuarter(now), 
        end: now 
      };
    
    case 'lastBlackFriday':
      // Lógica para calcular última Black Friday
      const year = now.getMonth() < 10 ? now.getFullYear() - 1 : now.getFullYear();
      const blackFriday = getLastFridayOfNovember(year);
      return {
        start: subDays(blackFriday, 1),
        end: addDays(blackFriday, 3)
      };
    
    case 'allTime':
      // Desde o Unix epoch (01/01/1970) até hoje
      return {
        start: new Date('1970-01-01T00:00:00Z'),
        end: now
      };
    
    // ... outros casos
  }
}
```

## 📱 Considerações Mobile

Para uso em dispositivos móveis:
1. Botões maiores para períodos mais usados
2. Scroll horizontal para muitas opções
3. Favoritos salvos no localStorage
4. Gestos de swipe para navegar entre períodos

## 🌍 Internacionalização

Considerar diferentes formatos de data e períodos comerciais:
- Brasil: DD/MM/AAAA
- EUA: MM/DD/YYYY
- Feriados locais (Carnaval no Brasil, Thanksgiving nos EUA)

## 💡 Próximos Passos

1. Implementar as opções mais relevantes primeiro
2. Testar com usuários reais
3. Adicionar analytics para ver quais períodos são mais usados
4. Criar presets personalizados por tipo de negócio