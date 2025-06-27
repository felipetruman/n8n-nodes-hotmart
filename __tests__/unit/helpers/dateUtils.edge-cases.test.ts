import { calculatePeriodDates } from '../../../n8n-hotmart/nodes/Hotmart/v1/helpers/dateUtils';

describe('dateUtils - Edge Cases Coverage', () => {
  describe('calculatePeriodDates - casos não cobertos', () => {
    beforeEach(() => {
      // Mock da data atual para ter resultados consistentes
      jest.useFakeTimers();
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    it('deve calcular lastQuarter quando está no Q1 (linha 261-262)', () => {
      // Configurar data para janeiro (Q1)
      const januaryDate = new Date(2024, 0, 15); // 15 de janeiro de 2024
      jest.setSystemTime(januaryDate);

      const result = calculatePeriodDates('lastQuarter');
      
      expect(result).toBeDefined();
      if (result) {
        // Should be Q4 of previous year (October-December 2023)
        expect(result.startDate.getFullYear()).toBe(2023);
        expect(result.startDate.getMonth()).toBe(9); // October (month 9)
        expect(result.endDate.getFullYear()).toBe(2023);
        expect(result.endDate.getMonth()).toBe(11); // December (month 11)
      }
    });

    it('deve calcular lastSemester quando está no primeiro semestre (linha 281-282)', () => {
      // Configurar data para março (primeiro semestre)
      const marchDate = new Date(2024, 2, 15); // 15 de março de 2024
      jest.setSystemTime(marchDate);

      const result = calculatePeriodDates('lastSemester');
      
      expect(result).toBeDefined();
      if (result) {
        // Should be second semester of previous year (July-December 2023)
        expect(result.startDate.getFullYear()).toBe(2023);
        expect(result.startDate.getMonth()).toBe(6); // July (month 6)
        expect(result.endDate.getFullYear()).toBe(2023);
        expect(result.endDate.getMonth()).toBe(11); // December (month 11)
      }
    });

    it('deve calcular fathersDay quando já passou este ano (linha 539)', () => {
      // Configurar data para dezembro (depois do dia dos pais)
      const decemberDate = new Date(2024, 11, 15); // 15 de dezembro de 2024
      jest.setSystemTime(decemberDate);

      const result = calculatePeriodDates('fathersDay');
      
      expect(result).toBeDefined();
      if (result) {
        // Should use current year (2024) since it's past Father's Day
        expect(result.startDate.getFullYear()).toBe(2024);
        expect(result.endDate.getFullYear()).toBe(2024);
      }
    });

    it('deve calcular chargedToday', () => {
      const result = calculatePeriodDates('chargedToday');
      
      expect(result).toBeDefined();
      if (result) {
        const today = new Date();
        expect(result.startDate.getDate()).toBe(today.getDate());
        expect(result.endDate.getDate()).toBe(today.getDate());
        expect(result.startDate.getHours()).toBe(0);
        expect(result.startDate.getMinutes()).toBe(0);
      }
    });

    it('deve calcular successfulCharges7Days', () => {
      const result = calculatePeriodDates('successfulCharges7Days');
      
      expect(result).toBeDefined();
      if (result) {
        const today = new Date();
        const sevenDaysAgo = new Date(today);
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        
        expect(result.startDate.getDate()).toBe(sevenDaysAgo.getDate());
        expect(result.endDate.getDate()).toBe(today.getDate());
      }
    });

    it('deve calcular failedCharges7Days', () => {
      const result = calculatePeriodDates('failedCharges7Days');
      
      expect(result).toBeDefined();
      if (result) {
        const today = new Date();
        const sevenDaysAgo = new Date(today);
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        
        expect(result.startDate.getDate()).toBe(sevenDaysAgo.getDate());
        expect(result.endDate.getDate()).toBe(today.getDate());
      }
    });

    it('deve calcular pendingPayments', () => {
      const result = calculatePeriodDates('pendingPayments');
      
      expect(result).toBeDefined();
      if (result) {
        const today = new Date();
        const thirtyDaysAgo = new Date(today);
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        
        expect(result.startDate.getDate()).toBe(thirtyDaysAgo.getDate());
        expect(result.endDate.getDate()).toBe(today.getDate());
      }
    });

    it('deve calcular chargebacks30Days', () => {
      const result = calculatePeriodDates('chargebacks30Days');
      
      expect(result).toBeDefined();
      if (result) {
        const today = new Date();
        const thirtyDaysAgo = new Date(today);
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        
        expect(result.startDate.getDate()).toBe(thirtyDaysAgo.getDate());
        expect(result.endDate.getDate()).toBe(today.getDate());
      }
    });

    it('deve calcular refunds30Days', () => {
      const result = calculatePeriodDates('refunds30Days');
      
      expect(result).toBeDefined();
      if (result) {
        const today = new Date();
        const thirtyDaysAgo = new Date(today);
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        
        expect(result.startDate.getDate()).toBe(thirtyDaysAgo.getDate());
        expect(result.endDate.getDate()).toBe(today.getDate());
      }
    });
  });
});