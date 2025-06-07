# 🎯 Exemplo de Código - Duplo Option Load

## 1. Adicionar no loadOptions.ts

```typescript
// Em nodes/Hotmart/v1/methods/loadOptions.ts

import { format, startOfMonth, endOfMonth, subMonths, subDays, addDays, getQuarter } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export async function getDateRangeOptions(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
  const dateRangeType = this.getCurrentNodeParameter('dateRangeType') as string;
  const now = new Date();
  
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
          description: 'Exatamente 24 horas atrás até agora'
        },
        {
          name: 'Últimas 48 horas',
          value: 'last48Hours',
          description: 'Exatamente 48 horas atrás até agora'
        },
        {
          name: 'Últimos 3 dias',
          value: 'last3Days',
          description: 'Últimos 3 dias completos'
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
          description: '3 meses incluindo hoje'
        },
        {
          name: 'Últimos 180 dias',
          value: 'last180Days',
          description: '6 meses incluindo hoje'
        }
      ];
      
    case 'business':
      const mesAtual = format(now, 'MMMM', { locale: ptBR });
      const mesPassado = format(subMonths(now, 1), 'MMMM', { locale: ptBR });
      const trimestre = getQuarter(now);
      
      return [
        {
          name: `Mês atual (${mesAtual})`,
          value: 'currentMonth',
          description: `01/${format(now, 'MM')} até hoje`
        },
        {
          name: `Mês passado (${mesPassado})`,
          value: 'lastMonth',
          description: `Mês de ${mesPassado} completo`
        },
        {
          name: `Trimestre atual (Q${trimestre})`,
          value: 'currentQuarter',
          description: `Trimestre ${trimestre} - Do início até hoje`
        },
        {
          name: `Trimestre passado (Q${trimestre - 1 || 4})`,
          value: 'lastQuarter',
          description: `Trimestre ${trimestre - 1 || 4} completo`
        },
        {
          name: `Semestre atual`,
          value: 'currentSemester',
          description: now.getMonth() < 6 ? 'Janeiro até hoje' : 'Julho até hoje'
        },
        {
          name: `Ano atual (${now.getFullYear()})`,
          value: 'currentYear',
          description: `01/01 até hoje`
        },
        {
          name: `Ano passado (${now.getFullYear() - 1})`,
          value: 'lastYear',
          description: `Todo o ano de ${now.getFullYear() - 1}`
        }
      ];
      
    case 'special':
      const year = now.getFullYear();
      const lastYear = year - 1;
      
      return [
        {
          name: `🛍️ Black Friday ${lastYear}`,
          value: 'lastBlackFriday',
          description: `Última sexta de novembro + Cyber Monday`
        },
        {
          name: `🎄 Natal ${lastYear}`,
          value: 'lastChristmas',
          description: `15 a 31 de dezembro`
        },
        {
          name: `💕 Dia dos Namorados ${year}`,
          value: 'valentinesDay',
          description: `12 de junho ± 7 dias`
        },
        {
          name: `👩 Dia das Mães ${year}`,
          value: 'mothersDay',
          description: `Segundo domingo de maio ± 7 dias`
        },
        {
          name: `👨 Dia dos Pais ${year}`,
          value: 'fathersDay',
          description: `Segundo domingo de agosto ± 7 dias`
        },
        {
          name: `🎊 Carnaval ${year}`,
          value: 'carnival',
          description: `Período de carnaval`
        },
        {
          name: `📚 Volta às Aulas ${year}`,
          value: 'backToSchool',
          description: `Janeiro e fevereiro`
        }
      ];
      
    case 'comparison':
      return [
        {
          name: 'Mesmo período ano passado',
          value: 'samePeridLastYear',
          description: `Compara com ${now.getFullYear() - 1}`
        },
        {
          name: 'Período anterior',
          value: 'previousPeriod',
          description: 'Período imediatamente anterior'
        },
        {
          name: 'Média dos últimos 3 períodos',
          value: 'average3Periods',
          description: 'Média para comparação'
        },
        {
          name: 'Melhor período histórico',
          value: 'bestPeriod',
          description: 'Comparar com o recorde'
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

## 2. Adicionar nos campos da operação

```typescript
// Em qualquer operation.ts que precise de período

