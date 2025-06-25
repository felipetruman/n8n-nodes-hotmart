/**
 * Testes de Validação de Contratos
 * 
 * Verifica se os contratos estão corretos e funcionais
 */

import { z } from 'zod';
import {
  ProductSchema,
  ProductContract,
  SubscriptionSchema,
  SubscriptionContract,
  SaleSchema,
  SaleContract,
  WebhookEventSchema,
  WebhookContract,
} from './index';
import {
  HotmartProductBuilder,
  HotmartSubscriptionBuilder,
  HotmartSaleBuilder,
  HotmartWebhookBuilder,
} from '../builders';

describe('Contract Validation Tests', () => {
  describe('Product Contract', () => {
    it('should validate valid product data', () => {
      const product = new HotmartProductBuilder().build();
      
      expect(() => ProductContract.validateProduct(product)).not.toThrow();
      
      const validated = ProductContract.validateProduct(product);
      expect(validated.id).toBe(product.id);
      expect(validated.status).toBe('ACTIVE');
    });

    it('should reject invalid product data', () => {
      const invalidProducts = [
        { id: 123, name: 'Test' }, // id deve ser string
        { id: 'test', price: { value: -10 } }, // preço negativo
        { id: 'test', status: 'UNKNOWN' }, // status inválido
        { id: 'test', price: { currency_code: 'BR' } }, // currency deve ter 3 chars
      ];

      invalidProducts.forEach(invalid => {
        expect(() => ProductContract.validateProduct(invalid)).toThrow(z.ZodError);
      });
    });

    it('should handle optional fields correctly', () => {
      const minimalProduct = {
        id: 'prod_123',
        name: 'Test Product',
        ucode: 'TEST123',
        price: { value: 100, currency_code: 'BRL' },
        status: 'ACTIVE' as const,
        creation_date: Date.now(),
        has_co_production: false,
        // commission é opcional
      };

      expect(() => ProductContract.validateProduct(minimalProduct)).not.toThrow();
    });
  });

  describe('Subscription Contract', () => {
    it('should validate valid subscription data', () => {
      const subscription = new HotmartSubscriptionBuilder().build();
      
      expect(() => SubscriptionContract.validateSubscription(subscription)).not.toThrow();
      
      const validated = SubscriptionContract.validateSubscription(subscription);
      expect(validated.subscriber_code).toBe(subscription.subscriber_code);
    });

    it('should validate email format', () => {
      const invalidEmail = new HotmartSubscriptionBuilder()
        .withSubscriber('Test', 'not-an-email')
        .build();

      expect(() => SubscriptionContract.validateSubscription(invalidEmail))
        .toThrow(z.ZodError);
    });

    it('should calculate days remaining correctly', () => {
      const futureDate = Date.now() + 30 * 24 * 60 * 60 * 1000; // 30 dias
      const subscription = new HotmartSubscriptionBuilder()
        .withEndDate(futureDate)
        .build();

      const validated = SubscriptionContract.validateSubscription(subscription);
      const daysRemaining = SubscriptionContract.getDaysRemaining(validated);
      
      expect(daysRemaining).toBeCloseTo(30, 0);
    });

    it('should validate batch cancellation request', () => {
      const validRequest = {
        subscriber_code_list: ['SUB1', 'SUB2', 'SUB3'],
        send_email: true,
      };

      expect(() => SubscriptionContract.validateBatchCancellationRequest(validRequest))
        .not.toThrow();

      // Lista vazia deve falhar
      const emptyRequest = {
        subscriber_code_list: [],
      };

      expect(() => SubscriptionContract.validateBatchCancellationRequest(emptyRequest))
        .toThrow(z.ZodError);

      // Mais de 50 itens deve falhar
      const tooManyRequest = {
        subscriber_code_list: Array(51).fill('SUB'),
      };

      expect(() => SubscriptionContract.validateBatchCancellationRequest(tooManyRequest))
        .toThrow(z.ZodError);
    });
  });

  describe('Sale Contract', () => {
    it('should validate transaction format', () => {
      const validSale = new HotmartSaleBuilder()
        .withTransaction('HP12345678901234')
        .build();

      expect(() => SaleContract.validateSale(validSale)).not.toThrow();

      const invalidTransaction = new HotmartSaleBuilder()
        .withTransaction('INVALID123')
        .build();

      expect(() => SaleContract.validateSale(invalidTransaction))
        .toThrow(z.ZodError);
    });

    it('should calculate net value correctly', () => {
      const sale = new HotmartSaleBuilder()
        .withPrice(1000)
        .withCommission(300)
        .build();

      const validated = SaleContract.validateSale(sale);
      const netValue = SaleContract.getNetValue(validated);
      
      expect(netValue).toBe(700);
    });

    it('should validate commission source', () => {
      const validCommission = {
        transaction: 'HP12345678901234',
        product: { id: 'prod_123', name: 'Test' },
        commission: {
          value: 100,
          currency_code: 'BRL',
          source: 'PRODUCER' as const,
        },
        status: 'APPROVED',
        date: Date.now(),
      };

      expect(() => SaleContract.validateCommission(validCommission)).not.toThrow();

      const invalidSource = { ...validCommission };
      invalidSource.commission.source = 'INVALID' as any;

      expect(() => SaleContract.validateCommission(invalidSource))
        .toThrow(z.ZodError);
    });

    it('should identify installment sales', () => {
      const cashSale = new HotmartSaleBuilder()
        .withPayment('CREDIT_CARD', 1)
        .build();

      const installmentSale = new HotmartSaleBuilder()
        .withPayment('CREDIT_CARD', 12)
        .build();

      expect(SaleContract.isInstallment(cashSale)).toBe(false);
      expect(SaleContract.isInstallment(installmentSale)).toBe(true);
    });
  });

  describe('Webhook Contract', () => {
    it('should validate complete webhook event', () => {
      const webhook = new HotmartWebhookBuilder()
        .purchaseComplete()
        .build();

      expect(() => WebhookContract.validateEvent(webhook)).not.toThrow();
      
      const validated = WebhookContract.validateEvent(webhook);
      expect(validated.event).toBe('PURCHASE_COMPLETE');
    });

    it('should identify event types correctly', () => {
      const purchaseEvent = new HotmartWebhookBuilder()
        .purchaseComplete()
        .build();

      const subscriptionEvent = new HotmartWebhookBuilder()
        .subscriptionPurchase()
        .build();

      expect(WebhookContract.isPurchaseEvent(purchaseEvent)).toBe(true);
      expect(WebhookContract.isSubscriptionEvent(purchaseEvent)).toBe(false);
      
      expect(WebhookContract.isPurchaseEvent(subscriptionEvent)).toBe(false);
      expect(WebhookContract.isSubscriptionEvent(subscriptionEvent)).toBe(true);
    });

    it('should validate optional subscription data', () => {
      const purchaseOnly = new HotmartWebhookBuilder()
        .purchaseComplete()
        .build();

      const withSubscription = new HotmartWebhookBuilder()
        .subscriptionPurchase()
        .build();

      expect(WebhookContract.hasSubscriptionData(purchaseOnly)).toBe(false);
      expect(WebhookContract.hasSubscriptionData(withSubscription)).toBe(true);
    });

    it('should reject malformed webhook data', () => {
      const malformedWebhooks = [
        { id: 'test' }, // faltam campos obrigatórios
        { 
          id: 'test',
          creation_date: '2024-01-01', // deve ser number
          event: 'TEST',
          version: '1.0',
        },
        {
          id: 'test',
          creation_date: Date.now(),
          event: 'TEST',
          version: '1.0',
          data: {
            product: { id: 123 }, // id deve ser string
          },
        },
      ];

      malformedWebhooks.forEach(malformed => {
        expect(() => WebhookContract.validateEvent(malformed))
          .toThrow(z.ZodError);
      });
    });

    it('should validate all known event types', () => {
      const allEvents = HotmartWebhookBuilder.createAllEventTypes();

      allEvents.forEach(event => {
        expect(() => WebhookContract.validateEvent(event)).not.toThrow();
        
        const eventType = WebhookContract.getEventType(event);
        expect(typeof eventType).toBe('string');
      });
    });
  });

  describe('Cross-Contract Validation', () => {
    it('should validate webhook to sale transformation', () => {
      // Simula transformação de webhook em venda
      const webhook = new HotmartWebhookBuilder()
        .purchaseComplete()
        .withPrice(997)
        .build();

      // Valida webhook
      const validatedWebhook = WebhookContract.validateEvent(webhook);

      // Transforma em sale
      const sale = new HotmartSaleBuilder()
        .withTransaction(validatedWebhook.data.purchase.transaction)
        .withProduct(
          validatedWebhook.data.product.id,
          validatedWebhook.data.product.name
        )
        .withBuyer(
          validatedWebhook.data.buyer.name,
          validatedWebhook.data.buyer.email
        )
        .withPrice(validatedWebhook.data.purchase.price.value)
        .build();

      // Valida sale
      const validatedSale = SaleContract.validateSale(sale);
      
      expect(validatedSale.transaction).toBe(validatedWebhook.data.purchase.transaction);
      expect(validatedSale.price.value).toBe(997);
    });
  });

  describe('Error Message Quality', () => {
    it('should provide helpful error messages', () => {
      const invalidProduct = {
        id: 123,
        name: 'Test',
        price: { value: -10, currency_code: 'INVALID' },
      };

      try {
        ProductContract.validateProduct(invalidProduct);
        fail('Should have thrown');
      } catch (error) {
        expect(error).toBeInstanceOf(z.ZodError);
        const zodError = error as z.ZodError;
        
        // Verifica que temos mensagens de erro úteis
        expect(zodError.errors).toContainEqual(
          expect.objectContaining({
            path: ['id'],
            message: expect.stringContaining('string'),
          })
        );
        
        expect(zodError.errors).toContainEqual(
          expect.objectContaining({
            path: ['price', 'value'],
            message: expect.stringContaining('positive'),
          })
        );
      }
    });
  });
});