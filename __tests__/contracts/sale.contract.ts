/**
 * Contrato da API para Vendas
 */

import { z } from 'zod';

/**
 * Schema de Venda Hotmart
 */
export const SaleSchema = z.object({
  transaction: z.string().regex(/^HP\d{14}$/), // Formato HP + 14 dígitos
  product: z.object({
    id: z.string(),
    name: z.string(),
  }),
  buyer: z.object({
    name: z.string(),
    email: z.string().email(),
  }),
  price: z.object({
    value: z.number().nonnegative(),
    currency_code: z.string().length(3),
  }),
  commission: z.object({
    value: z.number().nonnegative(),
    currency_code: z.string().length(3),
  }),
  status: z.string(),
  payment: z.object({
    type: z.string(),
    installments_number: z.number().int().min(1),
  }),
  purchase_date: z.number().int().positive(),
});

/**
 * Schema de Comissão
 */
export const CommissionSchema = z.object({
  transaction: z.string(),
  product: z.object({
    id: z.string(),
    name: z.string(),
  }),
  commission: z.object({
    value: z.number().nonnegative(),
    currency_code: z.string().length(3),
    source: z.enum(['PRODUCER', 'AFFILIATE', 'CO_PRODUCTION']),
  }),
  status: z.string(),
  date: z.number().int().positive(),
});

/**
 * Schema de detalhamento de preços
 */
export const PriceDetailsSchema = z.object({
  transaction: z.string(),
  product_price: z.number().nonnegative(),
  producer_commission: z.number().nonnegative(),
  affiliate_commission: z.number().nonnegative().optional(),
  platform_fee: z.number().nonnegative(),
  taxes: z.object({
    total: z.number().nonnegative(),
    details: z.array(z.object({
      name: z.string(),
      value: z.number().nonnegative(),
    })).optional(),
  }).optional(),
  net_value: z.number().nonnegative(),
  currency_code: z.string().length(3),
});

/**
 * Tipos TypeScript inferidos
 */
export type Sale = z.infer<typeof SaleSchema>;
export type Commission = z.infer<typeof CommissionSchema>;
export type PriceDetails = z.infer<typeof PriceDetailsSchema>;

/**
 * Status conhecidos de venda
 */
export enum SaleStatus {
  APPROVED = 'APPROVED',
  COMPLETE = 'COMPLETE',
  CANCELED = 'CANCELED',
  REFUNDED = 'REFUNDED',
  CHARGEBACK = 'CHARGEBACK',
  DISPUTE = 'DISPUTE',
  EXPIRED = 'EXPIRED',
  WAITING_PAYMENT = 'WAITING_PAYMENT',
}

/**
 * Tipos de pagamento
 */
export enum PaymentType {
  CREDIT_CARD = 'CREDIT_CARD',
  DEBIT_CARD = 'DEBIT_CARD',
  BILLET = 'BILLET',
  PIX = 'PIX',
  PAYPAL = 'PAYPAL',
  BANK_TRANSFER = 'BANK_TRANSFER',
}

/**
 * Validadores de contrato
 */
export const SaleContract = {
  /**
   * Valida uma venda
   */
  validateSale(data: unknown): Sale {
    return SaleSchema.parse(data);
  },

  /**
   * Valida comissão
   */
  validateCommission(data: unknown): Commission {
    return CommissionSchema.parse(data);
  },

  /**
   * Valida detalhamento de preços
   */
  validatePriceDetails(data: unknown): PriceDetails {
    return PriceDetailsSchema.parse(data);
  },

  /**
   * Verifica se venda foi aprovada
   */
  isApproved(sale: Sale): boolean {
    return sale.status === SaleStatus.APPROVED || sale.status === SaleStatus.COMPLETE;
  },

  /**
   * Verifica se venda foi reembolsada
   */
  isRefunded(sale: Sale): boolean {
    return sale.status === SaleStatus.REFUNDED;
  },

  /**
   * Calcula valor líquido da venda
   */
  getNetValue(sale: Sale): number {
    return sale.price.value - sale.commission.value;
  },

  /**
   * Verifica se é parcelado
   */
  isInstallment(sale: Sale): boolean {
    return sale.payment.installments_number > 1;
  },
};