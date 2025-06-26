/**
 * Builder Pattern para criar dados de teste de assinaturas
 * Facilita a criação de dados complexos de forma legível e reutilizável
 * 
 * @example
 * const subscription = SubscriptionBuilder
 *   .aSubscription()
 *   .withStatus('ACTIVE')
 *   .withPlan(1, 'Premium Plan', 99.90)
 *   .build();
 */
export class SubscriptionBuilder {
  private subscription: any = {
    subscriber_code: 'SUB_DEFAULT',
    status: 'ACTIVE',
    plan: {
      id: 1,
      name: 'Basic Plan',
      recurrence_period: 30
    },
    subscriber: {
      email: 'test@example.com',
      name: 'Test User',
      ucode: 'USER_123'
    },
    purchase: {
      approved_date: new Date().getTime(),
      price: {
        value: 99.90,
        currency_code: 'BRL'
      },
      order_date: new Date().getTime(),
      payment: {
        type: 'CREDIT_CARD',
        installments_number: 1
      },
      recurrence_number: 1
    },
    product: {
      id: 123456,
      name: 'Test Product',
      ucode: 'PROD_123'
    },
    date_next_charge: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).getTime()
  };

  /**
   * Factory method para criar um novo builder
   */
  static aSubscription() {
    return new SubscriptionBuilder();
  }

  /**
   * Define o status da assinatura
   */
  withStatus(status: string) {
    this.subscription.status = status;
    return this;
  }

  /**
   * Define o plano da assinatura
   */
  withPlan(id: number, name: string, price?: number, recurrencePeriod = 30) {
    this.subscription.plan = {
      id,
      name,
      recurrence_period: recurrencePeriod
    };
    if (price !== undefined && this.subscription.purchase) {
      this.subscription.purchase.price = {
        value: price,
        currency_code: 'BRL'
      };
    }
    return this;
  }

  /**
   * Define o número de recorrência
   */
  withRecurrence(number: number) {
    if (this.subscription.purchase) {
      this.subscription.purchase.recurrence_number = number;
    }
    return this;
  }

  /**
   * Define a assinatura como trial
   */
  inTrial() {
    this.subscription.status = 'TRIAL';
    this.subscription.trial_period_days = 7;
    this.subscription.trial_start_date = new Date().getTime();
    const trialEnd = new Date();
    trialEnd.setDate(trialEnd.getDate() + 7);
    this.subscription.trial_end_date = trialEnd.getTime();
    return this;
  }

  /**
   * Define a assinatura como cancelada
   */
  canceled(date?: number) {
    this.subscription.status = 'CANCELED';
    this.subscription.date_cancelation = date || new Date().getTime();
    return this;
  }

  /**
   * Define a assinatura como atrasada
   */
  delayed() {
    this.subscription.status = 'DELAYED';
    // Data de próxima cobrança no passado
    const pastDate = new Date();
    pastDate.setDate(pastDate.getDate() - 7);
    this.subscription.date_next_charge = pastDate.getTime();
    return this;
  }

  /**
   * Define dados do assinante
   */
  withSubscriber(email: string, name: string, ucode?: string) {
    this.subscription.subscriber = {
      email,
      name,
      ucode: ucode || `USER_${Date.now()}`
    };
    return this;
  }

  /**
   * Define produto
   */
  withProduct(id: number, name: string, ucode?: string) {
    this.subscription.product = {
      id,
      name,
      ucode: ucode || `PROD_${id}`
    };
    return this;
  }

  /**
   * Define método de pagamento
   */
  withPaymentMethod(type: string, installments = 1) {
    if (this.subscription.purchase) {
      this.subscription.purchase.payment = {
        type,
        installments_number: installments
      };
    }
    return this;
  }

  /**
   * Define datas customizadas (em milliseconds)
   */
  withDates(options: {
    approvedDate?: number;
    nextChargeDate?: number;
    cancelationDate?: number;
    expirationDate?: number;
  }) {
    if (options.approvedDate && this.subscription.purchase) {
      this.subscription.purchase.approved_date = options.approvedDate;
    }
    if (options.nextChargeDate) {
      this.subscription.date_next_charge = options.nextChargeDate;
    }
    if (options.cancelationDate) {
      this.subscription.date_cancelation = options.cancelationDate;
    }
    if (options.expirationDate) {
      this.subscription.date_expiration = options.expirationDate;
    }
    return this;
  }

  /**
   * Constrói o objeto final
   */
  build() {
    return { ...this.subscription };
  }

  /**
   * Constrói múltiplos objetos
   */
  buildMany(count: number, modifier?: (sub: any, index: number) => any) {
    return Array(count).fill(null).map((_, index) => {
      const sub = JSON.parse(JSON.stringify(this.subscription)); // Deep clone
      sub.subscriber_code = `${sub.subscriber_code}_${index}`;
      if (modifier) {
        modifier(sub, index);
      }
      return sub;
    });
  }

  /**
   * Cria uma lista com diferentes status
   */
  static mixedStatusList() {
    return [
      SubscriptionBuilder.aSubscription().withStatus('ACTIVE').build(),
      SubscriptionBuilder.aSubscription().withStatus('TRIAL').inTrial().build(),
      SubscriptionBuilder.aSubscription().withStatus('CANCELED').canceled().build(),
      SubscriptionBuilder.aSubscription().withStatus('DELAYED').delayed().build(),
      SubscriptionBuilder.aSubscription().withStatus('INACTIVE').build()
    ];
  }

  /**
   * Cria uma lista para testar paginação
   */
  static paginatedList(pageSize: number, totalItems: number) {
    const pages: any[][] = [];
    let itemsCreated = 0;

    while (itemsCreated < totalItems) {
      const itemsInPage = Math.min(pageSize, totalItems - itemsCreated);
      const page = SubscriptionBuilder
        .aSubscription()
        .buildMany(itemsInPage, (sub, index) => {
          sub.subscriber_code = `SUB_${itemsCreated + index}`;
          sub.subscriber.email = `user${itemsCreated + index}@example.com`;
        });
      pages.push(page);
      itemsCreated += itemsInPage;
    }

    return pages;
  }
}