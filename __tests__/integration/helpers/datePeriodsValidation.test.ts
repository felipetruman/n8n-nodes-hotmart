import { calculatePeriodDates } from '../../../n8n-hotmart/nodes/Hotmart/v1/helpers/dateUtils';

// Este teste valida todos os períodos de data
describe('Validação de Períodos de Data', () => {
  
  // Lista de todos os períodos que criamos
  const allPeriods = [
    // Períodos básicos
    'last24Hours', 'last48Hours', 'last7Days', 'last2Weeks', 'last30Days',
    'last60Days', 'last90Days', 'last180Days', 'last365Days',
    'today', 'yesterday', 'thisWeek', 'lastWeek',
    'currentMonth', 'lastMonth', 'currentQuarter', 'lastQuarter',
    'currentSemester', 'lastSemester', 'currentYear', 'lastYearComplete',
    
    // Períodos sazonais
    'lastBlackFriday', 'cyberMonday', 'lastChristmas', 'valentinesDay',
    'mothersDay', 'fathersDay', 'easter', 'carnival',
    
    // Períodos de assinatura
    'renewalPeriod', 'renewal30Days', 'churnRisk', 'trialPeriod',
    'recentCancellations', 'newToday', 'activeSubscriptions', 'delayedSubscriptions',
    
    // Análises
    'samePeridLastYear', 'previousPeriod',
    
    // Especial
    'allTime'
  ];

  // Teste individual para cada período
  describe('Teste Individual de Períodos', () => {
    it.each(allPeriods)('deve validar período: %s', async (period) => {
      const dateRange = calculatePeriodDates(period);
      
      // Verificar se o período foi calculado
      if (!dateRange || period.startsWith('_divider_')) {
        return; // Pular divisores
      }

      expect(dateRange).toBeDefined();
      expect(dateRange.startDate).toBeInstanceOf(Date);
      expect(dateRange.endDate).toBeInstanceOf(Date);
      
      // Verificar que startDate <= endDate
      expect(dateRange.startDate.getTime()).toBeLessThanOrEqual(dateRange.endDate.getTime());
      
      console.log(`✓ ${period}: ${dateRange.startDate.toISOString()} até ${dateRange.endDate.toISOString()}`);
    });
  });


  // Teste de validação lógica das datas
  describe('Validação Lógica dos Períodos', () => {
    it('deve garantir que datas passadas estão no passado', () => {
      const now = new Date();
      const periodosPassados = [
        'yesterday', 'lastWeek', 'lastMonth', 'lastQuarter', 
        'lastSemester', 'lastYearComplete', 'lastBlackFriday', 'lastChristmas'
      ];
      
      periodosPassados.forEach(period => {
        const dateRange = calculatePeriodDates(period);
        if (dateRange) {
          expect(dateRange.endDate.getTime()).toBeLessThanOrEqual(now.getTime());
        }
      });
    });

    it('deve garantir que períodos futuros (renovação) estão no futuro', () => {
      const now = new Date();
      const periodosFuturos = ['renewalPeriod', 'renewal30Days', 'churnRisk'];
      
      periodosFuturos.forEach(period => {
        const dateRange = calculatePeriodDates(period);
        if (dateRange) {
          expect(dateRange.startDate.getTime()).toBeGreaterThanOrEqual(now.getTime() - 86400000); // Tolerância de 1 dia
        }
      });
    });

    it('deve calcular corretamente períodos relativos', () => {
      const dateRange30Days = calculatePeriodDates('last30Days');
      const dateRange7Days = calculatePeriodDates('last7Days');
      
      if (dateRange30Days && dateRange7Days) {
        const diff30 = dateRange30Days.endDate.getTime() - dateRange30Days.startDate.getTime();
        const diff7 = dateRange7Days.endDate.getTime() - dateRange7Days.startDate.getTime();
        
        // Verificar que 30 dias é ~4x maior que 7 dias
        expect(diff30).toBeGreaterThan(diff7 * 3.5);
        expect(diff30).toBeLessThan(diff7 * 4.5);
      }
    });
  });
});