import { ILoadOptionsFunctions, INodePropertyOptions } from 'n8n-workflow';

// Importar o sistema de cache avançado
import { LoadOptionsCache } from '../helpers/loadOptionsCache';

/**
 * Get subscription status options
 * Provides AI-friendly status options with descriptions
 */
export async function getSubscriptionStatuses(
  this: ILoadOptionsFunctions
): Promise<INodePropertyOptions[]> {
  return LoadOptionsCache.get('subscription_statuses', async () => {
    return [
      { name: 'Ativa', value: 'ACTIVE', description: 'Assinatura ativa e em dia com pagamentos' },
      { name: 'Inativa (Nunca Iniciada)', value: 'INACTIVE', description: 'Assinatura criada mas nunca foi ativada' },
      { name: 'Pagamento Atrasado', value: 'DELAYED', description: 'Assinatura com pagamento em atraso' },
      { name: 'Cancelada pelo Cliente', value: 'CANCELLED_BY_CUSTOMER', description: 'Assinatura cancelada pelo próprio cliente' },
      { name: 'Cancelada pelo Vendedor', value: 'CANCELLED_BY_SELLER', description: 'Assinatura cancelada pelo vendedor/produtor' },
      { name: 'Cancelada pelo Admin', value: 'CANCELLED_BY_ADMIN', description: 'Assinatura cancelada por administrador' },
      { name: 'Iniciada', value: 'STARTED', description: 'Assinatura iniciada recentemente' },
      { name: 'Vencida', value: 'OVERDUE', description: 'Assinatura vencida e sem renovação' }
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

/**
 * Get billing types for subscription transactions
 * Types of charges in Hotmart subscriptions
 */
export async function getBillingTypes(
  this: ILoadOptionsFunctions
): Promise<INodePropertyOptions[]> {
  return LoadOptionsCache.get('billing_types', async () => {
    return [
      { 
        name: 'Assinatura', 
        value: 'SUBSCRIPTION',
        description: 'Pagamento recorrente de assinatura regular' 
      },
      { 
        name: 'Parcelamento Inteligente', 
        value: 'SMART_INSTALLMENT',
        description: 'Cobrança de parcelamento inteligente' 
      },
      { 
        name: 'Recuperação Inteligente', 
        value: 'SMART_RECOVERY',
        description: 'Cobrança de recuperação de assinatura' 
      },
    ];
  });
}

/**
 * Get recurrency status options
 * Status of recurring payments
 */
export async function getRecurrencyStatuses(
  this: ILoadOptionsFunctions
): Promise<INodePropertyOptions[]> {
  return LoadOptionsCache.get('recurrency_statuses', async () => {
    return [
      { 
        name: 'Pago', 
        value: 'PAID',
        description: 'Cobrança recorrente realizada com sucesso' 
      },
      { 
        name: 'Não Pago', 
        value: 'NOT_PAID',
        description: 'Cobrança recorrente ainda não foi paga' 
      },
      { 
        name: 'Contestado', 
        value: 'CLAIMED',
        description: 'Cobrança foi contestada pelo cliente' 
      },
      { 
        name: 'Reembolsado', 
        value: 'REFUNDED',
        description: 'Cobrança foi reembolsada' 
      },
      { 
        name: 'Chargeback', 
        value: 'CHARGEBACK',
        description: 'Chargeback foi solicitado pelo banco' 
      },
    ];
  });
}

/**
 * Get purchase status options  
 * Status of purchase transactions
 */
export async function getPurchaseStatuses(
  this: ILoadOptionsFunctions
): Promise<INodePropertyOptions[]> {
  return LoadOptionsCache.get('purchase_statuses', async () => {
    return [
      { 
        name: 'Aprovada', 
        value: 'APPROVED',
        description: 'Compra aprovada e processada com sucesso' 
      },
      { 
        name: 'Bloqueada', 
        value: 'BLOCKED',
        description: 'Compra foi bloqueada por segurança' 
      },
      { 
        name: 'Cancelada', 
        value: 'CANCELLED',
        description: 'Compra foi cancelada' 
      },
      { 
        name: 'Chargeback', 
        value: 'CHARGEBACK',
        description: 'Chargeback foi solicitado' 
      },
      { 
        name: 'Completa', 
        value: 'COMPLETE',
        description: 'Compra finalizada completamente' 
      },
      { 
        name: 'Expirada', 
        value: 'EXPIRED',
        description: 'Compra expirou sem pagamento' 
      },
      { 
        name: 'Sem Fundos', 
        value: 'NO_FUNDS',
        description: 'Pagamento recusado por falta de fundos' 
      },
      { 
        name: 'Vencida', 
        value: 'OVERDUE',
        description: 'Pagamento está em atraso' 
      },
      { 
        name: 'Parcialmente Reembolsada', 
        value: 'PARTIALLY_REFUNDED',
        description: 'Parte do valor foi reembolsado' 
      },
      { 
        name: 'Pré-Pedido', 
        value: 'PRE_ORDER',
        description: 'Pedido criado antes do lançamento' 
      },
      { 
        name: 'Boleto Impresso', 
        value: 'PRINTED_BILLET',
        description: 'Boleto foi gerado e impresso' 
      },
      { 
        name: 'Processando Transação', 
        value: 'PROCESSING_TRANSACTION',
        description: 'Transação está sendo processada' 
      },
      { 
        name: 'Contestada', 
        value: 'PROTESTED',
        description: 'Pagamento foi contestado' 
      },
      { 
        name: 'Reembolsada', 
        value: 'REFUNDED',
        description: 'Compra foi totalmente reembolsada' 
      },
      { 
        name: 'Iniciada', 
        value: 'STARTED',
        description: 'Compra foi iniciada' 
      },
      { 
        name: 'Em Análise', 
        value: 'UNDER_ANALISYS',
        description: 'Compra está em análise antifraude' 
      },
      { 
        name: 'Aguardando Pagamento', 
        value: 'WAITING_PAYMENT',
        description: 'Aguardando confirmação do pagamento' 
      },
      { 
        name: 'Disputa', 
        value: 'DISPUTE',
        description: 'Compra está em disputa' 
      },
    ];
  });
}

/**
 * Get payment types for transactions
 * Payment methods available in Hotmart
 */
export async function getPaymentTypes(
  this: ILoadOptionsFunctions
): Promise<INodePropertyOptions[]> {
  return LoadOptionsCache.get('payment_types', async () => {
    return [
      { 
        name: 'Boleto', 
        value: 'BILLET',
        description: 'Boleto bancário para pagamento' 
      },
      { 
        name: 'Pagamento à Vista', 
        value: 'CASH_PAYMENT',
        description: 'Pagamento à vista em dinheiro' 
      },
      { 
        name: 'Cartão de Crédito', 
        value: 'CREDIT_CARD',
        description: 'Pagamento com cartão de crédito' 
      },
      { 
        name: 'Transferência Bancária', 
        value: 'DIRECT_BANK_TRANSFER',
        description: 'Transferência direta entre bancos' 
      },
      { 
        name: 'Débito Direto', 
        value: 'DIRECT_DEBIT',
        description: 'Débito automático em conta' 
      },
      { 
        name: 'Boleto Financiado', 
        value: 'FINANCED_BILLET',
        description: 'Boleto com financiamento' 
      },
      { 
        name: 'Parcelamento Financiado', 
        value: 'FINANCED_INSTALLMENT',
        description: 'Pagamento parcelado financiado' 
      },
      { 
        name: 'Google Pay', 
        value: 'GOOGLE_PAY',
        description: 'Pagamento via Google Pay' 
      },
      { 
        name: 'Hotcard', 
        value: 'HOTCARD',
        description: 'Cartão pré-pago da Hotmart' 
      },
      { 
        name: 'Híbrido', 
        value: 'HYBRID',
        description: 'Combinação de métodos de pagamento' 
      },
      { 
        name: 'Transferência Manual', 
        value: 'MANUAL_TRANSFER',
        description: 'Transferência manual entre contas' 
      },
      { 
        name: 'PayPal', 
        value: 'PAYPAL',
        description: 'Pagamento via PayPal nacional' 
      },
      { 
        name: 'PayPal Internacional', 
        value: 'PAYPAL_INTERNACIONAL',
        description: 'Pagamento via PayPal internacional' 
      },
      { 
        name: 'PicPay', 
        value: 'PICPAY',
        description: 'Pagamento via carteira digital PicPay' 
      },
      { 
        name: 'PIX', 
        value: 'PIX',
        description: 'Pagamento instantâneo via PIX' 
      },
      { 
        name: 'Samsung Pay', 
        value: 'SAMSUNG_PAY',
        description: 'Pagamento via Samsung Pay' 
      },
      { 
        name: 'Wallet', 
        value: 'WALLET',
        description: 'Carteira digital genérica' 
      },
      { 
        name: 'Saldo Hotmart', 
        value: 'BALANCE_HOTMART',
        description: 'Pagamento com saldo da conta Hotmart' 
      },
    ];
  });
}