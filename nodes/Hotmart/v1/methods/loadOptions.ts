import type { ILoadOptionsFunctions, INodePropertyOptions } from 'n8n-workflow';

// Mapeamento de status para português
const statusMap: Record<string, string> = {
  'ACTIVE': 'Ativo',
  'CHANGES_PENDING_ON_PRODUCT': 'Alterações Pendentes',
  'DELETED': 'Excluído',
  'DRAFT': 'Rascunho',
  'IN_REVIEW': 'Em Análise',
  'NOT_APPROVED': 'Não Aprovado',
  'PAUSED': 'Pausado',
  'PUBLISHED': 'Publicado'
};

// Importar as novas funções do loadOptionsEnhanced
export {
  getSubscriptionStatuses,
  getTimeRangePresets,
  getPaymentMethods,
  getCurrencies,
  getCouponTypes,
  getEventTypes,
  getBillingCycles,
  getRefundReasons,
  getBillingTypes,
  getRecurrencyStatuses,
  getPurchaseStatuses,
  getPaymentTypes
} from './loadOptionsEnhanced';

export async function getProducts(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
  const returnData: INodePropertyOptions[] = [];
  const endpoint = 'https://developers.hotmart.com/products/api/v1/products';

  try {
    // Debug: Log antes da chamada
    if (this.logger) {
      this.logger.info('LoadOptions: Buscando produtos', { endpoint });
    }
    
    // Usar o método httpRequestWithAuthentication diretamente
    const response = await this.helpers.httpRequestWithAuthentication.call(
      this,
      'hotmartOAuth2Api',
      {
        method: 'GET',
        url: endpoint,
        qs: { max_results: 100 },
      }
    );

    if (response && response.items && Array.isArray(response.items)) {
      for (const product of response.items) {
        const statusLabel = statusMap[product.status] || product.status || 'Status Desconhecido';
        returnData.push({
          name: `${product.id} - ${product.name} (${statusLabel})`,
          value: product.id,
        });
      }
    }
  } catch (error: unknown) {
    // Log mais detalhado do erro
    const apiError = error as { response?: { data?: { message?: string }; status?: number }; message?: string };
    const errorMessage = apiError.response?.data?.message || apiError.message || 'Erro desconhecido';
    const statusCode = apiError.response?.status || 'N/A';
    
    if (this.logger) {
      this.logger.error('Erro ao buscar produtos Hotmart', { 
        error: errorMessage,
        statusCode,
        endpoint 
      });
    }
    
    // Retorna uma opção mais detalhada para depuração
    returnData.push({
      name: `[ERRO ${statusCode}] ${errorMessage}`,
      value: 'erro',
    });
  }

  // Se não retornou nada, adicionar mensagem
  if (returnData.length === 0) {
    returnData.push({
      name: '[INFO] Nenhum produto encontrado',
      value: '',
    });
  }

  return returnData;
}

export async function getSubscriptionProducts(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
  const returnData: INodePropertyOptions[] = [];
  const endpoint = 'https://developers.hotmart.com/products/api/v1/products';

  try {
    // Debug: Log antes da chamada
    if (this.logger) {
      this.logger.info('LoadOptions: Buscando produtos de assinatura', { endpoint });
    }
    
    // Usar o método httpRequestWithAuthentication diretamente
    const response = await this.helpers.httpRequestWithAuthentication.call(
      this,
      'hotmartOAuth2Api',
      {
        method: 'GET',
        url: endpoint,
        qs: { max_results: 100 },
      }
    );

    if (response && response.items && Array.isArray(response.items)) {
      for (const product of response.items) {
        // Filtrar apenas produtos de assinatura
        if (product.is_subscription === true) {
          const statusLabel = statusMap[product.status] || product.status || 'Status Desconhecido';
          returnData.push({
            name: `${product.id} - ${product.name} (${statusLabel})`,
            value: product.id,
          });
        }
      }
    }
    
    // Se não houver produtos de assinatura, adicionar mensagem informativa
    if (returnData.length === 0) {
      returnData.push({
        name: '[INFO] Nenhum produto de assinatura encontrado',
        value: '',
      });
    }
  } catch (error: unknown) {
    // Log mais detalhado do erro
    const apiError = error as { response?: { data?: { message?: string }; status?: number }; message?: string };
    const errorMessage = apiError.response?.data?.message || apiError.message || 'Erro desconhecido';
    const statusCode = apiError.response?.status || 'N/A';
    
    if (this.logger) {
      this.logger.error('Erro ao buscar produtos de assinatura Hotmart', { 
        error: errorMessage,
        statusCode,
        endpoint 
      });
    }
    
    // Retorna uma opção mais detalhada para depuração
    returnData.push({
      name: `[ERRO ${statusCode}] ${errorMessage}`,
      value: 'erro',
    });
  }

  return returnData;
}

