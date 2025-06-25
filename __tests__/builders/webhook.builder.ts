/**
 * Test Data Builder para Webhooks Hotmart
 */

export interface HotmartWebhookEvent {
  id: string;
  creation_date: number;
  event: string;
  version: string;
  data: {
    product: {
      id: string;
      name: string;
      ucode: string;
      has_co_production: boolean;
    };
    buyer: {
      name: string;
      email: string;
      ucode: string;
      checkout_phone: string;
      address?: {
        country: string;
        city: string;
        state: string;
      };
    };
    purchase: {
      transaction: string;
      order_date: number;
      status: string;
      payment: {
        type: string;
        method: string;
        installments_number: number;
      };
      price: {
        value: number;
        currency_value: string;
      };
      commission_as: string;
    };
    subscription?: {
      id: string;
      plan: {
        id: string;
        name: string;
      };
      subscriber: {
        code: string;
      };
      status: string;
    };
  };
}

export class HotmartWebhookBuilder {
  private webhook: HotmartWebhookEvent = {
    id: 'evt_123456',
    creation_date: Date.now(),
    event: 'PURCHASE_COMPLETE',
    version: '2.0.0',
    data: {
      product: {
        id: 'prod_123',
        name: 'Produto Teste',
        ucode: 'PROD123',
        has_co_production: false,
      },
      buyer: {
        name: 'João Comprador',
        email: 'joao@example.com',
        ucode: 'BUYER123',
        checkout_phone: '+5511999999999',
        address: {
          country: 'Brasil',
          city: 'São Paulo',
          state: 'SP',
        },
      },
      purchase: {
        transaction: 'HP12345678901234',
        order_date: Date.now(),
        status: 'APPROVED',
        payment: {
          type: 'CREDIT_CARD',
          method: 'VISA',
          installments_number: 1,
        },
        price: {
          value: 197.00,
          currency_value: 'BRL',
        },
        commission_as: 'PRODUCER',
      },
    },
  };

  withId(id: string): this {
    this.webhook.id = id;
    return this;
  }

  withEvent(event: string): this {
    this.webhook.event = event;
    return this;
  }

  purchaseComplete(): this {
    return this.withEvent('PURCHASE_COMPLETE');
  }

  purchaseApproved(): this {
    return this.withEvent('PURCHASE_APPROVED');
  }

  purchaseCanceled(): this {
    return this.withEvent('PURCHASE_CANCELED');
  }

  purchaseRefunded(): this {
    return this.withEvent('PURCHASE_REFUNDED');
  }

  purchaseChargeback(): this {
    return this.withEvent('PURCHASE_CHARGEBACK');
  }

  subscriptionPurchase(): this {
    this.webhook.event = 'SUBSCRIPTION_PURCHASE';
    this.webhook.data.subscription = {
      id: 'sub_123',
      plan: {
        id: 'plan_123',
        name: 'Plano Mensal',
      },
      subscriber: {
        code: 'SUB123',
      },
      status: 'ACTIVE',
    };
    return this;
  }

  subscriptionCancellation(): this {
    this.subscriptionPurchase();
    this.webhook.event = 'SUBSCRIPTION_CANCELLATION';
    this.webhook.data.subscription!.status = 'CANCELLED';
    return this;
  }

  withProduct(id: string, name: string, ucode: string): this {
    this.webhook.data.product = { id, name, ucode, has_co_production: false };
    return this;
  }

  withBuyer(name: string, email: string): this {
    this.webhook.data.buyer.name = name;
    this.webhook.data.buyer.email = email;
    return this;
  }

  withPrice(value: number, currency: string = 'BRL'): this {
    this.webhook.data.purchase.price = { value, currency_value: currency };
    return this;
  }

  withPaymentMethod(type: string, method: string, installments: number = 1): this {
    this.webhook.data.purchase.payment = { type, method, installments_number: installments };
    return this;
  }

  /**
   * Cria eventos para todos os tipos de webhook suportados
   */
  static createAllEventTypes(): HotmartWebhookEvent[] {
    const eventTypes = [
      'PURCHASE_COMPLETE',
      'PURCHASE_APPROVED',
      'PURCHASE_CANCELED',
      'PURCHASE_REFUNDED',
      'PURCHASE_CHARGEBACK',
      'PURCHASE_DELAYED',
      'PURCHASE_EXPIRED',
      'PURCHASE_OUT_OF_STOCK',
      'PURCHASE_PROTEST',
      'PURCHASE_BILLET_PRINTED',
      'SUBSCRIPTION_PURCHASE',
      'SUBSCRIPTION_CANCELLATION',
      'SUBSCRIPTION_REACTIVATION',
      'SWITCH_PLAN',
    ];

    return eventTypes.map((event, index) => {
      const builder = new HotmartWebhookBuilder()
        .withId(`evt_${index + 1}`)
        .withEvent(event);

      // Adiciona dados de assinatura para eventos de assinatura
      if (event.startsWith('SUBSCRIPTION_') || event === 'SWITCH_PLAN') {
        builder.subscriptionPurchase().withEvent(event);
      }

      return builder.build();
    });
  }

  build(): HotmartWebhookEvent {
    return JSON.parse(JSON.stringify(this.webhook));
  }
}