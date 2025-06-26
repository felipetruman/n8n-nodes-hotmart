/**
 * Builder Pattern para criar dados de teste de webhooks
 * Facilita a criação de payloads complexos de webhook
 */
export class WebhookBuilder {
  private webhook: any = {
    event: 'PURCHASE_APPROVED',
    version: 'v2',
    data: {
      purchase: {
        order_date: new Date().getTime(),
        approved_date: new Date().getTime(),
        recurrence_number: 0,
        is_subscription: false,
        status: 'APPROVED',
        price: {
          value: 199.90,
          currency_code: 'BRL'
        },
        payment: {
          type: 'CREDIT_CARD',
          installments_number: 1
        },
        transaction: 'HP12345678901234'
      },
      product: {
        id: 123456,
        name: 'Test Product',
        ucode: 'PROD_123'
      },
      buyer: {
        email: 'buyer@example.com',
        name: 'João Comprador',
        phone: '+5511999999999'
      },
      producer: {
        name: 'Producer Name'
      }
    },
    id: `EVT_${Date.now()}`,
    creation_date: new Date().getTime()
  };

  /**
   * Factory method
   */
  static aWebhook() {
    return new WebhookBuilder();
  }

  /**
   * Define o tipo de evento
   */
  withEvent(event: string) {
    this.webhook.event = event;
    return this;
  }

  /**
   * Eventos de compra
   */
  purchaseApproved() {
    return this.withEvent('PURCHASE_APPROVED');
  }

  purchaseComplete() {
    return this.withEvent('PURCHASE_COMPLETE');
  }

  purchaseCanceled() {
    return this.withEvent('PURCHASE_CANCELED');
  }

  purchaseRefunded() {
    return this.withEvent('PURCHASE_REFUNDED');
  }

  purchaseChargeback() {
    return this.withEvent('PURCHASE_CHARGEBACK');
  }

  purchaseDelayed() {
    return this.withEvent('PURCHASE_DELAYED');
  }

  /**
   * Eventos de boleto/PIX
   */
  billetPrinted() {
    this.webhook.event = 'PURCHASE_BILLET_PRINTED';
    this.webhook.data.purchase.payment.type = 'BILLET';
    return this;
  }

  pixPrinted() {
    this.webhook.event = 'PURCHASE_BILLET_PRINTED';
    this.webhook.data.purchase.payment.type = 'PIX';
    return this;
  }

  /**
   * Eventos de assinatura
   */
  subscriptionCancellation() {
    this.webhook.event = 'SUBSCRIPTION_CANCELLATION';
    this.webhook.data.subscription = {
      subscriber: {
        code: 'SUB_123456'
      },
      status: 'CANCELED',
      date_cancelation: new Date().getTime()
    };
    return this;
  }

  switchPlan() {
    this.webhook.event = 'SWITCH_PLAN';
    this.webhook.data.subscription = {
      subscriber: {
        code: 'SUB_123456'
      },
      plan: {
        id: 2,
        name: 'New Plan'
      }
    };
    return this;
  }

  /**
   * Eventos de área de membros
   */
  clubFirstAccess() {
    this.webhook.event = 'CLUB_FIRST_ACCESS';
    this.webhook.data.club = {
      user: {
        email: 'user@example.com',
        name: 'User Name'
      },
      first_access_date: new Date().getTime()
    };
    return this;
  }

  clubModuleCompleted() {
    this.webhook.event = 'CLUB_MODULE_COMPLETED';
    this.webhook.data.club = {
      user: {
        email: 'user@example.com',
        name: 'User Name'
      },
      module: {
        id: 1,
        name: 'Module 1',
        completion_date: new Date().getTime()
      }
    };
    return this;
  }

  /**
   * Define dados da compra
   */
  withPurchase(options: {
    value?: number;
    paymentType?: string;
    installments?: number;
    recurrenceNumber?: number;
    isSubscription?: boolean;
  }) {
    if (options.value !== undefined) {
      this.webhook.data.purchase.price.value = options.value;
    }
    if (options.paymentType) {
      this.webhook.data.purchase.payment.type = options.paymentType;
    }
    if (options.installments !== undefined) {
      this.webhook.data.purchase.payment.installments_number = options.installments;
    }
    if (options.recurrenceNumber !== undefined) {
      this.webhook.data.purchase.recurrence_number = options.recurrenceNumber;
    }
    if (options.isSubscription !== undefined) {
      this.webhook.data.purchase.is_subscription = options.isSubscription;
    }
    return this;
  }

  /**
   * Define como compra única
   */
  asSinglePurchase() {
    return this.withPurchase({
      recurrenceNumber: 0,
      isSubscription: false
    });
  }

  /**
   * Define como nova assinatura
   */
  asNewSubscription() {
    this.webhook.data.subscription = {
      subscriber: {
        code: 'SUB_123456'
      }
    };
    return this.withPurchase({
      recurrenceNumber: 1,
      isSubscription: true
    });
  }

  /**
   * Define como renovação de assinatura
   */
  asSubscriptionRenewal(recurrenceNumber = 5) {
    this.webhook.data.subscription = {
      subscriber: {
        code: 'SUB_123456'
      }
    };
    return this.withPurchase({
      recurrenceNumber,
      isSubscription: true
    });
  }

  /**
   * Define dados do produto
   */
  withProduct(id: number, name: string) {
    this.webhook.data.product = {
      id,
      name,
      ucode: `PROD_${id}`
    };
    return this;
  }

  /**
   * Define dados do comprador
   */
  withBuyer(email: string, name: string) {
    this.webhook.data.buyer = {
      email,
      name,
      phone: '+5511999999999'
    };
    return this;
  }

  /**
   * Adiciona hotlinks (presente em alguns eventos)
   */
  withHotlinks(hotlinks: Array<{shortcode: string; code: string}>) {
    this.webhook.data.commissions = [
      {
        user: {
          name: 'Affiliate',
          ucode: 'AFF_123'
        },
        commission_value: 79.96,
        source: 'MARKETPLACE'
      }
    ];
    this.webhook.data.purchase.hotlinks = hotlinks;
    return this;
  }

  /**
   * Constrói o objeto
   */
  build() {
    return { ...this.webhook };
  }

  /**
   * Cria conjunto de webhooks para testar modo super-smart
   */
  static superSmartTestSet() {
    return {
      // Saída 0: Compra única aprovada
      singlePurchase: WebhookBuilder
        .aWebhook()
        .purchaseApproved()
        .asSinglePurchase()
        .build(),
      
      // Saída 1: Nova assinatura aprovada
      newSubscription: WebhookBuilder
        .aWebhook()
        .purchaseApproved()
        .asNewSubscription()
        .build(),
      
      // Saída 2: Renovação de assinatura
      subscriptionRenewal: WebhookBuilder
        .aWebhook()
        .purchaseApproved()
        .asSubscriptionRenewal()
        .build(),
      
      // Saída 3: Compra completa
      purchaseComplete: WebhookBuilder
        .aWebhook()
        .purchaseComplete()
        .build(),
      
      // Saída 4: Compra cancelada
      purchaseCanceled: WebhookBuilder
        .aWebhook()
        .purchaseCanceled()
        .build(),
      
      // Saída 8: PIX (detectado como BILLET_PRINTED mas com type PIX)
      pixPayment: WebhookBuilder
        .aWebhook()
        .pixPrinted()
        .build()
    };
  }

  /**
   * Cria evento inválido para testes
   */
  static invalidEvent() {
    return WebhookBuilder
      .aWebhook()
      .withEvent('INVALID_EVENT_THAT_DOES_NOT_EXIST')
      .build();
  }
}