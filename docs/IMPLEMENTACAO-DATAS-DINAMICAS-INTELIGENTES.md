# 🎯 Implementação de Datas Dinâmicas Inteligentes

## 🗓️ Como Funciona a Lógica Temporal

### 1. **Conceito de "Última Ocorrência"**

```typescript
function getLastOccurrence(eventType: string): { year: number, dates: DateRange } {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();
  const currentDay = now.getDate();
  
  switch (eventType) {
    case 'blackFriday':
      // Black Friday é sempre em novembro
      // Se já passou novembro, mostra do ano atual
      // Se não, mostra do ano passado
      const blackFridayDate = getBlackFridayDate(currentYear);
      
      if (now > blackFridayDate.end) {
        // Já passou a Black Friday deste ano
        return {
          year: currentYear,
          dates: blackFridayDate
        };
      } else {
        // Ainda não chegou, mostra a do ano passado
        return {
          year: currentYear - 1,
          dates: getBlackFridayDate(currentYear - 1)
        };
      }
      
    case 'christmas':
      // Natal é em dezembro
      if (currentMonth === 0) { // Janeiro
        // Acabou de passar, mostra o recente
        return {
          year: currentYear - 1,
          dates: getChristmasPeriod(currentYear - 1)
        };
      } else {
        // Mostra o último natal que passou
        return {
          year: currentMonth === 11 ? currentYear : currentYear - 1,
          dates: getChristmasPeriod(currentMonth === 11 ? currentYear : currentYear - 1)
        };
      }
      
    case 'valentinesDay':
      // Dia dos Namorados no Brasil: 12 de junho
      if (currentMonth > 5 || (currentMonth === 5 && currentDay > 19)) {
        // Já passou junho+7 dias, mostra deste ano
        return {
          year: currentYear,
          dates: getValentinesPeriod(currentYear)
        };
      } else {
        // Ainda não passou, mostra do ano passado
        return {
          year: currentYear - 1,
          dates: getValentinesPeriod(currentYear - 1)
        };
      }
  }
}
```

### 2. **Implementação do loadOptions com Datas Reais**

```typescript
export async function getDateRangeOptions(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
  const dateRangeType = this.getCurrentNodeParameter('dateRangeType') as string;
  const now = new Date();
  
  if (dateRangeType === 'special') {
    const specialDates: INodePropertyOptions[] = [];
    
    // BLACK FRIDAY
    const blackFriday = getLastOccurrence('blackFriday');
    const bfDates = blackFriday.dates;
    specialDates.push({
      name: `🛍️ Black Friday ${blackFriday.year}`,
      value: 'lastBlackFriday',
      description: `${format(bfDates.start, 'dd/MM/yyyy')} até ${format(bfDates.end, 'dd/MM/yyyy')} (incluindo Cyber Monday)`
    });
    
    // NATAL
    const christmas = getLastOccurrence('christmas');
    const xmasDates = christmas.dates;
    specialDates.push({
      name: `🎄 Natal ${christmas.year}`,
      value: 'lastChristmas',
      description: `${format(xmasDates.start, 'dd/MM/yyyy')} até ${format(xmasDates.end, 'dd/MM/yyyy')}`
    });
    
    // DIA DOS NAMORADOS
    const valentines = getLastOccurrence('valentinesDay');
    const valDates = valentines.dates;
    specialDates.push({
      name: `💕 Dia dos Namorados ${valentines.year}`,
      value: 'lastValentinesDay',
      description: `${format(valDates.start, 'dd/MM/yyyy')} até ${format(valDates.end, 'dd/MM/yyyy')}`
    });
    
    // PRÓXIMAS DATAS (opcional - mostrar o que vem)
    specialDates.push({
      name: '─── Próximas Datas ───',
      value: 'divider',
      disabled: true
    });
    
    // Próxima Black Friday
    const nextBF = getNextOccurrence('blackFriday');
    if (daysBetween(now, nextBF.dates.start) <= 60) { // Só mostra se estiver próxima
      specialDates.push({
        name: `🛍️ Black Friday ${nextBF.year} (em breve)`,
        value: 'nextBlackFriday',
        description: `${format(nextBF.dates.start, 'dd/MM/yyyy')} - em ${daysBetween(now, nextBF.dates.start)} dias`
      });
    }
    
    return specialDates;
  }
  
  // ... outros tipos ...
}
```

### 3. **Funções Auxiliares para Cálculo de Datas**

```typescript
// Calcula a Black Friday de qualquer ano
function getBlackFridayDate(year: number): DateRange {
  // Black Friday = 4ª sexta-feira de novembro
  const november = new Date(year, 10, 1);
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
    start: subDays(blackFriday!, 1), // Começa na quinta
    end: addDays(blackFriday!, 3)    // Vai até Cyber Monday
  };
}

// Dia dos namorados no Brasil
function getValentinesPeriod(year: number): DateRange {
  const valentines = new Date(year, 5, 12); // 12 de junho
  return {
    start: subDays(valentines, 7),
    end: addDays(valentines, 7)
  };
}

// Período de Natal
function getChristmasPeriod(year: number): DateRange {
  return {
    start: new Date(year, 11, 15), // 15 de dezembro
    end: new Date(year, 11, 31)    // 31 de dezembro
  };
}

// Dia das Mães (2º domingo de maio)
function getMothersDay(year: number): DateRange {
  const may = new Date(year, 4, 1);
  let sundays = 0;
  let mothersDay: Date;
  
  for (let day = 1; day <= 31; day++) {
    const date = new Date(year, 4, day);
    if (date.getDay() === 0) { // Domingo
      sundays++;
      if (sundays === 2) {
        mothersDay = date;
        break;
      }
    }
  }
  
  return {
    start: subDays(mothersDay!, 7),
    end: addDays(mothersDay!, 7)
  };
}
```

