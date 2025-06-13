# 🎯 Implementação de Duplo Option Load - Períodos Inteligentes

## 🔄 Como Funciona o Duplo Option Load

### 1. **Primeiro Nível: Tipo de Período**
```typescript
{
  displayName: 'Tipo de Período',
  name: 'dateRangeType',
  type: 'options',
  options: [
    {
      name: 'Períodos Rápidos',
      value: 'quick',
      description: 'Hoje, ontem, últimos dias'
    },
    {
      name: 'Semanas e Meses',
      value: 'standard',
      description: 'Últimas semanas, meses'
    },
    {
      name: 'Períodos Comerciais',
      value: 'business',
      description: 'Trimestres, semestres, ano'
    },
    {
      name: 'Datas Especiais',
      value: 'special',
      description: 'Black Friday, Natal, etc'
    },
    {
      name: 'Comparações',
      value: 'comparison',
      description: 'Comparar com períodos anteriores'
    },
    {
      name: 'Personalizado',
      value: 'custom',
      description: 'Definir datas específicas'
    }
  ],
  default: 'quick',
  noDataExpression: false,
}
```

### 2. **Segundo Nível: Opções Específicas (com loadOptionsMethod)**
```typescript
{
  displayName: 'Período',
  name: 'dateRange',
  type: 'options',
  typeOptions: {
    loadOptionsMethod: 'getDateRangeOptions',
    loadOptionsDependsOn: ['dateRangeType'], // 🔥 A mágica está aqui!
  },
  default: '',
  noDataExpression: false,
  description: 'Selecione o período desejado',
  displayOptions: {
    show: {
      dateRangeType: ['quick', 'standard', 'business', 'special', 'comparison']
    }
  }
}
```

## 🎨 Implementação do loadOptionsMethod

```typescript
// Em nodes/Hotmart/v1/methods/loadOptions.ts

async getDateRangeOptions(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
  // Pega o valor selecionado no primeiro dropdown
  const dateRangeType = this.getCurrentNodeParameter('dateRangeType') as string;
  
  // Retorna opções diferentes baseadas no tipo selecionado
  switch (dateRangeType) {
    case 'quick':
      return [
        {
          name: 'Hoje',
          value: 'today',
          description: 'Apenas dados de hoje'
        },
        {
          name: 'Ontem',
          value: 'yesterday',
          description: 'Apenas dados de ontem'
        },
        {
          name: 'Últimas 24 horas',
          value: 'last24Hours',
          description: 'Exatamente 24 horas atrás'
        },
        {
          name: 'Últimas 48 horas',
          value: 'last48Hours',
          description: 'Exatamente 48 horas atrás'
        },
        {
          name: 'Últimos 3 dias',
          value: 'last3Days',
          description: 'Do terceiro dia atrás até hoje'
        }
      ];
      
    case 'standard':
      return [
        {
          name: 'Últimos 7 dias',
          value: 'last7Days',
          description: 'Última semana incluindo hoje'
        },
        {
          name: 'Últimas 2 semanas',
          value: 'last14Days',
          description: '14 dias atrás até hoje'
        },
        {
          name: 'Últimos 30 dias',
          value: 'last30Days',
          description: 'Último mês incluindo hoje'
        },
        {
          name: 'Últimos 60 dias',
          value: 'last60Days',
          description: '2 meses aproximadamente'
        },
        {
          name: 'Últimos 90 dias',
          value: 'last90Days',
          description: '3 meses aproximadamente'
        }
      ];
      
    case 'business':
      return [
        {
          name: 'Mês atual',
          value: 'currentMonth',
          description: `${format(startOfMonth(new Date()), 'dd/MM')} até hoje`
        },
        {
          name: 'Mês passado',
          value: 'lastMonth',
          description: `${format(startOfMonth(subMonths(new Date(), 1)), 'dd/MM')} até ${format(endOfMonth(subMonths(new Date(), 1)), 'dd/MM')}`
        },
        {
          name: 'Trimestre atual',
          value: 'currentQuarter',
          description: 'Q' + getQuarter(new Date()) + ' - Do início até hoje'
        },
        {
          name: 'Trimestre passado',
          value: 'lastQuarter',
          description: 'Q' + (getQuarter(new Date()) - 1) + ' - Completo'
        },
        {
          name: 'Ano atual',
          value: 'currentYear',
          description: `01/01/${new Date().getFullYear()} até hoje`
        },
        {
          name: 'Ano passado',
          value: 'lastYear',
          description: `Todo o ano de ${new Date().getFullYear() - 1}`
        }
      ];
      
    case 'special':
      const currentYear = new Date().getFullYear();
      return [
        {
          name: '🛍️ Black Friday ' + (currentYear - 1),
          value: 'lastBlackFriday',
          description: 'Última Black Friday (incluindo Cyber Monday)'
        },
        {
          name: '🎄 Natal ' + (currentYear - 1),
          value: 'lastChristmas',
          description: 'Período natalino (15-31 Dez)'
        },
        {
          name: '💕 Dia dos Namorados',
          value: 'valentinesDay',
          description: '12 de Junho ± 7 dias'
        },
        {
          name: '👩 Dia das Mães',
          value: 'mothersDay',
          description: 'Segundo domingo de Maio ± 7 dias'
        },
        {
          name: '🎊 Carnaval',
          value: 'carnival',
          description: 'Período de Carnaval'
        }
      ];
      
    case 'comparison':
      return [
        {
          name: 'Mesmo período ano passado',
          value: 'samePeridLastYear',
          description: 'Compara com o mesmo período de ' + (currentYear - 1)
        },
        {
          name: 'Período anterior',
          value: 'previousPeriod',
          description: 'Período imediatamente anterior ao selecionado'
        },
        {
          name: 'Comparar meses',
          value: 'monthComparison',
          description: 'Comparar dois meses específicos'
        },
        {
          name: 'YoY (Year over Year)',
          value: 'yearOverYear',
          description: 'Comparação ano a ano'
        }
      ];
      
    default:
      return [];
  }
}
```

