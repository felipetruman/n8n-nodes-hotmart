/**
 * Exemplo de uso dos Test Data Builders
 * 
 * Demonstra como usar os builders para criar dados de teste
 * de forma mais limpa e expressiva.
 */

import { 
  HotmartProductBuilder, 
  HotmartSubscriptionBuilder,
  HotmartSaleBuilder,
  HotmartWebhookBuilder,
  NodeExecutionDataBuilder,
  DateRangeBuilder,
  PaginationBuilder,
} from './index';

describe('Test Data Builders Examples', () => {
  describe('Product Builder', () => {
    it('should create a simple product', () => {
      const product = new HotmartProductBuilder()
        .withName('Curso de JavaScript')
        .withPrice(497.00)
        .build();

      expect(product.name).toBe('Curso de JavaScript');
      expect(product.price.value).toBe(497.00);
      expect(product.status).toBe('ACTIVE');
    });

    it('should create multiple products with variations', () => {
      const products = HotmartProductBuilder.createMany(3, (builder, index) => {
        builder
          .withName(`Produto ${index + 1}`)
          .withPrice((index + 1) * 100)
          .withStatus(index === 2 ? 'INACTIVE' : 'ACTIVE');
      });

      expect(products).toHaveLength(3);
      expect(products[0].price.value).toBe(100);
      expect(products[1].price.value).toBe(200);
      expect(products[2].status).toBe('INACTIVE');
    });
  });

  describe('Subscription Builder', () => {
    it('should create subscription with different statuses', () => {
      const activeSub = new HotmartSubscriptionBuilder()
        .active()
        .monthly()
        .withPrice(49.90)
        .build();

      const cancelledSub = new HotmartSubscriptionBuilder()
        .cancelled()
        .withSubscriber('João Silva', 'joao@example.com')
        .build();

      expect(activeSub.status).toBe('ACTIVE');
      expect(activeSub.recurrency_period).toBe(30);
      expect(cancelledSub.status).toBe('CANCELLED');
      expect(cancelledSub.end_date).toBeDefined();
    });

    it('should create subscriptions for testing filters', () => {
      const statuses = ['ACTIVE', 'CANCELLED', 'EXPIRED', 'TRIAL'];
      const subscriptions = HotmartSubscriptionBuilder.createManyWithStatus(statuses);

      expect(subscriptions).toHaveLength(4);
      subscriptions.forEach((sub, index) => {
        expect(sub.status).toBe(statuses[index]);
        expect(sub.subscriber_code).toBe(`SUB${index + 1}`);
      });
    });
  });

  describe('Sale Builder', () => {
    it('should create sales with different payment methods', () => {
      const creditCardSale = new HotmartSaleBuilder()
        .withCreditCard(12)
        .withPrice(1200)
        .approved()
        .build();

      const pixSale = new HotmartSaleBuilder()
        .withPix()
        .withPrice(500)
        .build();

      expect(creditCardSale.payment.type).toBe('CREDIT_CARD');
      expect(creditCardSale.payment.installments_number).toBe(12);
      expect(pixSale.payment.type).toBe('PIX');
      expect(pixSale.payment.installments_number).toBe(1);
    });

    it('should create sales for different scenarios', () => {
      const sales = HotmartSaleBuilder.createWithDifferentPayments();

      // Verifica variedade de métodos de pagamento
      const paymentTypes = [...new Set(sales.map(s => s.payment.type))];
      expect(paymentTypes.length).toBeGreaterThan(3);

      // Verifica preços incrementais
      sales.forEach((sale, index) => {
        expect(sale.price.value).toBe(100 * (index + 1));
      });
    });
  });

  describe('Webhook Builder', () => {
    it('should create webhook events for different scenarios', () => {
      const purchaseEvent = new HotmartWebhookBuilder()
        .purchaseComplete()
        .withProduct('prod_123', 'Curso Completo', 'CURSO123')
        .withPrice(997)
        .build();

      const subscriptionEvent = new HotmartWebhookBuilder()
        .subscriptionPurchase()
        .withBuyer('Maria Santos', 'maria@example.com')
        .build();

      expect(purchaseEvent.event).toBe('PURCHASE_COMPLETE');
      expect(purchaseEvent.data.product.name).toBe('Curso Completo');
      
      expect(subscriptionEvent.event).toBe('SUBSCRIPTION_PURCHASE');
      expect(subscriptionEvent.data.subscription).toBeDefined();
    });

    it('should create all event types for comprehensive testing', () => {
      const events = HotmartWebhookBuilder.createAllEventTypes();

      // Verifica que todos os tipos foram criados
      expect(events.length).toBeGreaterThan(10);

      // Verifica que eventos de assinatura têm dados de assinatura
      const subscriptionEvents = events.filter(e => 
        e.event.startsWith('SUBSCRIPTION_') || e.event === 'SWITCH_PLAN'
      );
      
      subscriptionEvents.forEach(event => {
        expect(event.data.subscription).toBeDefined();
      });
    });
  });

  describe('Node Execution Data Builder', () => {
    it('should create execution data with pagination metadata', () => {
      const items = [
        { id: 1, name: 'Item 1' },
        { id: 2, name: 'Item 2' },
      ];

      const executionData = NodeExecutionDataBuilder.withPagination(
        items,
        1,
        5,
        10
      );

      // Dados + metadata de paginação
      expect(executionData).toHaveLength(3);
      
      // Verifica items
      expect(executionData[0].json).toEqual(items[0]);
      expect(executionData[1].json).toEqual(items[1]);
      
      // Verifica metadata
      const pagination = executionData[2].json._pagination;
      expect(pagination.page).toBe(1);
      expect(pagination.total_pages).toBe(5);
      expect(pagination.total_items).toBe(10);
      expect(pagination.has_next).toBe(true);
      expect(pagination.has_previous).toBe(false);
    });

    it('should create error responses', () => {
      const errorData = NodeExecutionDataBuilder.withError(
        new Error('API rate limit exceeded')
      );

      expect(errorData).toHaveLength(1);
      expect(errorData[0].json.error).toBe('API rate limit exceeded');
      expect(errorData[0].json.stack).toBeDefined();
    });
  });

  describe('Date Range Builder', () => {
    it('should create common date ranges', () => {
      const ranges = DateRangeBuilder.commonRanges();

      expect(ranges.today.start_date).toBeLessThanOrEqual(ranges.today.end_date);
      expect(ranges.lastWeek.end_date - ranges.lastWeek.start_date)
        .toBeCloseTo(7 * 24 * 60 * 60 * 1000, -5);
    });

    it('should create specific month ranges', () => {
      const january2024 = new DateRangeBuilder()
        .specificMonth(2024, 1)
        .build();

      const startDate = new Date(january2024.start_date);
      const endDate = new Date(january2024.end_date);

      expect(startDate.getFullYear()).toBe(2024);
      expect(startDate.getMonth()).toBe(0); // Janeiro é 0
      expect(startDate.getDate()).toBe(1);
      
      expect(endDate.getFullYear()).toBe(2024);
      expect(endDate.getMonth()).toBe(0);
      expect(endDate.getDate()).toBe(31);
    });
  });

  describe('Pagination Builder', () => {
    it('should simulate multiple pages', () => {
      const allItems = Array.from({ length: 123 }, (_, i) => ({ id: i + 1 }));
      const pages = PaginationBuilder.simulatePages(allItems, 50);

      expect(pages).toHaveLength(3); // 123 items / 50 per page = 3 pages
      expect(pages[0].items).toHaveLength(50);
      expect(pages[1].items).toHaveLength(50);
      expect(pages[2].items).toHaveLength(23);

      // Verifica tokens de navegação
      expect(pages[0].page_info.next_page_token).toBeDefined();
      expect(pages[0].page_info.prev_page_token).toBeUndefined();
      
      expect(pages[2].page_info.next_page_token).toBeUndefined();
      expect(pages[2].page_info.prev_page_token).toBeDefined();
    });

    it('should create edge case scenarios', () => {
      const edgeCases = PaginationBuilder.edgeCases();

      // Verifica que temos vários cenários extremos
      expect(edgeCases.length).toBeGreaterThan(3);
      
      // Verifica limites extremos
      const minItems = edgeCases.find(p => p.items === 1);
      const maxItems = edgeCases.find(p => p.max_items === 10000);
      
      expect(minItems).toBeDefined();
      expect(maxItems).toBeDefined();
    });
  });

  describe('Complex Test Scenarios', () => {
    it('should combine builders for integration test', () => {
      // Simula um cenário completo de webhook → processamento → resposta
      
      // 1. Webhook recebido
      const webhook = new HotmartWebhookBuilder()
        .purchaseComplete()
        .withProduct('prod_123', 'Curso Premium', 'PREMIUM')
        .withBuyer('Carlos Silva', 'carlos@example.com')
        .withPrice(1997)
        .withPaymentMethod('CREDIT_CARD', 'MASTERCARD', 6)
        .build();

      // 2. Processa e cria venda
      const sale = new HotmartSaleBuilder()
        .withTransaction(webhook.data.purchase.transaction)
        .withProduct(webhook.data.product.id, webhook.data.product.name)
        .withBuyer(webhook.data.buyer.name, webhook.data.buyer.email)
        .withPrice(webhook.data.purchase.price.value)
        .withPayment(
          webhook.data.purchase.payment.type,
          webhook.data.purchase.payment.installments_number
        )
        .approved()
        .build();

      // 3. Cria resposta de execução
      const response = NodeExecutionDataBuilder.fromArray([sale]);

      // Verificações
      expect(sale.transaction).toBe(webhook.data.purchase.transaction);
      expect(sale.buyer.email).toBe(webhook.data.buyer.email);
      expect(sale.payment.installments_number).toBe(6);
      expect(response[0].json).toEqual(sale);
    });
  });
});