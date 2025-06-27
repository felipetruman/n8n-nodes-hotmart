import { calculatePeriodDates } from '../../../n8n-hotmart/nodes/Hotmart/v1/helpers/dateUtils';

describe('calculatePeriodDates - Datas Sazonais', () => {
  // Mock da data atual para testes consistentes
  const mockDate = new Date('2025-06-11T16:00:00Z');
  
  beforeAll(() => {
    jest.useFakeTimers();
    jest.setSystemTime(mockDate);
  });

  afterAll(() => {
    jest.useRealTimers();
  });

  describe('Períodos Sazonais', () => {
    it('deve calcular corretamente o último Natal', () => {
      const result = calculatePeriodDates('lastChristmas');
      expect(result).toBeDefined();
      
      // Em junho de 2025, deve retornar o Natal de 2024
      expect(result!.startDate.toISOString()).toContain('2024-12-15');
      expect(result!.endDate.toISOString()).toContain('2024-12-31');
    });

    it('deve calcular corretamente o Dia dos Namorados', () => {
      const result = calculatePeriodDates('valentinesDay');
      expect(result).toBeDefined();
      
      // Em junho de 2025, estamos no período atual (11 de junho), então deve ser 2025
      expect(result!.startDate.toISOString()).toContain('2025-06-05');
      expect(result!.endDate.toISOString()).toContain('2025-06-12');
    });

    it('deve calcular corretamente o Dia das Mães', () => {
      const result = calculatePeriodDates('mothersDay');
      expect(result).toBeDefined();
      
      // Em junho de 2025, já passou o dia das mães de 2025, então deve retornar 2025
      const year = result!.startDate.getFullYear();
      const month = result!.startDate.getMonth();
      expect(year).toBe(2025);
      expect(month).toBe(4); // Maio = mês 4
    });

    it('deve calcular corretamente a Black Friday', () => {
      const result = calculatePeriodDates('lastBlackFriday');
      expect(result).toBeDefined();
      
      // Em junho de 2025, a última Black Friday foi em 2024
      expect(result!.startDate.getFullYear()).toBe(2024);
      expect(result!.startDate.getMonth()).toBe(10); // Novembro = mês 10
    });

    it('deve calcular período de Carnaval', () => {
      const result = calculatePeriodDates('carnival');
      expect(result).toBeDefined();
      
      // Carnaval 2025
      expect(result!.startDate.getFullYear()).toBe(2025);
      expect(result!.endDate.getFullYear()).toBe(2025);
    });
  });

  describe('Testes com diferentes datas do ano', () => {
    it('deve ajustar Natal quando estamos em dezembro', () => {
      jest.setSystemTime(new Date('2025-12-20T16:00:00Z'));
      
      const result = calculatePeriodDates('lastChristmas');
      expect(result).toBeDefined();
      
      // Em dezembro, deve pegar o Natal do ano atual
      expect(result!.startDate.toISOString()).toContain('2025-12-15');
      expect(result!.endDate.toISOString()).toContain('2025-12-31');
    });

    it('deve ajustar Natal quando estamos em janeiro', () => {
      jest.setSystemTime(new Date('2025-01-10T16:00:00Z'));
      
      const result = calculatePeriodDates('lastChristmas');
      expect(result).toBeDefined();
      
      // Em janeiro, deve pegar o Natal do ano anterior
      expect(result!.startDate.toISOString()).toContain('2024-12-15');
      expect(result!.endDate.toISOString()).toContain('2024-12-31');
    });
  });
});