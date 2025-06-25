/**
 * Test Data Builder para Vendas Hotmart
 */

export interface HotmartSale {
  transaction: string;
  product: {
    id: string;
    name: string;
  };
  buyer: {
    name: string;
    email: string;
  };
  price: {
    value: number;
    currency_code: string;
  };
  commission: {
    value: number;
    currency_code: string;
  };
  status: string;
  payment: {
    type: string;
    installments_number: number;
  };
  purchase_date: number;
}

export class HotmartSaleBuilder {
  private sale: HotmartSale = {
    transaction: 'HP12345678901234',
    product: {
      id: 'prod_123',
      name: 'Produto Digital',
    },
    buyer: {
      name: 'Maria Santos',
      email: 'maria@example.com',
    },
    price: {
      value: 197.00,
      currency_code: 'BRL',
    },
    commission: {
      value: 98.50,
      currency_code: 'BRL',
    },
    status: 'APPROVED',
    payment: {
      type: 'CREDIT_CARD',
      installments_number: 1,
    },
    purchase_date: Date.now(),
  };

  withTransaction(transaction: string): this {
    this.sale.transaction = transaction;
    return this;
  }

  withProduct(id: string, name: string): this {
    this.sale.product = { id, name };
    return this;
  }

  withBuyer(name: string, email: string): this {
    this.sale.buyer = { name, email };
    return this;
  }

  withPrice(value: number, currency: string = 'BRL'): this {
    this.sale.price = { value, currency_code: currency };
    return this;
  }

  withCommission(value: number, currency: string = 'BRL'): this {
    this.sale.commission = { value, currency_code: currency };
    return this;
  }

  withStatus(status: string): this {
    this.sale.status = status;
    return this;
  }

  approved(): this {
    return this.withStatus('APPROVED');
  }

  refunded(): this {
    return this.withStatus('REFUNDED');
  }

  chargedback(): this {
    return this.withStatus('CHARGEBACK');
  }

  withPayment(type: string, installments: number = 1): this {
    this.sale.payment = { type, installments_number: installments };
    return this;
  }

  withCreditCard(installments: number = 1): this {
    return this.withPayment('CREDIT_CARD', installments);
  }

  withBoleto(): this {
    return this.withPayment('BILLET', 1);
  }

  withPix(): this {
    return this.withPayment('PIX', 1);
  }

  withPurchaseDate(date: number | Date): this {
    this.sale.purchase_date = date instanceof Date ? date.getTime() : date;
    return this;
  }

  /**
   * Cria vendas para diferentes métodos de pagamento
   */
  static createWithDifferentPayments(): HotmartSale[] {
    const payments = [
      { type: 'CREDIT_CARD', installments: 1 },
      { type: 'CREDIT_CARD', installments: 12 },
      { type: 'BILLET', installments: 1 },
      { type: 'PIX', installments: 1 },
      { type: 'PAYPAL', installments: 1 },
    ];

    return payments.map((payment, index) => 
      new HotmartSaleBuilder()
        .withTransaction(`HP${Date.now()}${index}`)
        .withPayment(payment.type, payment.installments)
        .withPrice(100 * (index + 1))
        .build()
    );
  }

  build(): HotmartSale {
    return { ...this.sale };
  }
}