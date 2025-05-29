import { ILoadOptionsFunctions, INodePropertyOptions } from 'n8n-workflow';
import { CacheEntry } from '../types/ai.types';

/**
 * Cache system for LoadOptions to improve performance
 */
export class LoadOptionsCache {
  private static cache = new Map<string, CacheEntry>();
  private static DEFAULT_TTL = 5 * 60 * 1000; // 5 minutes

  /**
   * Get cached data or fetch if expired
   */
  static async get<T>(
    key: string,
    fetcher: () => Promise<T>,
    ttl: number = this.DEFAULT_TTL
  ): Promise<T> {
    const cached = this.cache.get(key);
    
    if (cached && Date.now() - cached.timestamp < ttl) {
      return cached.data as T;
    }

    const data = await fetcher();
    this.cache.set(key, {
      data,
      timestamp: Date.now()
    });

    return data;
  }

  /**
   * Clear specific cache entry
   */
  static clear(key: string): void {
    this.cache.delete(key);
  }

  /**
   * Clear all cache
   */
  static clearAll(): void {
    this.cache.clear();
  }
}

/**
 * Get subscription status options
 * Provides AI-friendly status options with descriptions
 */
export async function getSubscriptionStatuses(
  this: ILoadOptionsFunctions
): Promise<INodePropertyOptions[]> {
  return LoadOptionsCache.get('subscription_statuses', async () => {
    return [
      { 
        name: 'Ativa', 
        value: 'ACTIVE', 
        description: 'Assinatura está ativa e pagamentos em dia' 
      },
      { 
        name: 'Cancelada', 
        value: 'CANCELED', 
        description: 'Assinatura foi cancelada pelo cliente ou administrador' 
      },
      { 
        name: 'Atrasada', 
        value: 'DELAYED', 
        description: 'Pagamento em atraso mas ainda recuperável' 
      },
      { 
        name: 'Expirada', 
        value: 'EXPIRED', 
        description: 'Assinatura expirou e não pode ser renovada' 
      },
      { 
        name: 'Suspensa', 
        value: 'SUSPENDED', 
        description: 'Temporariamente suspensa (ex: aguardando pagamento)' 
      },
      { 
        name: 'Inativa', 
        value: 'INACTIVE', 
        description: 'Assinatura criada mas nunca ativada' 
      },
      { 
        name: 'Teste', 
        value: 'TRIAL', 
        description: 'Período de teste gratuito' 
      }
    ];
  });
}

/**
 * Get time range presets for date filters
 * Provides common date ranges for easy selection
 */
export async function getTimeRangePresets(
  this: ILoadOptionsFunctions
): Promise<INodePropertyOptions[]> {
  const now = new Date();
  
  // Helper to format date
  const formatDate = (date: Date) => date.toISOString().split('T')[0];
  
  // Helper to get start of period
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfYear = new Date(now.getFullYear(), 0, 1);
  const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  
  const presets = [
    { 
      name: 'Hoje', 
      value: JSON.stringify({
        start: formatDate(now),
        end: formatDate(now)
      }),
      description: 'Apenas dados de hoje'
    },
    { 
      name: 'Ontem', 
      value: JSON.stringify({
        start: formatDate(new Date(now.getTime() - 24 * 60 * 60 * 1000)),
        end: formatDate(new Date(now.getTime() - 24 * 60 * 60 * 1000))
      }),
      description: 'Apenas dados de ontem'
    },
    { 
      name: 'Últimos 7 dias', 
      value: JSON.stringify({
        start: formatDate(new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)),
        end: formatDate(now)
      }),
      description: 'Última semana incluindo hoje'
    },
    { 
      name: 'Últimos 30 dias', 
      value: JSON.stringify({
        start: formatDate(new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)),
        end: formatDate(now)
      }),
      description: 'Último mês incluindo hoje'
    },
    { 
      name: 'Últimos 90 dias', 
      value: JSON.stringify({
        start: formatDate(new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000)),
        end: formatDate(now)
      }),
      description: 'Últimos 3 meses incluindo hoje'
    },
    { 
      name: 'Mês atual', 
      value: JSON.stringify({
        start: formatDate(startOfMonth),
        end: formatDate(now)
      }),
      description: 'Do início do mês até hoje'
    },
    { 
      name: 'Mês passado', 
      value: JSON.stringify({
        start: formatDate(startOfLastMonth),
        end: formatDate(new Date(startOfMonth.getTime() - 1))
      }),
      description: 'Mês anterior completo'
    },
    { 
      name: 'Ano atual', 
      value: JSON.stringify({
        start: formatDate(startOfYear),
        end: formatDate(now)
      }),
      description: 'Do início do ano até hoje'
    },
  ];
  
  return presets;
}