export async function getClubSubdomains(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
  // Por enquanto, retornar opções estáticas comuns
  // Em uma implementação futura, isso poderia buscar da API Hotmart
  return [
    {
      name: 'Área Principal',
      value: 'area-principal',
      description: 'Sua área de membros principal',
    },
    {
      name: 'Área Premium',
      value: 'area-premium',
      description: 'Área de membros premium/VIP',
    },
    {
      name: 'Área de Testes',
      value: 'area-testes',
      description: 'Área de membros para testes',
    },
    {
      name: 'Digite Manualmente',
      value: 'manual',
      description: 'Use a opção "Inserir Subdomínio" para digitar um subdomínio customizado',
    },
  ];
}

// Método específico para buscar apenas produtos do tipo ETICKET (eventos)
export async function getEventProducts(
  this: ILoadOptionsFunctions
): Promise<INodePropertyOptions[]> {
  const returnData: INodePropertyOptions[] = [];
  const endpoint = 'https://developers.hotmart.com/products/api/v1/products';

  try {
    // Usar o método httpRequestWithAuthentication diretamente
    const response = await this.helpers.httpRequestWithAuthentication.call(
      this,
      'hotmartOAuth2Api',
      {
        method: 'GET',
        url: endpoint,
        qs: { max_results: 100, format: 'ETICKET' },
      }
    );

    if (response && response.items && Array.isArray(response.items)) {
      for (const product of response.items) {
        const statusLabel = statusMap[product.status] || product.status || 'Status Desconhecido';
        returnData.push({
          name: `${product.id} - ${product.name} (${statusLabel})`,
          value: product.id,
        });
      }
    }
  } catch (error) {
    this.logger.error('Erro ao buscar eventos Hotmart', { error });
    // Retorna uma opção de teste para depuração
    returnData.push({
      name: '[ERRO] Não foi possível buscar eventos',
      value: 'erro',
    });
  }

  // Se não houver eventos, exibir uma mensagem
  if (returnData.length === 0 || (returnData.length === 1 && returnData[0].value === 'erro')) {
    returnData.push({
      name: 'Nenhum evento (ETICKET) encontrado',
      value: '',
    });
  }

  return returnData;
}

// Método para carregar cupons baseado no produto selecionado
export async function getCouponsByProduct(
  this: ILoadOptionsFunctions
): Promise<INodePropertyOptions[]> {
  const returnData: INodePropertyOptions[] = [];
  const productId = this.getCurrentNodeParameter('product_id') as string;

  if (!productId || productId === '') {
    return [{ name: 'Selecione um produto primeiro', value: '' }];
  }

  try {
    const response = await this.helpers.httpRequestWithAuthentication.call(
      this,
      'hotmartOAuth2Api',
      {
        method: 'GET',
        url: `https://developers.hotmart.com/products/api/v1/coupon/product/${productId}`,
        qs: { max_results: 100 },
      }
    );

    if (response && response.items && Array.isArray(response.items)) {
      if (response.items.length === 0) {
        returnData.push({
          name: 'Nenhum cupom encontrado para este produto',
          value: '',
        });
      } else {
        for (const coupon of response.items) {
          const status = coupon.status || 'unknown';
          const discount = coupon.discount ? `${(coupon.discount * 100).toFixed(0)}%` : '';
          const name = `${coupon.coupon_code} - ${discount} (${status})`;

          returnData.push({
            name,
            value: coupon.id,
            description: `ID: ${coupon.id}`,
          });
        }
      }
    }
  } catch (error) {
    this.logger.error('Erro ao buscar cupons', { error });
    returnData.push({
      name: '[ERRO] Não foi possível buscar cupons',
      value: 'erro',
    });
  }

  if (returnData.length === 0) {
    returnData.push({
      name: 'Nenhum cupom encontrado',
      value: '',
    });
  }

  return returnData;
}
