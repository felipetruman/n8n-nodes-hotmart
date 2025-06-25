import { hotmartApiRequest } from '../../../nodes/Hotmart/v1/transport/request';
import { IExecuteFunctions, ILoadOptionsFunctions, IHttpRequestMethods } from 'n8n-workflow';

describe('transport/request - Coverage Tests', () => {
  let mockThis: IExecuteFunctions | ILoadOptionsFunctions;

  beforeEach(() => {
    jest.clearAllMocks();
    
    mockThis = {
      getNode: jest.fn().mockReturnValue({ name: 'Hotmart' }),
      getCredentials: jest.fn().mockResolvedValue({
        clientId: 'test-client-id',
        clientSecret: 'test-client-secret',
        environment: 'production'
      }),
      helpers: {
        request: jest.fn(),
        httpRequest: jest.fn(),
        httpRequestWithAuthentication: jest.fn(),
        requestWithAuthentication: jest.fn().mockResolvedValue({
          access_token: 'test-token',
          token_type: 'bearer',
          expires_in: 3600
        }),
        requestOAuth2: jest.fn(),
        requestPaginatedApi: jest.fn(),
        constructExecutionMetaData: jest.fn(),
        returnJsonArray: jest.fn()
      },
      logger: {
        debug: jest.fn(),
        error: jest.fn(),
        info: jest.fn(),
        warn: jest.fn(),
      },
    } as unknown as IExecuteFunctions;
  });

  describe('Error handling edge cases (lines 274-275, 284-285)', () => {
    it('should handle rate limit error with Retry-After header', async () => {
      const rateLimitError = {
        statusCode: 429,
        error: {
          message: 'Rate limit exceeded',
          headers: {
            'retry-after': '60'
          }
        }
      };

      mockThis.helpers.requestWithAuthentication = jest.fn()
        .mockRejectedValueOnce(rateLimitError)
        .mockResolvedValueOnce({ data: 'success' });

      const result = await hotmartApiRequest.call(
        mockThis,
        'GET' as IHttpRequestMethods,
        '/test',
        {},
        {}
      );

      expect(result).toEqual({ data: 'success' });
      expect(mockThis.logger.warn).toHaveBeenCalledWith(
        'Taxa limite atingida. Tentando novamente...'
      );
    });

    it('should handle rate limit error without Retry-After header', async () => {
      const rateLimitError = {
        statusCode: 429,
        error: {
          message: 'Rate limit exceeded'
        }
      };

      mockThis.helpers.requestWithAuthentication = jest.fn()
        .mockRejectedValueOnce(rateLimitError)
        .mockResolvedValueOnce({ data: 'success' });

      const result = await hotmartApiRequest.call(
        mockThis,
        'GET' as IHttpRequestMethods,
        '/test',
        {},
        {}
      );

      expect(result).toEqual({ data: 'success' });
    });

    it('should handle 401 unauthorized error and retry with new token', async () => {
      const unauthorizedError = {
        statusCode: 401,
        error: {
          message: 'Unauthorized'
        }
      };

      mockThis.helpers.requestWithAuthentication = jest.fn()
        .mockRejectedValueOnce(unauthorizedError)
        .mockResolvedValueOnce({ data: 'success' });

      const result = await hotmartApiRequest.call(
        mockThis,
        'GET' as IHttpRequestMethods,
        '/test',
        {},
        {}
      );

      expect(result).toEqual({ data: 'success' });
      expect(mockThis.logger.warn).toHaveBeenCalledWith(
        'Token expirado. Obtendo novo token...'
      );
    });

    it('should handle error with response data', async () => {
      const errorWithResponse = {
        statusCode: 400,
        response: {
          data: {
            error: 'Invalid request',
            details: 'Missing required field'
          }
        }
      };

      mockThis.helpers.requestWithAuthentication = jest.fn()
        .mockRejectedValueOnce(errorWithResponse);

      await expect(
        hotmartApiRequest.call(
          mockThis,
          'GET' as IHttpRequestMethods,
          '/test',
          {},
          {}
        )
      ).rejects.toThrow();

      expect(mockThis.logger.error).toHaveBeenCalledWith(
        'Erro na API Hotmart:',
        expect.objectContaining({
          statusCode: 400,
          endpoint: '/test'
        })
      );
    });

    it('should handle generic error without response', async () => {
      const genericError = new Error('Network error');

      mockThis.helpers.requestWithAuthentication = jest.fn()
        .mockRejectedValueOnce(genericError);

      await expect(
        hotmartApiRequest.call(
          mockThis,
          'GET' as IHttpRequestMethods,
          '/test',
          {},
          {}
        )
      ).rejects.toThrow('Network error');
    });

    it('should handle successful request with large response', async () => {
      const largeResponse = {
        items: new Array(1000).fill({ id: 1, name: 'Test' }),
        page_info: {
          total_results: 1000
        }
      };

      mockThis.helpers.requestWithAuthentication = jest.fn()
        .mockResolvedValueOnce(largeResponse);

      const result = await hotmartApiRequest.call(
        mockThis,
        'GET' as IHttpRequestMethods,
        '/test',
        {},
        {}
      );

      expect(result).toEqual(largeResponse);
    });

    it('should handle request with custom headers', async () => {
      const customHeaders = {
        'X-Custom-Header': 'custom-value'
      };

      mockThis.helpers.requestWithAuthentication = jest.fn()
        .mockResolvedValueOnce({ data: 'success' });

      await hotmartApiRequest.call(
        mockThis,
        'POST' as IHttpRequestMethods,
        '/test',
        { test: 'data' },
        {},
        { headers: customHeaders }
      );

      expect(mockThis.helpers.requestWithAuthentication).toHaveBeenCalledWith(
        'hotmartOAuth2Api',
        expect.objectContaining({
          headers: expect.objectContaining(customHeaders)
        })
      );
    });
  });
});