/**
 * Date utility functions for Hotmart API integration
 * @module dateUtils
 * @description Provides functions to handle date conversions between different formats
 * used by Hotmart API and n8n
 */

/**
 * Converts a date string or timestamp to Unix timestamp in milliseconds
 * @param {string | number | Date} date - Date to convert. Can be ISO string, date string, timestamp or Date object
 * @returns {number | undefined} Unix timestamp in milliseconds or undefined if invalid
 * @description Handles various date formats and ensures timezone consistency.
 * If no timezone is specified in string dates, assumes UTC.
 * @example
 * // Convert ISO date string
 * convertToTimestamp('2024-01-01T00:00:00Z') // Returns: 1704067200000
 *
 * @example
 * // Convert date without timezone (assumes UTC)
 * convertToTimestamp('2024-01-01 00:00:00') // Returns: 1704067200000
 *
 * @example
 * // Pass through existing timestamp
 * convertToTimestamp(1704067200000) // Returns: 1704067200000
 *
 * @example
 * // Convert Date object
 * convertToTimestamp(new Date('2024-01-01')) // Returns: 1704067200000
 */
export function convertToTimestamp(
  date: string | number | Date | undefined | null
): number | undefined {
  if (date === null || date === undefined || date === '') return undefined;

  // Se já é número, retorna direto (incluindo 0 que é um timestamp válido)
  if (typeof date === 'number') return date;

  // Se é Date object, converte para milliseconds
  if (date instanceof Date) return date.getTime();

  // Se é string, faz parsing inteligente
  if (typeof date === 'string') {
    // Verifica se tem indicador de timezone
    const hasTimezone = /[zZ]|[+-]\d{2}:\d{2}$/.test(date);

    // Se não tem timezone e parece uma data ISO, adiciona Z para forçar UTC
    if (!hasTimezone && /\d{4}-\d{2}-\d{2}/.test(date)) {
      const dateWithTz = date.replace(' ', 'T') + 'Z';
      const timestamp = Date.parse(dateWithTz);
      if (!isNaN(timestamp)) return timestamp;
    }

    // Tenta converter diretamente
    let timestamp = Date.parse(date);

    // Se ainda falhou, tenta formatos brasileiros
    if (isNaN(timestamp) && /^\d{2}\/\d{2}\/\d{4}/.test(date)) {
      const [day, month, year] = date.split('/');
      timestamp = Date.parse(`${year}-${month}-${day}T00:00:00Z`);
    }

    return isNaN(timestamp) ? undefined : timestamp;
  }

  return undefined;
}

/**
 * Lista de campos de data que exigem conversão para milliseconds
 * Baseado em testes extensivos da API Hotmart
 */
const DATE_FIELDS_REQUIRE_MILLISECONDS = [
  // Sales - TODOS os campos EXIGEM milliseconds
  'start_date',
  'end_date',

  // Subscriptions - Campos que funcionam APENAS com milliseconds
  'accession_date',
  'end_accession_date',
  'cancelation_date',
  'end_cancelation_date',
  'transaction_date',
  'end_transaction_date',

  // Coupons
  'activation_date',
  'expiration_date',

  // Outros campos gerais
  'last_update',
];

/**
 * Lista de campos de data QUEBRADOS na API Hotmart
 * Estes campos sempre retornam erro 400, independente do formato
 */
const DATE_FIELDS_BROKEN = [
  // Subscriptions - Campos que NÃO aceitam NENHUM formato
  'date_created',
  'date_modified',
  'accession_date_begin',
  'accession_date_end',

  // Club - TODOS os campos de data estão quebrados
  'date_created_begin',
  'date_created_end',
  'date_updated_begin',
  'date_updated_end',
];

/**
 * Endpoints que aceitam QUALQUER formato de data
 * Não precisam de conversão
 */
const FLEXIBLE_DATE_ENDPOINTS = ['tickets', 'events'];