export const description: INodeProperties[] = [
  // ... outros campos ...
  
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
        description: 'Trimestres, semestres, ano fiscal'
      },
      {
        name: 'Datas Especiais',
        value: 'special',
        description: 'Black Friday, Natal, datas comemorativas'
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
    description: 'Escolha o tipo de período para análise',
    displayOptions: {
      show: {
        resource: ['subscription'],
        operation: ['getAll']
      }
    }
  },
  
  {
    displayName: 'Período',
    name: 'dateRange',
    type: 'options',
    typeOptions: {
      loadOptionsMethod: 'getDateRangeOptions',
      loadOptionsDependsOn: ['dateRangeType'], // 🔥 Duplo option load!
    },
    default: '',
    noDataExpression: false,
    description: 'Selecione o período desejado',
    displayOptions: {
      show: {
        resource: ['subscription'],
        operation: ['getAll'],
        dateRangeType: ['quick', 'standard', 'business', 'special', 'comparison']
      }
    }
  },
  
  // Campos para período personalizado
  {
    displayName: 'Data Inicial',
    name: 'customStartDate',
    type: 'dateTime',
    default: '',
    required: true,
    description: 'Data de início do período personalizado',
    displayOptions: {
      show: {
        resource: ['subscription'],
        operation: ['getAll'],
        dateRangeType: ['custom']
      }
    }
  },
  
  {
    displayName: 'Data Final',
    name: 'customEndDate',
    type: 'dateTime',
    default: '',
    required: true,
    description: 'Data de fim do período personalizado',
    displayOptions: {
      show: {
        resource: ['subscription'],
        operation: ['getAll'],
        dateRangeType: ['custom']
      }
    }
  },
  
  // ... outros campos ...
];
```

## 3. Helper para processar as datas

```typescript
// Em helpers/dateRangeHelper.ts

import { 
  startOfDay, endOfDay, subDays, subMonths, 
  startOfMonth, endOfMonth, startOfQuarter, 
  endOfQuarter, startOfYear, endOfYear,
  getQuarter, setMonth, getDay, addDays
} from 'date-fns';

export function getDateRangeFromPreset(
  dateRangeType: string, 
  dateRange: string,
  customStartDate?: string,
  customEndDate?: string
): { start: Date; end: Date } {
  const now = new Date();
  const today = startOfDay(now);
  
  // Período personalizado
  if (dateRangeType === 'custom' && customStartDate && customEndDate) {
    return {
      start: new Date(customStartDate),
      end: new Date(customEndDate)
    };
  }
  
  // Períodos pré-definidos
  switch (dateRange) {
    // Quick
    case 'today':
      return { start: today, end: endOfDay(now) };
      
    case 'yesterday':
      return { 
        start: startOfDay(subDays(now, 1)), 
        end: endOfDay(subDays(now, 1)) 
      };
      
    case 'last24Hours':
      return { 
        start: subDays(now, 1), 
        end: now 
      };
      
    // Standard
    case 'last7Days':
      return { 
        start: startOfDay(subDays(now, 6)), 
        end: now 
      };
      
    case 'last30Days':
      return { 
        start: startOfDay(subDays(now, 29)), 
        end: now 
      };
      
    // Business
    case 'currentMonth':
      return { 
        start: startOfMonth(now), 
        end: now 
      };
      
    case 'lastMonth':
      const lastMonth = subMonths(now, 1);
      return { 
        start: startOfMonth(lastMonth), 
        end: endOfMonth(lastMonth) 
      };
      
    case 'currentQuarter':
      return { 
        start: startOfQuarter(now), 
        end: now 
      };
      
    // Special dates
    case 'lastBlackFriday':
      return getBlackFridayDates(now.getFullYear() - 1);
      
    case 'valentinesDay':
      const valentines = new Date(now.getFullYear(), 5, 12); // 12 de junho
      return {
        start: subDays(valentines, 7),
        end: addDays(valentines, 7)
      };
      
    default:
      // Fallback para últimos 30 dias
      return { 
        start: startOfDay(subDays(now, 29)), 
        end: now 
      };
  }
}

// Função auxiliar para Black Friday
function getBlackFridayDates(year: number) {
  // Black Friday = 4ª sexta-feira de novembro
  let blackFriday: Date;
  let fridays = 0;
  
  for (let day = 1; day <= 30; day++) {
    const date = new Date(year, 10, day); // Mês 10 = novembro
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
    end: addDays(blackFriday!, 3)    // Até Cyber Monday
  };
}
```

## 4. Usar no execute da operação

```typescript
// Em execute() da operação

const dateRangeType = this.getNodeParameter('dateRangeType', i) as string;
const dateRange = this.getNodeParameter('dateRange', i, '') as string;
const customStartDate = this.getNodeParameter('customStartDate', i, '') as string;
const customEndDate = this.getNodeParameter('customEndDate', i, '') as string;

// Obter as datas calculadas
const { start, end } = getDateRangeFromPreset(
  dateRangeType, 
  dateRange,
  customStartDate,
  customEndDate
);

// Adicionar aos filtros da API
const filters = {
  ...otherFilters,
  start_date: start.getTime(), // Timestamp
  end_date: end.getTime()
};
```

## 🎯 Resultado Final

O usuário vê uma interface super limpa e organizada:

1. Escolhe a categoria (rápido, comercial, especial, etc)
2. As opções do segundo dropdown mudam dinamicamente
3. Vê descrições úteis com datas reais
4. Para personalizado, aparecem campos de data

Tudo isso com apenas 2 dropdowns principais! 🚀