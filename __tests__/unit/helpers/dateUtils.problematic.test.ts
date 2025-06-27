import { calculatePeriodDates } from '../../../n8n-hotmart/nodes/Hotmart/v1/helpers/dateUtils';

describe('Datas Problemáticas - Correções', () => {
  describe('Natal', () => {
    it('deve retornar Natal de 2024 quando estamos em junho/2025', () => {
      jest.useFakeTimers();
      jest.setSystemTime(new Date('2025-06-11T16:00:00Z'));
      
      const result = calculatePeriodDates('lastChristmas');
      expect(result).toBeDefined();
      expect(result!.startDate.toISOString().split('T')[0]).toBe('2024-12-15');
      expect(result!.endDate.toISOString().split('T')[0]).toBe('2024-12-31');
      
      jest.useRealTimers();
    });

    it('deve retornar Natal de 2025 quando estamos em dezembro/2025', () => {
      jest.useFakeTimers();
      jest.setSystemTime(new Date('2025-12-20T16:00:00Z'));
      
      const result = calculatePeriodDates('lastChristmas');
      expect(result).toBeDefined();
      expect(result!.startDate.toISOString().split('T')[0]).toBe('2025-12-15');
      expect(result!.endDate.toISOString().split('T')[0]).toBe('2025-12-31');
      
      jest.useRealTimers();
    });
  });

  describe('Dia dos Namorados', () => {
    it('deve retornar 2024 quando estamos antes de junho/2025', () => {
      jest.useFakeTimers();
      jest.setSystemTime(new Date('2025-05-01T16:00:00Z'));
      
      const result = calculatePeriodDates('valentinesDay');
      expect(result).toBeDefined();
      expect(result!.startDate.toISOString().split('T')[0]).toBe('2024-06-05');
      expect(result!.endDate.toISOString().split('T')[0]).toBe('2024-06-12');
      
      jest.useRealTimers();
    });

    it('deve retornar 2025 quando já passou junho/2025', () => {
      jest.useFakeTimers();
      jest.setSystemTime(new Date('2025-07-01T16:00:00Z'));
      
      const result = calculatePeriodDates('valentinesDay');
      expect(result).toBeDefined();
      expect(result!.startDate.toISOString().split('T')[0]).toBe('2025-06-05');
      expect(result!.endDate.toISOString().split('T')[0]).toBe('2025-06-12');
      
      jest.useRealTimers();
    });
  });

  describe('Black Friday', () => {
    it('deve calcular corretamente a 4ª sexta-feira de novembro', () => {
      jest.useFakeTimers();
      
      // Testar vários anos
      const testCases = [
        { year: '2024-06-01', expectedThursday: '2023-11-23' }, // Em 2024, olha 2023
        { year: '2024-12-01', expectedThursday: '2024-11-21' }, // Em dez/2024, olha nov/2024
        { year: '2025-06-01', expectedThursday: '2024-11-21' }, // Em 2025, olha 2024
      ];
      
      testCases.forEach(({ year, expectedThursday }) => {
        jest.setSystemTime(new Date(`${year}T16:00:00Z`));
        
        const result = calculatePeriodDates('lastBlackFriday');
        expect(result).toBeDefined();
        
        // Comparar apenas a data, sem o horário
        expect(result!.startDate.toISOString().split('T')[0]).toBe(expectedThursday);
      });
      
      jest.useRealTimers();
    });
  });

  describe('Dia das Mães (2º domingo de maio)', () => {
    it('deve calcular corretamente o 2º domingo de maio', () => {
      jest.useFakeTimers();
      jest.setSystemTime(new Date('2025-04-01T16:00:00Z'));
      
      const result = calculatePeriodDates('mothersDay');
      expect(result).toBeDefined();
      
      // Em abril de 2025, ainda não passou o dia das mães, então deve retornar 2024
      expect(result!.endDate.toISOString().split('T')[0]).toBe('2024-05-12');
      expect(result!.startDate.toISOString().split('T')[0]).toBe('2024-05-05'); // Uma semana antes
      
      jest.useRealTimers();
    });
  });

  describe('Validação de timestamps para API', () => {
    it('todos os períodos devem gerar timestamps válidos', () => {
      const periods = [
        'last30Days', 'lastMonth', 'currentQuarter', 'lastBlackFriday',
        'lastChristmas', 'valentinesDay', 'mothersDay', 'fathersDay'
      ];
      
      periods.forEach(period => {
        const result = calculatePeriodDates(period);
        if (result) {
          // Verificar que são números válidos
          const startTimestamp = result.startDate.getTime();
          const endTimestamp = result.endDate.getTime();
          
          expect(typeof startTimestamp).toBe('number');
          expect(typeof endTimestamp).toBe('number');
          expect(startTimestamp).toBeGreaterThan(0);
          expect(endTimestamp).toBeGreaterThan(0);
          expect(endTimestamp).toBeGreaterThanOrEqual(startTimestamp);
          
          // Verificar que não são NaN
          expect(isNaN(startTimestamp)).toBe(false);
          expect(isNaN(endTimestamp)).toBe(false);
        }
      });
    });
  });
});