/**
 * Get payment methods
 * Common payment methods used in Hotmart
 */
export async function getPaymentMethods(
  this: ILoadOptionsFunctions
): Promise<INodePropertyOptions[]> {
  return LoadOptionsCache.get('payment_methods', async () => {
    return [
      { 
        name: 'Cartão de Crédito', 
        value: 'CREDIT_CARD',
        description: 'Pagamento via cartão de crédito' 
      },
      { 
        name: 'Boleto Bancário', 
        value: 'BILLET',
        description: 'Pagamento via boleto' 
      },
      { 
        name: 'PIX', 
        value: 'PIX',
        description: 'Pagamento instantâneo via PIX' 
      },
      { 
        name: 'PayPal', 
        value: 'PAYPAL',
        description: 'Pagamento via PayPal' 
      },
      { 
        name: 'Débito em Conta', 
        value: 'DEBIT',
        description: 'Débito direto em conta bancária' 
      },
      { 
        name: 'Transferência Bancária', 
        value: 'BANK_TRANSFER',
        description: 'Transferência entre contas' 
      },
    ];
  });
}

/**
 * Get currency options
 * Currencies supported by Hotmart
 */
export async function getCurrencies(
  this: ILoadOptionsFunctions
): Promise<INodePropertyOptions[]> {
  return LoadOptionsCache.get('currencies', async () => {
    return [
      { 
        name: 'Real Brasileiro (BRL)', 
        value: 'BRL',
        description: 'Moeda brasileira' 
      },
      { 
        name: 'Dólar Americano (USD)', 
        value: 'USD',
        description: 'Moeda americana' 
      },
      { 
        name: 'Euro (EUR)', 
        value: 'EUR',
        description: 'Moeda europeia' 
      },
      { 
        name: 'Peso Mexicano (MXN)', 
        value: 'MXN',
        description: 'Moeda mexicana' 
      },
      { 
        name: 'Peso Colombiano (COP)', 
        value: 'COP',
        description: 'Moeda colombiana' 
      },
    ];
  });
}

/**
 * Get coupon types
 * Types of discount coupons available
 */
export async function getCouponTypes(
  this: ILoadOptionsFunctions
): Promise<INodePropertyOptions[]> {
  return LoadOptionsCache.get('coupon_types', async () => {
    return [
      { 
        name: 'Percentual', 
        value: 'PERCENTAGE',
        description: 'Desconto em percentual do valor' 
      },
      { 
        name: 'Valor Fixo', 
        value: 'FIXED',
        description: 'Desconto de valor fixo' 
      },
      { 
        name: 'Frete Grátis', 
        value: 'FREE_SHIPPING',
        description: 'Isenção de taxa de entrega' 
      },
    ];
  });
}

/**
 * Get event types for webhooks/triggers
 * Common event types in Hotmart
 */
