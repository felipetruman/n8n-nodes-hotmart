/**
 * Test Data Builder para Date Ranges
 */

export interface DateRange {
  start_date: number;
  end_date: number;
}

export class DateRangeBuilder {
  private range: DateRange;

  constructor() {
    const now = Date.now();
    this.range = {
      start_date: now - 30 * 24 * 60 * 60 * 1000, // 30 dias atrás
      end_date: now,
    };
  }

  withStartDate(date: number | Date): this {
    this.range.start_date = date instanceof Date ? date.getTime() : date;
    return this;
  }

  withEndDate(date: number | Date): this {
    this.range.end_date = date instanceof Date ? date.getTime() : date;
    return this;
  }

  lastDays(days: number): this {
    const now = Date.now();
    this.range.start_date = now - days * 24 * 60 * 60 * 1000;
    this.range.end_date = now;
    return this;
  }

  lastWeek(): this {
    return this.lastDays(7);
  }

  lastMonth(): this {
    return this.lastDays(30);
  }

  lastYear(): this {
    return this.lastDays(365);
  }

  yesterday(): this {
    const now = new Date();
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    yesterday.setHours(0, 0, 0, 0);
    
    const endOfYesterday = new Date(yesterday);
    endOfYesterday.setHours(23, 59, 59, 999);
    
    this.range.start_date = yesterday.getTime();
    this.range.end_date = endOfYesterday.getTime();
    return this;
  }

  today(): this {
    const now = new Date();
    const startOfDay = new Date(now);
    startOfDay.setHours(0, 0, 0, 0);
    
    this.range.start_date = startOfDay.getTime();
    this.range.end_date = now.getTime();
    return this;
  }

  thisMonth(): this {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    
    this.range.start_date = startOfMonth.getTime();
    this.range.end_date = now.getTime();
    return this;
  }

  /**
   * Cria um range específico de mês
   */
  specificMonth(year: number, month: number): this {
    const startOfMonth = new Date(year, month - 1, 1);
    const endOfMonth = new Date(year, month, 0, 23, 59, 59, 999);
    
    this.range.start_date = startOfMonth.getTime();
    this.range.end_date = endOfMonth.getTime();
    return this;
  }

  /**
   * Cria ranges comuns para testes
   */
  static commonRanges(): { [key: string]: DateRange } {
    return {
      today: new DateRangeBuilder().today().build(),
      yesterday: new DateRangeBuilder().yesterday().build(),
      lastWeek: new DateRangeBuilder().lastWeek().build(),
      lastMonth: new DateRangeBuilder().lastMonth().build(),
      lastYear: new DateRangeBuilder().lastYear().build(),
    };
  }

  build(): DateRange {
    return { ...this.range };
  }

  /**
   * Retorna o range formatado para query string
   */
  toQueryParams(): { start_date: string; end_date: string } {
    return {
      start_date: this.range.start_date.toString(),
      end_date: this.range.end_date.toString(),
    };
  }
}