/**
 * Processa parâmetros de query convertendo campos de data para timestamps
 * @param {Record<string, any>} params - Parâmetros a processar
 * @param {string} [endpoint] - Nome do endpoint (opcional) para tratamento especial
 * @returns {Record<string, any>} Parâmetros com datas convertidas
 * @description Identifica automaticamente campos de data pelos nomes e converte para milliseconds
 * quando necessário. Remove campos quebrados e pula conversão para endpoints flexíveis.
 *
 * @example
 * // Para endpoints de Sales (sempre converte)
 * processDateParameters({ start_date: '2024-01-01' }, 'sales')
 * // Returns: { start_date: 1704067200000 }
 *
 * @example
 * // Para endpoints de Tickets (mantém formato original)
 * processDateParameters({ start_date: '2024-01-01' }, 'tickets')
 * // Returns: { start_date: '2024-01-01' }
 *
 * @example
 * // Remove campos quebrados
 * processDateParameters({ date_created: '2024-01-01', name: 'Test' })
 * // Returns: { name: 'Test' } (date_created removido)
 */
export function processDateParameters(
  params: Record<string, unknown>,
  endpoint?: string
): Record<string, unknown> {
  const processed = { ...params };

  // 1. Remover campos quebrados que sempre causam erro
  DATE_FIELDS_BROKEN.forEach((field) => {
    if (field in processed) {
      // Campo removido - API Hotmart não aceita este campo de data
      delete processed[field];
    }
  });

  // 2. Se é endpoint flexível (Tickets/Events), não converter datas
  if (endpoint && FLEXIBLE_DATE_ENDPOINTS.some((flex) => endpoint.includes(flex))) {
    // Endpoint aceita qualquer formato de data - conversão ignorada
    return processed;
  }

  // 3. Converter campos que EXIGEM milliseconds
  DATE_FIELDS_REQUIRE_MILLISECONDS.forEach((field) => {
    if (field in processed && processed[field]) {
      const converted = convertToTimestamp(processed[field] as string | number | Date);

      if (converted !== undefined) {
        processed[field] = converted;
        // Campo convertido com sucesso
      } else {
        // Campo com valor inválido será removido
        delete processed[field];
      }
    }
  });

  return processed;
}

/**
 * Calcula datas de início e fim para períodos pré-definidos
 * @param {string} period - Identificador do período (ex: 'last30Days', 'currentMonth')
 * @returns {{ startDate: Date, endDate: Date } | null} Objeto com datas calculadas ou null se período inválido
 * @description Calcula automaticamente as datas baseado no período selecionado.
 * Suporta períodos relativos, comerciais, filtros inteligentes e comparações.
 *
 * @example
 * // Período relativo
 * calculatePeriodDates('last30Days')
 * // Returns: { startDate: Date(30 dias atrás), endDate: Date(agora) }
 *
 * @example
 * // Período comercial
 * calculatePeriodDates('currentQuarter')
 * // Returns: { startDate: Date(início do trimestre), endDate: Date(agora) }
 *
 * @example
 * // Filtro inteligente
 * calculatePeriodDates('renewalPeriod')
 * // Returns: { startDate: Date(agora), endDate: Date(7 dias à frente) }
 */
