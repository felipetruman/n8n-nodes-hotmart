/**
 * Contrato da API para Webhooks
 */

import { z } from 'zod';

/**
 * Schema base do evento webhook
 */
export const WebhookEventBaseSchema = z.object({
  id: z.string(),
  creation_date: z.number().int().positive(),
  event: z.string(),
  version: z.string(),
});

/**
 * Schema de dados do produto no webhook
 */
export const WebhookProductSchema = z.object({
  id: z.string(),
  name: z.string(),
  ucode: z.string(),
  has_co_production: z.boolean(),
});

/**
 * Schema de dados do comprador no webhook
 */
export const WebhookBuyerSchema = z.object({
  name: z.string(),
  email: z.string().email(),
  ucode: z.string(),
  checkout_phone: z.string().optional(),
  address: z.object({
    country: z.string(),
    city: z.string(),
    state: z.string(),
    zipcode: z.string().optional(),
  }).optional(),
});

/**
 * Schema de dados da compra no webhook
 */
export const WebhookPurchaseSchema = z.object({
  transaction: z.string(),
  order_date: z.number().int().positive(),
  status: z.string(),
  payment: z.object({
    type: z.string(),
    method: z.string().optional(),
    installments_number: z.number().int().min(1),
  }),
  price: z.object({
    value: z.number().nonnegative(),
    currency_value: z.string().length(3),
  }),
  commission_as: z.enum(['PRODUCER', 'AFFILIATE', 'CO_PRODUCTION']).optional(),
});

/**
 * Schema de dados da assinatura no webhook
 */
export const WebhookSubscriptionSchema = z.object({
  id: z.string(),
  plan: z.object({
    id: z.string(),
    name: z.string(),
  }),
  subscriber: z.object({
    code: z.string(),
  }),
  status: z.string(),
});

/**
 * Schema completo do evento webhook
 */
export const WebhookEventSchema = WebhookEventBaseSchema.extend({
  data: z.object({
    product: WebhookProductSchema,
    buyer: WebhookBuyerSchema,
    purchase: WebhookPurchaseSchema,
    subscription: WebhookSubscriptionSchema.optional(),
  }),
});

/**
 * Tipos TypeScript inferidos
 */
export type WebhookEvent = z.infer<typeof WebhookEventSchema>;
export type WebhookProduct = z.infer<typeof WebhookProductSchema>;
export type WebhookBuyer = z.infer<typeof WebhookBuyerSchema>;
export type WebhookPurchase = z.infer<typeof WebhookPurchaseSchema>;
export type WebhookSubscription = z.infer<typeof WebhookSubscriptionSchema>;

/**
 * Tipos de eventos conhecidos
 */
export enum WebhookEventType {
  // Eventos de compra
  PURCHASE_COMPLETE = 'PURCHASE_COMPLETE',
  PURCHASE_APPROVED = 'PURCHASE_APPROVED',
  PURCHASE_CANCELED = 'PURCHASE_CANCELED',
  PURCHASE_REFUNDED = 'PURCHASE_REFUNDED',
  PURCHASE_CHARGEBACK = 'PURCHASE_CHARGEBACK',
  PURCHASE_DELAYED = 'PURCHASE_DELAYED',
  PURCHASE_EXPIRED = 'PURCHASE_EXPIRED',
  PURCHASE_OUT_OF_STOCK = 'PURCHASE_OUT_OF_STOCK',
  PURCHASE_PROTEST = 'PURCHASE_PROTEST',
  PURCHASE_BILLET_PRINTED = 'PURCHASE_BILLET_PRINTED',
  
  // Eventos de assinatura
  SUBSCRIPTION_PURCHASE = 'SUBSCRIPTION_PURCHASE',
  SUBSCRIPTION_CANCELLATION = 'SUBSCRIPTION_CANCELLATION',
  SUBSCRIPTION_REACTIVATION = 'SUBSCRIPTION_REACTIVATION',
  SWITCH_PLAN = 'SWITCH_PLAN',
  
  // Eventos de área de membros
  CLUB_FIRST_ACCESS = 'CLUB_FIRST_ACCESS',
  CLUB_MODULE_COMPLETED = 'CLUB_MODULE_COMPLETED',
}

/**
 * Validadores de contrato para webhooks
 */
export const WebhookContract = {
  /**
   * Valida evento webhook completo
   */
  validateEvent(data: unknown): WebhookEvent {
    return WebhookEventSchema.parse(data);
  },

  /**
   * Valida apenas dados base do evento
   */
  validateEventBase(data: unknown): z.infer<typeof WebhookEventBaseSchema> {
    return WebhookEventBaseSchema.parse(data);
  },

  /**
   * Verifica se é evento de compra
   */
  isPurchaseEvent(event: WebhookEvent): boolean {
    return event.event.startsWith('PURCHASE_');
  },

  /**
   * Verifica se é evento de assinatura
   */
  isSubscriptionEvent(event: WebhookEvent): boolean {
    return event.event.startsWith('SUBSCRIPTION_') || event.event === 'SWITCH_PLAN';
  },

  /**
   * Verifica se é evento de área de membros
   */
  isClubEvent(event: WebhookEvent): boolean {
    return event.event.startsWith('CLUB_');
  },

  /**
   * Extrai tipo de evento tipado
   */
  getEventType(event: WebhookEvent): WebhookEventType | string {
    return WebhookEventType[event.event as keyof typeof WebhookEventType] || event.event;
  },

  /**
   * Verifica se evento tem dados de assinatura
   */
  hasSubscriptionData(event: WebhookEvent): event is WebhookEvent & { data: { subscription: WebhookSubscription } } {
    return event.data.subscription !== undefined;
  },
};