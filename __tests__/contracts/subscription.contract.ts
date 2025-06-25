/**
 * Contrato da API para Assinaturas
 */

import { z } from 'zod';

/**
 * Schema da Assinatura Hotmart
 */
export const SubscriptionSchema = z.object({
  subscriber_code: z.string(),
  subscription_id: z.string(),
  status: z.string(), // API permite vários status customizados
  accession_date: z.number().int().positive(),
  end_date: z.number().int().positive().optional(),
  product: z.object({
    id: z.string(),
    name: z.string(),
  }),
  subscriber: z.object({
    name: z.string(),
    email: z.string().email(),
  }),
  price: z.object({
    value: z.number().nonnegative(),
    currency_code: z.string().length(3),
  }),
  recurrency_period: z.number().int().positive(),
  trial: z.boolean(),
});

/**
 * Schema para transação de assinatura
 */
export const SubscriptionTransactionSchema = z.object({
  transaction: z.string(),
  transaction_date: z.number().int().positive(),
  status: z.string(),
  value: z.number().nonnegative(),
  payment_type: z.string(),
  installments_number: z.number().int().min(1),
  product: z.object({
    id: z.string(),
    name: z.string(),
  }),
});

/**
 * Schema para cancelamento em lote
 */
export const BatchCancellationRequestSchema = z.object({
  subscriber_code_list: z.array(z.string()).min(1).max(50),
  send_email: z.boolean().optional(),
});

/**
 * Schema para resposta de cancelamento em lote
 */
export const BatchCancellationResponseSchema = z.object({
  success: z.array(z.string()),
  errors: z.array(z.object({
    subscriber_code: z.string(),
    message: z.string(),
  })),
});

/**
 * Tipos TypeScript inferidos
 */
export type Subscription = z.infer<typeof SubscriptionSchema>;
export type SubscriptionTransaction = z.infer<typeof SubscriptionTransactionSchema>;
export type BatchCancellationRequest = z.infer<typeof BatchCancellationRequestSchema>;
export type BatchCancellationResponse = z.infer<typeof BatchCancellationResponseSchema>;

/**
 * Status conhecidos de assinatura
 */
export enum SubscriptionStatus {
  ACTIVE = 'ACTIVE',
  CANCELLED = 'CANCELLED',
  EXPIRED = 'EXPIRED',
  TRIAL = 'TRIAL',
  PAST_DUE = 'PAST_DUE',
  SUSPENDED = 'SUSPENDED',
}

/**
 * Validadores de contrato
 */
export const SubscriptionContract = {
  /**
   * Valida uma assinatura
   */
  validateSubscription(data: unknown): Subscription {
    return SubscriptionSchema.parse(data);
  },

  /**
   * Valida uma transação
   */
  validateTransaction(data: unknown): SubscriptionTransaction {
    return SubscriptionTransactionSchema.parse(data);
  },

  /**
   * Valida requisição de cancelamento em lote
   */
  validateBatchCancellationRequest(data: unknown): BatchCancellationRequest {
    return BatchCancellationRequestSchema.parse(data);
  },

  /**
   * Valida resposta de cancelamento em lote
   */
  validateBatchCancellationResponse(data: unknown): BatchCancellationResponse {
    return BatchCancellationResponseSchema.parse(data);
  },

  /**
   * Verifica se assinatura está ativa
   */
  isActive(subscription: Subscription): boolean {
    return subscription.status === SubscriptionStatus.ACTIVE;
  },

  /**
   * Verifica se assinatura está em trial
   */
  isInTrial(subscription: Subscription): boolean {
    return subscription.trial || subscription.status === SubscriptionStatus.TRIAL;
  },

  /**
   * Calcula dias restantes da assinatura
   */
  getDaysRemaining(subscription: Subscription): number | null {
    if (!subscription.end_date) return null;
    const now = Date.now();
    const remaining = subscription.end_date - now;
    return Math.ceil(remaining / (1000 * 60 * 60 * 24));
  },
};