export function calculatePeriodDates(period: string): { startDate: Date; endDate: Date } | null {
  const now = new Date();
  let startDate: Date;
  let endDate: Date = now;

  switch (period) {
    // 📊 PERÍODOS RELATIVOS BÁSICOS
    case 'last24Hours':
      startDate = new Date(now);
      startDate.setHours(startDate.getHours() - 24);
      break;

    case 'last48Hours':
      startDate = new Date(now);
      startDate.setHours(startDate.getHours() - 48);
      break;

    case 'last7Days':
      startDate = new Date(now);
      startDate.setDate(startDate.getDate() - 7);
      break;

    case 'last2Weeks':
      startDate = new Date(now);
      startDate.setDate(startDate.getDate() - 14);
      break;

    case 'last30Days':
      startDate = new Date(now);
      startDate.setDate(startDate.getDate() - 30);
      break;

    case 'last60Days':
      startDate = new Date(now);
      startDate.setDate(startDate.getDate() - 60);
      break;

    case 'last90Days':
      startDate = new Date(now);
      startDate.setDate(startDate.getDate() - 90);
      break;

    case 'last180Days':
      startDate = new Date(now);
      startDate.setDate(startDate.getDate() - 180);
      break;

    case 'last365Days':
      startDate = new Date(now);
      startDate.setDate(startDate.getDate() - 365);
      break;

    // 📅 PERÍODOS DE MESES
    case 'currentMonth':
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      break;

    case 'lastMonth':
      startDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      endDate = new Date(now.getFullYear(), now.getMonth(), 0); // Último dia do mês anterior
      break;

    // 💼 PERÍODOS COMERCIAIS
    case 'currentQuarter':
      const currentQuarter = Math.floor(now.getMonth() / 3);
      startDate = new Date(now.getFullYear(), currentQuarter * 3, 1);
      break;

    case 'lastQuarter':
      const lastQuarter = Math.floor(now.getMonth() / 3) - 1;
      if (lastQuarter < 0) {
        // Se estamos no Q1, último trimestre é Q4 do ano anterior
        startDate = new Date(now.getFullYear() - 1, 9, 1); // Q4 = outubro (mês 9)
        endDate = new Date(now.getFullYear() - 1, 11, 31); // Dezembro
      } else {
        startDate = new Date(now.getFullYear(), lastQuarter * 3, 1);
        endDate = new Date(now.getFullYear(), (lastQuarter + 1) * 3, 0); // Último dia do trimestre
      }
      break;

    case 'currentSemester':
      const currentSemester = Math.floor(now.getMonth() / 6);
      startDate = new Date(now.getFullYear(), currentSemester * 6, 1);
      break;

    case 'lastSemester':
      const lastSemester = Math.floor(now.getMonth() / 6) - 1;
      if (lastSemester < 0) {
        // Se estamos no S1, último semestre é S2 do ano anterior
        startDate = new Date(now.getFullYear() - 1, 6, 1); // Julho
        endDate = new Date(now.getFullYear() - 1, 11, 31); // Dezembro
      } else {
        startDate = new Date(now.getFullYear(), lastSemester * 6, 1);
        endDate = new Date(now.getFullYear(), (lastSemester + 1) * 6, 0);
      }
      break;

    case 'currentYear':
      startDate = new Date(now.getFullYear(), 0, 1);
      break;

    case 'lastYearComplete':
      startDate = new Date(now.getFullYear() - 1, 0, 1);
      endDate = new Date(now.getFullYear() - 1, 11, 31);
      break;

    // 🔄 FILTROS INTELIGENTES PARA ASSINATURAS
    case 'renewalPeriod':
      // Próximas renovações em 7 dias (futuro)
      startDate = new Date(now);
      endDate = new Date(now);
      endDate.setDate(endDate.getDate() + 7);
      break;

    case 'renewal30Days':
      // Próximas renovações em 30 dias (futuro)
      startDate = new Date(now);
      endDate = new Date(now);
      endDate.setDate(endDate.getDate() + 30);
      break;

    case 'churnRisk':
      // Assinaturas vencendo em 30 dias (futuro)
      startDate = new Date(now);
      endDate = new Date(now);
      endDate.setDate(endDate.getDate() + 30);
      break;

    case 'trialPeriod':
      // Últimos 30 dias (período comum de trial)
      startDate = new Date(now);
      startDate.setDate(startDate.getDate() - 30);
      break;

    case 'recentCancellations':
      // Cancelamentos dos últimos 7 dias
      startDate = new Date(now);
      startDate.setDate(startDate.getDate() - 7);
      break;

    case 'newToday':
      // Novas assinaturas criadas hoje
      startDate = new Date(now);
      startDate.setHours(0, 0, 0, 0);
      endDate = new Date(now);
      break;

    case 'activeSubscriptions':
    case 'delayedSubscriptions':
      // Para filtros por status, usar período total
      startDate = new Date('1970-01-01T00:00:00Z');
      break;

    // 📈 COMPARAÇÕES E ANÁLISES
    case 'samePeridLastYear':
      // Mesmo período do ano passado (últimos 30 dias do ano anterior)
      const yearAgo = new Date(now);
      yearAgo.setFullYear(yearAgo.getFullYear() - 1);
      startDate = new Date(yearAgo);
      startDate.setDate(startDate.getDate() - 30);
      endDate = yearAgo;
      break;

    case 'previousPeriod':
      // Período anterior (últimos 30 dias antes dos últimos 30 dias)
      startDate = new Date(now);
      startDate.setDate(startDate.getDate() - 60); // 60 dias atrás
      endDate = new Date(now);
      endDate.setDate(endDate.getDate() - 30); // 30 dias atrás
      break;

    // 🌟 PERÍODOS ESPECIAIS
    case 'allTime':
      // Unix epoch - 1 de janeiro de 1970
      startDate = new Date('1970-01-01T00:00:00Z');
      break;

    case 'thisWeek':
      // Início da semana (domingo)
      startDate = new Date(now);
      startDate.setDate(startDate.getDate() - startDate.getDay());
      startDate.setHours(0, 0, 0, 0);
      break;

    case 'lastWeek':
      // Semana passada completa
      startDate = new Date(now);
      startDate.setDate(startDate.getDate() - startDate.getDay() - 7);
      startDate.setHours(0, 0, 0, 0);
      endDate = new Date(startDate);
      endDate.setDate(endDate.getDate() + 6);
      endDate.setHours(23, 59, 59, 999);
      break;

    case 'yesterday':
      startDate = new Date(now);
      startDate.setDate(startDate.getDate() - 1);
      startDate.setHours(0, 0, 0, 0);
      endDate = new Date(startDate);
      endDate.setHours(23, 59, 59, 999);
      break;

    case 'today':
      startDate = new Date(now);
      startDate.setHours(0, 0, 0, 0);
      endDate = new Date(now);
      break;

    // 🛍️ PERÍODOS SAZONAIS DE VENDAS
    case 'lastBlackFriday':
      // Black Friday é sempre a 4ª sexta-feira de novembro
      const year = now.getMonth() < 10 ? now.getFullYear() - 1 : now.getFullYear();
      const november = new Date(year, 10, 1); // Novembro = mês 10
      let fridays = 0;
      let blackFriday = new Date(november);

      // Encontrar a 4ª sexta-feira de novembro
      while (fridays < 4) {
        if (blackFriday.getDay() === 5) {
          // 5 = sexta-feira
          fridays++;
          if (fridays === 4) break;
        }
        blackFriday.setDate(blackFriday.getDate() + 1);
      }

      // Período: quinta até domingo (4 dias)
      startDate = new Date(blackFriday);
      startDate.setDate(startDate.getDate() - 1); // Quinta
      endDate = new Date(blackFriday);
      endDate.setDate(endDate.getDate() + 2); // Domingo
      break;

    case 'cyberMonday':
      // Cyber Monday é a segunda-feira após Black Friday
      const yearCyber = now.getMonth() < 10 ? now.getFullYear() - 1 : now.getFullYear();
      const novemberCyber = new Date(yearCyber, 10, 1);
      let fridaysCyber = 0;
      let blackFridayCyber = new Date(novemberCyber);

      while (fridaysCyber < 4) {
        if (blackFridayCyber.getDay() === 5) {
          fridaysCyber++;
          if (fridaysCyber === 4) break;
        }
        blackFridayCyber.setDate(blackFridayCyber.getDate() + 1);
      }

      // Cyber Monday = Black Friday + 3 dias
      startDate = new Date(blackFridayCyber);
      startDate.setDate(startDate.getDate() + 3);
      endDate = new Date(startDate);
      endDate.setHours(23, 59, 59, 999);
      break;

    case 'lastChristmas':
      // Período natalino: 15 a 31 de dezembro
      // Se estamos em janeiro, pega o natal do ano passado
      // Se estamos antes de dezembro ou em dezembro, pega o natal do ano passado
      const currentMonthXmas = now.getMonth();
      const yearXmas = currentMonthXmas < 11 ? now.getFullYear() - 1 : now.getFullYear();
      startDate = new Date(yearXmas, 11, 15); // 15 de dezembro
      endDate = new Date(yearXmas, 11, 31); // 31 de dezembro
      break;

    case 'valentinesDay':
      // Dia dos Namorados Brasil: 12 de junho (7 dias antes até o dia)
      // Se estamos antes de junho (0-4), pega o ano anterior
      // Se estamos em junho ou depois (5-11), pega o ano atual
      const currentMonthValentine = now.getMonth();
      const currentDay = now.getDate();
      let yearValentine;

      if (currentMonthValentine < 5) {
        // Janeiro a maio: pega ano anterior
        yearValentine = now.getFullYear() - 1;
      } else if (currentMonthValentine === 5 && currentDay <= 12) {
        // Junho 1-12: ainda é o período atual
        yearValentine = now.getFullYear();
      } else {
        // Após 12 de junho: pega o ano atual
        yearValentine = now.getFullYear();
      }

      startDate = new Date(yearValentine, 5, 5); // 5 de junho
      endDate = new Date(yearValentine, 5, 12); // 12 de junho
      break;

    case 'mothersDay':
      // Dia das Mães: 2º domingo de maio (semana antes até o dia)
      // Se já passou maio, pega o ano atual. Se não, pega o ano anterior
      let yearMothers;

      // Calcular o 2º domingo de maio do ano atual primeiro
      const mayCurrentYear = new Date(now.getFullYear(), 4, 1);
      let sundaysCount = 0;
      let mothersDayThisYear = new Date(mayCurrentYear);

      while (sundaysCount < 2) {
        if (mothersDayThisYear.getDay() === 0) {
          sundaysCount++;
          if (sundaysCount === 2) break;
        }
        mothersDayThisYear.setDate(mothersDayThisYear.getDate() + 1);
      }

      // Verificar se já passou
      if (now > mothersDayThisYear) {
        yearMothers = now.getFullYear();
      } else {
        yearMothers = now.getFullYear() - 1;
      }

      // Recalcular para o ano correto
      const mayFirst = new Date(yearMothers, 4, 1);
      let sundays = 0;
      let mothersDay = new Date(mayFirst);

      while (sundays < 2) {
        if (mothersDay.getDay() === 0) {
          sundays++;
          if (sundays === 2) break;
        }
        mothersDay.setDate(mothersDay.getDate() + 1);
      }

      startDate = new Date(mothersDay);
      startDate.setDate(startDate.getDate() - 7);
      endDate = new Date(mothersDay);
      break;

    case 'fathersDay':
      // Dia dos Pais: 2º domingo de agosto (semana antes até o dia)
      // Similar ao Dia das Mães, verifica se já passou
      let yearFathers;

      // Calcular o 2º domingo de agosto do ano atual
      const augustCurrentYear = new Date(now.getFullYear(), 7, 1);
      let sundaysFathersCount = 0;
      let fathersDayThisYear = new Date(augustCurrentYear);

      while (sundaysFathersCount < 2) {
        if (fathersDayThisYear.getDay() === 0) {
          sundaysFathersCount++;
          if (sundaysFathersCount === 2) break;
        }
        fathersDayThisYear.setDate(fathersDayThisYear.getDate() + 1);
      }

      // Verificar se já passou
      if (now > fathersDayThisYear) {
        yearFathers = now.getFullYear();
      } else {
        yearFathers = now.getFullYear() - 1;
      }

      // Recalcular para o ano correto
      const augustFirst = new Date(yearFathers, 7, 1);
      let sundaysFathers = 0;
      let fathersDay = new Date(augustFirst);

      while (sundaysFathers < 2) {
        if (fathersDay.getDay() === 0) {
          sundaysFathers++;
          if (sundaysFathers === 2) break;
        }
        fathersDay.setDate(fathersDay.getDate() + 1);
      }

      startDate = new Date(fathersDay);
      startDate.setDate(startDate.getDate() - 7);
      endDate = new Date(fathersDay);
      break;

    case 'easter':
      // Páscoa: Cálculo complexo, vamos usar 2025 como exemplo
      // TODO: Implementar cálculo correto da Páscoa
      const yearEaster = now.getFullYear();
      // Aproximação: Páscoa 2025 = 20 de abril
      startDate = new Date(yearEaster, 3, 13); // Uma semana antes
      endDate = new Date(yearEaster, 3, 20); // Domingo de Páscoa
      break;

    case 'carnival':
      // Carnaval: 47 dias antes da Páscoa (terça-feira)
      // Aproximação para 2025: 4 de março
      const yearCarnival = now.getFullYear();
      startDate = new Date(yearCarnival, 1, 28); // Sexta antes do carnaval
      endDate = new Date(yearCarnival, 2, 5); // Quarta de cinzas
      break;

    // 💰 ANÁLISE DE TRANSAÇÕES ESPECÍFICAS
    case 'chargedToday':
      // Transações cobradas hoje
      startDate = new Date(now);
      startDate.setHours(0, 0, 0, 0);
      endDate = new Date(now);
      break;

    case 'successfulCharges7Days':
      // Transações aprovadas nos últimos 7 dias
      startDate = new Date(now);
      startDate.setDate(startDate.getDate() - 7);
      endDate = new Date(now);
      break;

    case 'failedCharges7Days':
      // Transações recusadas nos últimos 7 dias
      startDate = new Date(now);
      startDate.setDate(startDate.getDate() - 7);
      endDate = new Date(now);
      break;

    case 'pendingPayments':
      // Pagamentos pendentes - últimos 30 dias
      startDate = new Date(now);
      startDate.setDate(startDate.getDate() - 30);
      endDate = new Date(now);
      break;

    case 'chargebacks30Days':
      // Chargebacks nos últimos 30 dias
      startDate = new Date(now);
      startDate.setDate(startDate.getDate() - 30);
      endDate = new Date(now);
      break;

    case 'refunds30Days':
      // Reembolsos nos últimos 30 dias
      startDate = new Date(now);
      startDate.setDate(startDate.getDate() - 30);
      endDate = new Date(now);
      break;

    // 📊 PERÍODOS ESPECÍFICOS DE VENDAS
    case 'salesLastMonth':
      // Vendas do mês passado completo
      startDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      endDate = new Date(now.getFullYear(), now.getMonth(), 0); // Último dia do mês anterior
      break;

    case 'salesThisYear':
      // Vendas do ano atual
      startDate = new Date(now.getFullYear(), 0, 1);
      endDate = new Date(now);
      break;

    case 'affiliateSalesWeek':
      // Vendas como afiliado da última semana
      startDate = new Date(now);
      startDate.setDate(startDate.getDate() - 7);
      endDate = new Date(now);
      break;

    case 'refundsLast30Days':
      // Reembolsos dos últimos 30 dias
      startDate = new Date(now);
      startDate.setDate(startDate.getDate() - 30);
      endDate = new Date(now);
      break;

    default:
      return null; // Período não reconhecido
  }

  return { startDate, endDate };
}
