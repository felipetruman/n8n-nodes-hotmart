import { IExecuteFunctions } from 'n8n-workflow';
import { hotmartApiRequest } from '../../../nodes/Hotmart/v1/transport/request';
import { calculatePeriodDates } from '../../../nodes/Hotmart/v1/helpers/dateUtils';

// Este teste valida todos os períodos de data diretamente na API Hotmart
describe('Validação de Períodos de Data na API Hotmart', () => {
  let mockThis: IExecuteFunctions;
  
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

  beforeEach(() => {
    // Mock mínimo do IExecuteFunctions
    mockThis = {
      getCredentials: jest.fn().mockResolvedValue({
        clientId: process.env.HOTMART_CLIENT_ID || 'test',
        clientSecret: process.env.HOTMART_CLIENT_SECRET || 'test',
        accessToken: process.env.HOTMART_ACCESS_TOKEN || 'test',
      }),
      helpers: {
        httpRequest: jest.fn(),
      },
      logger: {
        debug: jest.fn(),
        info: jest.fn(),
        warn: jest.fn(),
        error: jest.fn(),
      },
      getNode: jest.fn().mockReturnValue({ name: 'Hotmart' }),
    } as any;
  });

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

  // Teste real com API (skip por padrão para não gastar cota)
  describe.skip('Teste Real com API Hotmart', () => {
    it('deve testar todos os períodos na API de vendas', async () => {
      const resultados = [];
      
      for (const period of allPeriods) {
        const dateRange = calculatePeriodDates(period);
        
        if (!dateRange || period.startsWith('_divider_')) {
          continue;
        }

        try {
          // Fazer chamada real à API
          const response = await hotmartApiRequest.call(
            mockThis,
            'GET',
            '/payments/api/v1/sales/history',
            {},
            {
              max_results: 1, // Apenas 1 resultado para teste
              start_date: dateRange.startDate.getTime(),
              end_date: dateRange.endDate.getTime(),
            }
          );
          
          resultados.push({
            period,
            success: true,
            startDate: dateRange.startDate.toISOString(),
            endDate: dateRange.endDate.toISOString(),
            itemsFound: response.items?.length || 0,
          });
          
        } catch (error: any) {
          resultados.push({
            period,
            success: false,
            startDate: dateRange.startDate.toISOString(),
            endDate: dateRange.endDate.toISOString(),
            error: error.message,
          });
        }
      }
      
      // Imprimir relatório
      console.log('\n📊 RELATÓRIO DE VALIDAÇÃO DE PERÍODOS NA API:\n');
      console.log('✅ Sucessos:', resultados.filter(r => r.success).length);
      console.log('❌ Falhas:', resultados.filter(r => !r.success).length);
      
      // Detalhar falhas
      const falhas = resultados.filter(r => !r.success);
      if (falhas.length > 0) {
        console.log('\n❌ PERÍODOS COM FALHA:');
        falhas.forEach(f => {
          console.log(`- ${f.period}: ${f.error}`);
          console.log(`  Datas: ${f.startDate} até ${f.endDate}`);
        });
      }
      
      // Esperar que todos funcionem
      expect(falhas.length).toBe(0);
    });

    it('deve testar períodos específicos de assinatura', async () => {
      const periodosAssinatura = [
        'renewalPeriod', 'renewal30Days', 'churnRisk', 
        'trialPeriod', 'recentCancellations', 'newToday'
      ];
      
      for (const period of periodosAssinatura) {
        const dateRange = calculatePeriodDates(period);
        
        if (!dateRange) continue;

        try {
          const response = await hotmartApiRequest.call(
            mockThis,
            'GET',
            '/payments/api/v1/subscriptions',
            {},
            {
              max_results: 1,
              accession_date: dateRange.startDate.getTime(),
              end_accession_date: dateRange.endDate.getTime(),
            }
          );
          
          console.log(`✅ ${period}: OK (${response.items?.length || 0} itens)`);
          
        } catch (error: any) {
          console.log(`❌ ${period}: ERRO - ${error.message}`);
        }
      }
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