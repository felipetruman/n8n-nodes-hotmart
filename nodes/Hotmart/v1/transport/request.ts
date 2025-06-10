import {
  IExecuteFunctions,
  IHookFunctions,
  IWebhookFunctions,
  IHttpRequestOptions,
  IDataObject,
  IHttpRequestMethods,
  ILoadOptionsFunctions,
  NodeApiError,
} from 'n8n-workflow';
import { ERROR_HINTS, getErrorMessageByStatus, createErrorMessage } from '../constants/errors';
import { processDateParameters } from '../helpers/dateUtils';

/**
 * Makes an authenticated HTTP request to the Hotmart API
 * @param {IExecuteFunctions | IHookFunctions | IWebhookFunctions | ILoadOptionsFunctions} this - n8n execution context
 * @param {string} method - HTTP method (GET, POST, PUT, DELETE, etc.)
 * @param {string} endpoint - API endpoint path (e.g., '/payments/api/v1/subscriptions')
 * @param {any} [body={}] - Request body for POST/PUT requests
 * @param {object} [query={}] - Query parameters to append to the URL
 * @returns {Promise<any>} Response data from the API
 * @throws {NodeApiError} When the API request fails with error details
 * @description Handles OAuth2 authentication automatically using stored credentials.
 * Selects the appropriate base URL based on environment (production/sandbox).
 * @example
 * // GET request
 * const subscriptions = await hotmartApiRequest.call(
 *   this, 'GET', '/payments/api/v1/subscriptions', {}, { max_results: 10 }
 * );
 *
 * @example
 * // POST request
 * const result = await hotmartApiRequest.call(
 *   this, 'POST', '/products/api/v1/coupons', { code: 'DISCOUNT10', discount_type: 'PERCENTAGE' }
 * );
 */
export async function hotmartApiRequest<T>(
  this: IExecuteFunctions | IHookFunctions | IWebhookFunctions | ILoadOptionsFunctions,
  method: string,
  endpoint: string,
  body: IDataObject = {},
  query: IDataObject = {}
): Promise<T> {
  const credentials = await this.getCredentials('hotmartOAuth2Api');
  const baseUrl =
    credentials.environment === 'production'
      ? 'https://developers.hotmart.com'
      : 'https://sandbox.hotmart.com';

  // Processar datas automaticamente antes de processar arrays
  // Passa o endpoint para tratamento especial de Tickets/Events
  const queryWithDates = processDateParameters(query as Record<string, unknown>, endpoint) as IDataObject;
  
  // Processar query params manualmente para arrays
  let finalUrl = `${baseUrl}${endpoint}`;
  
  // DEBUG: Log da requisição (removido para produção)
  // Informações de debug agora são enviadas apenas para o logger do n8n
  
  const processedQuery: IDataObject = {};
  const arrayParams: string[] = [];

  // Separar arrays dos outros parâmetros
  Object.entries(queryWithDates).forEach(([key, value]) => {
    if (Array.isArray(value)) {
      // Para arrays, criar múltiplos parâmetros
      value.forEach(v => {
        arrayParams.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(v))}`);
      });
    } else {
      processedQuery[key] = value;
    }
  });

  // Se houver parâmetros de array, adicionar à URL
  if (arrayParams.length > 0) {
    const separator = finalUrl.includes('?') ? '&' : '?';
    finalUrl += separator + arrayParams.join('&');
  }

  const options: IHttpRequestOptions = {
    method: method as IHttpRequestMethods,
    url: finalUrl,
    qs: processedQuery as IDataObject, // Apenas parâmetros não-array
    returnFullResponse: true,
  };

  if (Object.keys(body).length > 0) {
    options.body = body;
    options.headers = {
      'Content-Type': 'application/json',
    };
  }

  try {
    // Log da requisição
    this.logger.debug('\n[Hotmart API Request]', {
      url: options.url,
      method: options.method,
      queryParams: query, // Log original params
      processedParams: options.qs,
      body: options.body || undefined
    });

    const fullResponse = await this.helpers.httpRequestWithAuthentication.call(
      this,
      'hotmartOAuth2Api',
      options
    );

    // Log da resposta
    this.logger.debug('\n[Hotmart API Response]', {
      status: fullResponse?.statusCode || 'N/A',
      headers: fullResponse?.headers || {},
      body: fullResponse?.body || {}
    });
    
    // DEBUG: Log da resposta (removido para produção)
    // Status e resposta agora são enviados apenas para o logger do n8n

    // Adicionar informações de debug ao resultado
    const result = fullResponse && fullResponse.body ? fullResponse.body : {} as T;
    
    // Se estiver em modo debug, adicionar _request info
    if (process.env.NODE_ENV === 'development' || process.env.DEBUG) {
      const debugResult = result as T & { _debug?: Record<string, unknown> };
      debugResult._debug = {
        request: {
          method: options.method,
          url: options.url,
          headers: options.headers,
          params: options.qs,
          body: options.body
        },
        response: {
          statusCode: fullResponse?.statusCode,
          headers: fullResponse?.headers
        }
      };
    }

    return result;
  } catch (error) {
    // Type guard to safely access error properties
    const apiError = error as {
      message?: string;
      statusCode?: number;
      response?: {
        statusCode?: number;
        body?: {
          message?: string;
          code?: string;
        };
      };
    };

    this.logger.debug('\n[Hotmart API Error]', {
      message: apiError.message,
      statusCode: apiError.statusCode,
      response: apiError.response?.body || apiError.response,
    });

    // Extract error details
    const statusCode = apiError.statusCode || apiError.response?.statusCode;
    const errorMessage = apiError.response?.body?.message || apiError.message;
    // const errorCode = apiError.response?.body?.code; // Reserved for future use

    // Create user-friendly error message
    let userMessage = '';
    if (statusCode) {
      userMessage = getErrorMessageByStatus(statusCode);
      const hint = ERROR_HINTS[statusCode as keyof typeof ERROR_HINTS];
      if (hint) {
        userMessage = createErrorMessage(userMessage, { statusCode, hint });
      }
    } else {
      userMessage = errorMessage || 'Erro desconhecido ao comunicar com a API Hotmart';
    }

    // Create NodeApiError with detailed information
    // NodeApiError expects a simple object, not IDataObject
    const errorData = {
      message: apiError.message || 'Unknown error',
      ...(apiError.statusCode !== undefined && { statusCode: apiError.statusCode }),
      ...(apiError.response !== undefined && { response: apiError.response }),
    };
    
    throw new NodeApiError(this.getNode(), errorData, {
      message: userMessage,
      description: errorMessage,
      httpCode: statusCode ? statusCode.toString() : undefined,
    });
  }
}

// Removed refreshToken function as updateCredentials is not available
// and httpRequestWithAuthentication should handle standard OAuth2 refresh.
// If custom refresh logic is needed later, it would require a different approach.