## 🚀 Exemplo de UX Completa

### Fluxo do Usuário:

1. **Primeiro, escolhe o tipo:**
   ```
   Tipo de Período: [Períodos Rápidos ▼]
   ```

2. **Depois, as opções mudam dinamicamente:**
   ```
   Período: [Hoje ▼]
            Ontem
            Últimas 24 horas
            Últimas 48 horas
            Últimos 3 dias
   ```

3. **Se mudar para "Datas Especiais":**
   ```
   Tipo de Período: [Datas Especiais ▼]
   Período: [🛍️ Black Friday 2024 ▼]
            🎄 Natal 2024
            💕 Dia dos Namorados
            👩 Dia das Mães
   ```

## 🎯 Vantagens do Duplo Option Load

1. **Organização**: Categorias claras sem poluir a UI
2. **Performance**: Carrega apenas opções relevantes
3. **Escalabilidade**: Fácil adicionar novas categorias
4. **UX Limpa**: Usuário não vê 50 opções de uma vez
5. **Contextual**: Descrições dinâmicas com datas reais

## 🔧 Implementação Adicional

### Helper para Calcular Períodos Especiais
```typescript
// helpers/specialDates.ts
export function getBlackFridayDates(year: number) {
  // Black Friday é sempre a 4ª sexta de Novembro
  const november = new Date(year, 10, 1); // Mês 10 = Novembro
  let fridays = 0;
  let blackFriday: Date;
  
  for (let day = 1; day <= 30; day++) {
    const date = new Date(year, 10, day);
    if (date.getDay() === 5) { // Sexta-feira
      fridays++;
      if (fridays === 4) {
        blackFriday = date;
        break;
      }
    }
  }
  
  return {
    start: subDays(blackFriday!, 1), // Quinta
    end: addDays(blackFriday!, 3)    // Até Segunda (Cyber Monday)
  };
}

export function getValentinesDayDates(year: number) {
  // Dia dos Namorados no Brasil: 12 de Junho
  const valentines = new Date(year, 5, 12); // Mês 5 = Junho
  
  return {
    start: subDays(valentines, 7),
    end: addDays(valentines, 7)
  };
}
```

### Campos Condicionais para Personalizado
```typescript
// Quando seleciona "Personalizado"
{
  displayName: 'Data Inicial',
  name: 'startDate',
  type: 'dateTime',
  default: '',
  description: 'Data de início do período',
  displayOptions: {
    show: {
      dateRangeType: ['custom']
    }
  }
},
{
  displayName: 'Data Final',
  name: 'endDate',
  type: 'dateTime',
  default: '',
  description: 'Data de fim do período',
  displayOptions: {
    show: {
      dateRangeType: ['custom']
    }
  }
}
```

## 💡 Melhorias Futuras

1. **Favoritos**: Salvar períodos mais usados
2. **Presets por Indústria**: E-commerce, SaaS, Cursos
3. **Sugestões Inteligentes**: Baseadas no uso anterior
4. **Preview Visual**: Calendário mostrando o período
5. **Múltiplos Períodos**: Comparar 3+ períodos

## 🎨 Preview Visual da Implementação

```
┌─────────────────────────────────────┐
│ Tipo de Período                    │
│ [Datas Especiais         ▼]         │
│                                     │
│ Período                             │
│ [🛍️ Black Friday 2024    ▼]         │
│  └─ 29/11 até 02/12                 │
│                                     │
│ ☑️ Incluir comparação ano anterior   │
└─────────────────────────────────────┘
```

Isso tornaria a experiência MUITO mais rica e profissional! 🚀