export async function getEventTypes(
  this: ILoadOptionsFunctions
): Promise<INodePropertyOptions[]> {
  return LoadOptionsCache.get('event_types', async () => {
    return [
      // Purchase events
      { 
        name: 'Compra Aprovada', 
        value: 'PURCHASE_APPROVED',
        description: 'Quando uma compra é aprovada' 
      },
      { 
        name: 'Compra Completa', 
        value: 'PURCHASE_COMPLETE',
        description: 'Quando uma compra é finalizada com sucesso' 
      },
      { 
        name: 'Compra Cancelada', 
        value: 'PURCHASE_CANCELED',
        description: 'Quando uma compra é cancelada' 
      },
      { 
        name: 'Compra Reembolsada', 
        value: 'PURCHASE_REFUNDED',
        description: 'Quando um reembolso é processado' 
      },
      { 
        name: 'Compra Protestada', 
        value: 'PURCHASE_PROTEST',
        description: 'Quando há uma disputa/chargeback' 
      },
      
      // Subscription events
      { 
        name: 'Assinatura Cancelada', 
        value: 'SUBSCRIPTION_CANCELLATION',
        description: 'Quando uma assinatura é cancelada' 
      },
      { 
        name: 'Mudança de Plano', 
        value: 'SWITCH_PLAN',
        description: 'Quando o plano de assinatura é alterado' 
      },
      { 
        name: 'Renovação de Assinatura', 
        value: 'SUBSCRIPTION_RENEWAL',
        description: 'Quando uma assinatura é renovada' 
      },
      
      // Payment events
      { 
        name: 'Boleto Impresso', 
        value: 'PURCHASE_BILLET_PRINTED',
        description: 'Quando um boleto é gerado' 
      },
      { 
        name: 'PIX Gerado', 
        value: 'PURCHASE_PIX_GENERATED',
        description: 'Quando um código PIX é gerado' 
      },
      
      // Member area events
      { 
        name: 'Primeiro Acesso', 
        value: 'CLUB_FIRST_ACCESS',
        description: 'Primeiro acesso à área de membros' 
      },
      { 
        name: 'Módulo Completado', 
        value: 'CLUB_MODULE_COMPLETED',
        description: 'Quando um módulo é concluído' 
      },
    ];
  });
}

/**
 * Get billing cycle options
 * Common billing cycles for subscriptions
 */
export async function getBillingCycles(
  this: ILoadOptionsFunctions
): Promise<INodePropertyOptions[]> {
  return LoadOptionsCache.get('billing_cycles', async () => {
    return [
      { 
        name: 'Mensal', 
        value: 'MONTHLY',
        description: 'Cobrança a cada mês' 
      },
      { 
        name: 'Bimestral', 
        value: 'BIMONTHLY',
        description: 'Cobrança a cada 2 meses' 
      },
      { 
        name: 'Trimestral', 
        value: 'QUARTERLY',
        description: 'Cobrança a cada 3 meses' 
      },
      { 
        name: 'Semestral', 
        value: 'SEMIANNUAL',
        description: 'Cobrança a cada 6 meses' 
      },
      { 
        name: 'Anual', 
        value: 'ANNUAL',
        description: 'Cobrança a cada ano' 
      },
      { 
        name: 'Semanal', 
        value: 'WEEKLY',
        description: 'Cobrança a cada semana' 
      },
    ];
  });
}

/**
 * Get refund reason options
 * Common reasons for refund requests
 */
export async function getRefundReasons(
  this: ILoadOptionsFunctions
): Promise<INodePropertyOptions[]> {
  return LoadOptionsCache.get('refund_reasons', async () => {
    return [
      { 
        name: 'Solicitação do Cliente', 
        value: 'CUSTOMER_REQUEST',
        description: 'Cliente solicitou o reembolso' 
      },
      { 
        name: 'Produto Não Entregue', 
        value: 'NOT_DELIVERED',
        description: 'Produto não foi entregue ou acessado' 
      },
      { 
        name: 'Insatisfação', 
        value: 'DISSATISFACTION',
        description: 'Cliente insatisfeito com o produto' 
      },
      { 
        name: 'Erro no Pedido', 
        value: 'ORDER_ERROR',
        description: 'Erro no processamento do pedido' 
      },
      { 
        name: 'Cobrança Duplicada', 
        value: 'DUPLICATE_CHARGE',
        description: 'Cliente foi cobrado mais de uma vez' 
      },
      { 
        name: 'Garantia', 
        value: 'WARRANTY',
        description: 'Dentro do prazo de garantia' 
      },
    ];
  });
}