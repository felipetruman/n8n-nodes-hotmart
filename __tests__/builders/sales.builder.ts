/**
 * Builder Pattern para criar dados de teste de vendas
 * Facilita a criação de dados complexos de vendas
 */
export class SalesBuilder {
  private sale: any = {
    transaction: 'HP12345678901234',
    transaction_status: 'APPROVED',
    purchase: {
      approved_date: new Date().getTime(),
      order_date: new Date().getTime(),
      price: {
        value: 199.90,
        currency_code: 'BRL'
      },
      payment: {
        type: 'CREDIT_CARD',
        installments_number: 1,
        card_brand: 'VISA'
      },
      is_subscription: false,
      commission_value: 159.92,
      commission_percentage: 80
    },
    product: {
      id: 123456,
      name: 'Curso Online',
      ucode: 'PROD_123'
    },
    buyer: {
      email: 'buyer@example.com',
      name: 'João Comprador',
      ucode: 'BUYER_123',
      phone: '+5511999999999'
    },
    producer: {
      name: 'Producer Name',
      ucode: 'PROD_USER_123'
    },
    commission_as: 'PRODUCER',
    sales_source: 'organic',
    offer_code: 'OFFER_123'
  };

  /**
   * Factory method
   */
  static aSale() {
    return new SalesBuilder();
  }

  /**
   * Define o código da transação
   */
  withTransaction(code: string) {
    this.sale.transaction = code;
    return this;
  }

  /**
   * Define o status da transação
   */
  withStatus(status: string) {
    this.sale.transaction_status = status;
    return this;
  }

  /**
   * Define como venda aprovada
   */
  approved() {
    return this.withStatus('APPROVED');
  }

  /**
   * Define como venda completa
   */
  complete() {
    return this.withStatus('COMPLETE');
  }

  /**
   * Define como venda cancelada
   */
  canceled() {
    return this.withStatus('CANCELED');
  }

  /**
   * Define como reembolsada
   */
  refunded() {
    return this.withStatus('REFUNDED');
  }

  /**
   * Define como disputa/chargeback
   */
  dispute() {
    return this.withStatus('DISPUTE');
  }

  /**
   * Define o valor da venda
   */
  withPrice(value: number, currency = 'BRL') {
    this.sale.purchase.price = {
      value,
      currency_code: currency
    };
    // Recalcula comissão automaticamente (80% padrão)
    this.sale.purchase.commission_value = value * 0.8;
    return this;
  }

  /**
   * Define o tipo de pagamento
   */
  withPaymentType(type: string, installments = 1) {
    this.sale.purchase.payment.type = type;
    this.sale.purchase.payment.installments_number = installments;
    return this;
  }

  /**
   * Define como pagamento via boleto
   */
  viaBoleto() {
    return this.withPaymentType('BILLET', 1);
  }

  /**
   * Define como pagamento via PIX
   */
  viaPix() {
    return this.withPaymentType('PIX', 1);
  }

  /**
   * Define como pagamento via cartão de crédito
   */
  viaCreditCard(installments = 1) {
    return this.withPaymentType('CREDIT_CARD', installments);
  }

  /**
   * Define o produto
   */
  withProduct(id: number, name: string, ucode?: string) {
    this.sale.product = {
      id,
      name,
      ucode: ucode || `PROD_${id}`
    };
    return this;
  }

  /**
   * Define o comprador
   */
  withBuyer(email: string, name: string, phone?: string) {
    this.sale.buyer = {
      email,
      name,
      ucode: `BUYER_${Date.now()}`,
      phone: phone || '+5511999999999'
    };
    return this;
  }

  /**
   * Define o papel na venda
   */
  withCommissionAs(role: string) {
    this.sale.commission_as = role;
    return this;
  }

  /**
   * Define como venda de produtor
   */
  asProducer() {
    return this.withCommissionAs('PRODUCER');
  }

  /**
   * Define como venda de afiliado
   */
  asAffiliate() {
    return this.withCommissionAs('AFFILIATE');
  }

  /**
   * Define como venda de co-produtor
   */
  asCoProducer() {
    return this.withCommissionAs('CO_PRODUCER');
  }

  /**
   * Define a origem da venda
   */
  withSalesSource(source: string) {
    this.sale.sales_source = source;
    return this;
  }

  /**
   * Define datas customizadas
   */
  withDates(options: {
    approvedDate?: number;
    orderDate?: number;
  }) {
    if (options.approvedDate) {
      this.sale.purchase.approved_date = options.approvedDate;
    }
    if (options.orderDate) {
      this.sale.purchase.order_date = options.orderDate;
    }
    return this;
  }

  /**
   * Define como venda de assinatura
   */
  asSubscription(recurrenceNumber = 1) {
    this.sale.purchase.is_subscription = true;
    this.sale.purchase.recurrence_number = recurrenceNumber;
    return this;
  }

  /**
   * Constrói o objeto
   */
  build() {
    return { ...this.sale };
  }

  /**
   * Constrói múltiplos objetos
   */
  buildMany(count: number, modifier?: (sale: any, index: number) => any) {
    return Array(count).fill(null).map((_, index) => {
      const sale = JSON.parse(JSON.stringify(this.sale));
      sale.transaction = `HP${Date.now()}${index}`;
      if (modifier) {
        modifier(sale, index);
      }
      return sale;
    });
  }

  /**
   * Cria vendas com diferentes status
   */
  static mixedStatusList() {
    return [
      SalesBuilder.aSale().approved().build(),
      SalesBuilder.aSale().complete().build(),
      SalesBuilder.aSale().canceled().build(),
      SalesBuilder.aSale().refunded().build(),
      SalesBuilder.aSale().withStatus('PENDING').build()
    ];
  }

  /**
   * Cria vendas com diferentes métodos de pagamento
   */
  static mixedPaymentTypes() {
    return [
      SalesBuilder.aSale().viaCreditCard(1).build(),
      SalesBuilder.aSale().viaCreditCard(12).build(),
      SalesBuilder.aSale().viaBoleto().build(),
      SalesBuilder.aSale().viaPix().build(),
      SalesBuilder.aSale().withPaymentType('PAYPAL').build()
    ];
  }

  /**
   * Cria vendas para diferentes papéis
   */
  static mixedCommissionRoles() {
    return [
      SalesBuilder.aSale().asProducer().build(),
      SalesBuilder.aSale().asAffiliate().build(),
      SalesBuilder.aSale().asCoProducer().build()
    ];
  }
}