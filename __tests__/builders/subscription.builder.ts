/**
 * Test Data Builder para Assinaturas Hotmart
 */

export interface HotmartSubscription {
  subscriber_code: string;
  subscription_id: string;
  status: string;
  accession_date: number;
  end_date?: number;
  product: {
    id: string;
    name: string;
  };
  subscriber: {
    name: string;
    email: string;
  };
  price: {
    value: number;
    currency_code: string;
  };
  recurrency_period: number;
  trial: boolean;
}

export class HotmartSubscriptionBuilder {
  private subscription: HotmartSubscription = {
    subscriber_code: 'SUB123456',
    subscription_id: 'sub_123456',
    status: 'ACTIVE',
    accession_date: Date.now() - 30 * 24 * 60 * 60 * 1000, // 30 dias atrás
    product: {
      id: 'prod_123',
      name: 'Assinatura Mensal',
    },
    subscriber: {
      name: 'João Silva',
      email: 'joao@example.com',
    },
    price: {
      value: 49.90,
      currency_code: 'BRL',
    },
    recurrency_period: 30,
    trial: false,
  };

  withSubscriberCode(code: string): this {
    this.subscription.subscriber_code = code;
    return this;
  }

  withSubscriptionId(id: string): this {
    this.subscription.subscription_id = id;
    return this;
  }

  withStatus(status: string): this {
    this.subscription.status = status;
    return this;
  }

  active(): this {
    return this.withStatus('ACTIVE');
  }

  cancelled(): this {
    this.subscription.status = 'CANCELLED';
    this.subscription.end_date = Date.now();
    return this;
  }

  expired(): this {
    this.subscription.status = 'EXPIRED';
    this.subscription.end_date = Date.now() - 24 * 60 * 60 * 1000; // ontem
    return this;
  }

  inTrial(): this {
    this.subscription.trial = true;
    this.subscription.status = 'TRIAL';
    return this;
  }

  withAccessionDate(date: number | Date): this {
    this.subscription.accession_date = date instanceof Date ? date.getTime() : date;
    return this;
  }

  withEndDate(date: number | Date): this {
    this.subscription.end_date = date instanceof Date ? date.getTime() : date;
    return this;
  }

  withProduct(id: string, name: string): this {
    this.subscription.product = { id, name };
    return this;
  }

  withSubscriber(name: string, email: string): this {
    this.subscription.subscriber = { name, email };
    return this;
  }

  withPrice(value: number, currency: string = 'BRL'): this {
    this.subscription.price = { value, currency_code: currency };
    return this;
  }

  withRecurrencyPeriod(days: number): this {
    this.subscription.recurrency_period = days;
    return this;
  }

  monthly(): this {
    return this.withRecurrencyPeriod(30);
  }

  yearly(): this {
    return this.withRecurrencyPeriod(365);
  }

  /**
   * Cria múltiplas assinaturas com diferentes status
   */
  static createManyWithStatus(statuses: string[]): HotmartSubscription[] {
    return statuses.map((status, index) => 
      new HotmartSubscriptionBuilder()
        .withSubscriberCode(`SUB${index + 1}`)
        .withSubscriptionId(`sub_${index + 1}`)
        .withStatus(status)
        .withSubscriber(`Cliente ${index + 1}`, `cliente${index + 1}@example.com`)
        .build()
    );
  }

  build(): HotmartSubscription {
    return { ...this.subscription };
  }
}