### 4. **Sistema de Cache Inteligente**

```typescript
// Cache para não recalcular datas toda vez
const dateCache = new Map<string, CachedDate>();

interface CachedDate {
  calculated: Date;
  data: any;
  ttl: number; // minutos
}

function getCachedOrCalculate(key: string, calculator: () => any, ttlMinutes = 60): any {
  const cached = dateCache.get(key);
  const now = new Date();
  
  if (cached && (now.getTime() - cached.calculated.getTime()) < cached.ttl * 60000) {
    return cached.data;
  }
  
  const result = calculator();
  dateCache.set(key, {
    calculated: now,
    data: result,
    ttl: ttlMinutes
  });
  
  return result;
}

// Uso no loadOptions
const blackFriday = getCachedOrCalculate(
  `blackfriday_${currentYear}`,
  () => getLastOccurrence('blackFriday'),
  1440 // Cache por 24 horas
);
```

## 🎯 Exemplos de Como Apareceria

### Em Janeiro 2026:
```
🛍️ Black Friday 2025        (27/11/2025 até 30/11/2025)
🎄 Natal 2025               (15/12/2025 até 31/12/2025)  
💕 Dia dos Namorados 2025   (05/06/2025 até 19/06/2025)
👩 Dia das Mães 2025        (04/05/2025 até 18/05/2025)
```

### Em Dezembro 2026:
```
🛍️ Black Friday 2026        (26/11/2026 até 29/11/2026)
🎄 Natal 2025               (15/12/2025 até 31/12/2025)
💕 Dia dos Namorados 2026   (05/06/2026 até 19/06/2026)
👩 Dia das Mães 2026        (03/05/2026 até 17/05/2026)
─── Próximas Datas ───
🎄 Natal 2026 (em breve)    (em 10 dias)
```

### Em Novembro 2026 (antes da BF):
```
🛍️ Black Friday 2025        (27/11/2025 até 30/11/2025)
🎄 Natal 2025               (15/12/2025 até 31/12/2025)
─── Próximas Datas ───
🛍️ Black Friday 2026        (em 15 dias)
```

## 🚀 Funcionalidades Extras

### 1. **Modo "Smart Suggestions"**
```typescript
// Se estamos perto de uma data especial, sugerir automaticamente
if (daysUntilBlackFriday <= 30) {
  return [
    {
      name: '⚡ SUGESTÃO: Black Friday se aproximando!',
      value: 'suggestion',
      disabled: true
    },
    {
      name: '📊 Comparar com Black Friday passada',
      value: 'compareLastBF',
      description: 'Análise YoY automática'
    },
    {
      name: '📈 Últimos 30 dias (preparação BF)',
      value: 'bfPreparation',
      description: 'Ver tendência pré-Black Friday'
    }
  ];
}
```

### 2. **Períodos Customizados por Indústria**
```typescript
// Detectar tipo de produto e sugerir períodos relevantes
const productType = await detectProductType();

if (productType === 'CURSO_ONLINE') {
  specialDates.push({
    name: '📚 Janeiro (Volta às Aulas)',
    value: 'backToSchool',
    description: 'Alto volume de matrículas'
  });
}

if (productType === 'FITNESS') {
  specialDates.push({
    name: '💪 Janeiro (Resoluções)',
    value: 'newYearResolutions',
    description: 'Pico de assinaturas fitness'
  });
}
```

### 3. **Histórico de Performance**
```typescript
// Mostrar qual foi o melhor período
const bestPeriod = await getBestSalesPeriod();
specialDates.push({
  name: `🏆 Melhor Período (${bestPeriod.name})`,
  value: 'bestPeriod',
  description: `${format(bestPeriod.start, 'dd/MM/yyyy')} - Recorde de vendas`
});
```

## 🌍 Considerações Internacionais

```typescript
// Adaptar para diferentes países
const country = this.getNodeParameter('country', 'BR') as string;

switch (country) {
  case 'BR':
    // Dia dos Namorados em junho
    dates.push(getValentinesDay_BR(year));
    break;
    
  case 'US':
    // Valentine's Day em fevereiro
    dates.push(getValentinesDay_US(year));
    // Thanksgiving
    dates.push(getThanksgiving(year));
    break;
}
```

## 💡 Conclusão

Com essa implementação:
- ✅ Sempre mostra datas corretas e atualizadas
- ✅ Calcula dinamicamente baseado no ano atual
- ✅ Mostra a "última ocorrência" que faz sentido
- ✅ Pode sugerir próximas datas importantes
- ✅ Cache inteligente para performance
- ✅ Adaptável para diferentes mercados

Tudo calculado em tempo real! 🚀