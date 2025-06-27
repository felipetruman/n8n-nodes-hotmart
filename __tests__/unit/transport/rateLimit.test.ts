/**
 * Testes para funcionalidade de Rate Limit
 * Verifica extração de informações de rate limit dos headers da API
 */

import { hotmartApiRequest } from '../../../n8n-hotmart/nodes/Hotmart/v1/transport/request';
import { IExecuteFunctions } from 'n8n-workflow';

// Mock do contexto n8n
const mockExecuteFunctions = {
  getCredentials: jest.fn().mockResolvedValue({
    environment: 'sandbox'
  }),
  getMode: jest.fn().mockReturnValue('manual'),
  getNodeParameter: jest.fn().mockReturnValue(false),
  logger: {
    debug: jest.fn(),
    info: jest.fn()
  },
  helpers: {
    httpRequestWithAuthentication: jest.fn()
  },
  getNode: jest.fn().mockReturnValue({ type: 'n8n-nodes-hotmart.hotmart' })
} as unknown as IExecuteFunctions;

describe('Rate Limit Information', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('deve extrair informações de rate limit do padrão RFC 6585', async () => {
    const mockResponse = {
      statusCode: 200,
      headers: {
        'X-RateLimit-Limit': '1000',
        'X-RateLimit-Remaining': '999',
        'X-RateLimit-Reset': '1609459200', // 2021-01-01 00:00:00 UTC
        'Content-Type': 'application/json'
      },
      body: { data: 'test' }
    };

    (mockExecuteFunctions.helpers.httpRequestWithAuthentication as jest.Mock)
      .mockResolvedValue(mockResponse);

    const result = await hotmartApiRequest.call(
      mockExecuteFunctions,
      'GET',
      '/test-endpoint'
    );

    expect(result).toHaveProperty('_rateLimit');
    expect(result._rateLimit).toEqual({
      hasRateLimitInfo: true,
      limit: 1000,
      remaining: 999,
      reset: 1609459200,
      resetTime: '2021-01-01T00:00:00.000Z',
      'x-ratelimit-limit': '1000',
      'x-ratelimit-remaining': '999',
      'x-ratelimit-reset': '1609459200'
    });
  });

  it('deve extrair informações de rate limit do padrão Hotmart específico', async () => {
    const mockResponse = {
      statusCode: 200,
      headers: {
        'X-Hotmart-RateLimit-Limit': '500',
        'X-Hotmart-RateLimit-Remaining': '450',
        'X-Hotmart-RateLimit-Reset': '1609459200'
      },
      body: { data: 'test' }
    };

    (mockExecuteFunctions.helpers.httpRequestWithAuthentication as jest.Mock)
      .mockResolvedValue(mockResponse);

    const result = await hotmartApiRequest.call(
      mockExecuteFunctions,
      'GET',
      '/test-endpoint'
    );

    expect(result).toHaveProperty('_rateLimit');
    expect(result._rateLimit).toEqual({
      hasRateLimitInfo: true,
      limit: 500,
      remaining: 450,
      reset: 1609459200,
      resetTime: '2021-01-01T00:00:00.000Z',
      'x-hotmart-ratelimit-limit': '500',
      'x-hotmart-ratelimit-remaining': '450',
      'x-hotmart-ratelimit-reset': '1609459200'
    });
  });

  it('deve extrair informação de Retry-After', async () => {
    const mockResponse = {
      statusCode: 429,
      headers: {
        'Retry-After': '60',
        'Content-Type': 'application/json'
      },
      body: { error: 'Too Many Requests' }
    };

    (mockExecuteFunctions.helpers.httpRequestWithAuthentication as jest.Mock)
      .mockResolvedValue(mockResponse);

    const result = await hotmartApiRequest.call(
      mockExecuteFunctions,
      'GET',
      '/test-endpoint'
    );

    expect(result).toHaveProperty('_rateLimit');
    expect(result._rateLimit).toEqual({
      hasRateLimitInfo: true,
      retryAfter: 60,
      'retry-after': '60'
    });
  });

  it('deve fazer busca case-insensitive dos headers', async () => {
    const mockResponse = {
      statusCode: 200,
      headers: {
        'x-rate-limit-limit': '2000',    // lowercase
        'X-RATE-LIMIT-REMAINING': '1500', // uppercase
        'X-Rate-Limit-Reset': '1609459200' // mixed case
      },
      body: { data: 'test' }
    };

    (mockExecuteFunctions.helpers.httpRequestWithAuthentication as jest.Mock)
      .mockResolvedValue(mockResponse);

    const result = await hotmartApiRequest.call(
      mockExecuteFunctions,
      'GET',
      '/test-endpoint'
    );

    expect(result).toHaveProperty('_rateLimit');
    expect(result._rateLimit).toEqual({
      hasRateLimitInfo: true,
      limit: 2000,
      remaining: 1500,
      reset: 1609459200,
      resetTime: '2021-01-01T00:00:00.000Z',
      'x-rate-limit-limit': '2000',
      'x-rate-limit-remaining': '1500',
      'x-rate-limit-reset': '1609459200'
    });
  });

  it('não deve adicionar _rateLimit quando não há headers de rate limit', async () => {
    const mockResponse = {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': '100'
      },
      body: { data: 'test' }
    };

    (mockExecuteFunctions.helpers.httpRequestWithAuthentication as jest.Mock)
      .mockResolvedValue(mockResponse);

    const result = await hotmartApiRequest.call(
      mockExecuteFunctions,
      'GET',
      '/test-endpoint'
    );

    expect(result).not.toHaveProperty('_rateLimit');
  });

  it('deve incluir informações de rate limit no debug quando em modo debug', async () => {
    // Configurar modo debug
    (mockExecuteFunctions.getMode as jest.Mock).mockReturnValue('manual');
    
    const mockResponse = {
      statusCode: 200,
      headers: {
        'X-RateLimit-Limit': '1000',
        'X-RateLimit-Remaining': '999'
      },
      body: { data: 'test' }
    };

    (mockExecuteFunctions.helpers.httpRequestWithAuthentication as jest.Mock)
      .mockResolvedValue(mockResponse);

    const result = await hotmartApiRequest.call(
      mockExecuteFunctions,
      'GET',
      '/test-endpoint'
    );

    expect(result).toHaveProperty('_debug');
    expect(result._debug).toHaveProperty('rateLimit');
    expect(result._debug.rateLimit).toEqual({
      hasRateLimitInfo: true,
      limit: 1000,
      remaining: 999,
      'x-ratelimit-limit': '1000',
      'x-ratelimit-remaining': '999'
    });
  });

  it('deve fazer log das informações de rate limit quando disponíveis', async () => {
    const mockResponse = {
      statusCode: 200,
      headers: {
        'X-RateLimit-Limit': '1000',
        'X-RateLimit-Remaining': '100'
      },
      body: { data: 'test' }
    };

    (mockExecuteFunctions.helpers.httpRequestWithAuthentication as jest.Mock)
      .mockResolvedValue(mockResponse);

    await hotmartApiRequest.call(
      mockExecuteFunctions,
      'GET',
      '/test-endpoint'
    );

    expect(mockExecuteFunctions.logger.info).toHaveBeenCalledWith(
      '\n[Hotmart API Rate Limit]',
      expect.objectContaining({
        hasRateLimitInfo: true,
        limit: 1000,
        remaining: 100
      })
    );
  });

  it('deve interpretar corretamente timestamp Unix no reset', async () => {
    const futureTimestamp = Math.floor(Date.now() / 1000) + 3600; // 1 hora no futuro
    
    const mockResponse = {
      statusCode: 200,
      headers: {
        'X-RateLimit-Reset': futureTimestamp.toString()
      },
      body: { data: 'test' }
    };

    (mockExecuteFunctions.helpers.httpRequestWithAuthentication as jest.Mock)
      .mockResolvedValue(mockResponse);

    const result = await hotmartApiRequest.call(
      mockExecuteFunctions,
      'GET',
      '/test-endpoint'
    );

    expect(result._rateLimit.reset).toBe(futureTimestamp);
    expect(result._rateLimit.resetTime).toBe(new Date(futureTimestamp * 1000).toISOString());
  });
});