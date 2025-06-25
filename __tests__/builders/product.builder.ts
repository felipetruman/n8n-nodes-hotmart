/**
 * Test Data Builder para Produtos Hotmart
 * 
 * Uso:
 * const product = new HotmartProductBuilder()
 *   .withName('Curso de Node.js')
 *   .withPrice(497.00)
 *   .withCurrency('BRL')
 *   .build();
 */

export interface HotmartProduct {
  id: string;
  name: string;
  ucode: string;
  price: {
    value: number;
    currency_code: string;
  };
  status: 'ACTIVE' | 'INACTIVE' | 'PRIVATE';
  creation_date: number;
  has_co_production: boolean;
  commission?: number;
}

export class HotmartProductBuilder {
  private product: HotmartProduct = {
    id: 'prod_123456',
    name: 'Produto Teste',
    ucode: 'PROD123',
    price: {
      value: 100.00,
      currency_code: 'BRL',
    },
    status: 'ACTIVE',
    creation_date: Date.now(),
    has_co_production: false,
    commission: 50,
  };

  withId(id: string): this {
    this.product.id = id;
    return this;
  }

  withName(name: string): this {
    this.product.name = name;
    return this;
  }

  withUcode(ucode: string): this {
    this.product.ucode = ucode;
    return this;
  }

  withPrice(value: number, currency: string = 'BRL'): this {
    this.product.price = { value, currency_code: currency };
    return this;
  }

  withStatus(status: 'ACTIVE' | 'INACTIVE' | 'PRIVATE'): this {
    this.product.status = status;
    return this;
  }

  withCreationDate(date: number | Date): this {
    this.product.creation_date = date instanceof Date ? date.getTime() : date;
    return this;
  }

  withCoProduction(hasCoProduction: boolean = true): this {
    this.product.has_co_production = hasCoProduction;
    return this;
  }

  withCommission(commission: number): this {
    this.product.commission = commission;
    return this;
  }

  inactive(): this {
    return this.withStatus('INACTIVE');
  }

  private(): this {
    return this.withStatus('PRIVATE');
  }

  /**
   * Cria múltiplos produtos com IDs sequenciais
   */
  static createMany(count: number, customizer?: (builder: HotmartProductBuilder, index: number) => void): HotmartProduct[] {
    return Array.from({ length: count }, (_, index) => {
      const builder = new HotmartProductBuilder()
        .withId(`prod_${index + 1}`)
        .withName(`Produto ${index + 1}`)
        .withUcode(`PROD${index + 1}`);
      
      if (customizer) {
        customizer(builder, index);
      }
      
      return builder.build();
    });
  }

  build(): HotmartProduct {
    return { ...this.product };
  }
}