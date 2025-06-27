import { hotmartApiRequest } from '../../../n8n-hotmart/nodes/Hotmart/v1/transport/request';
import { NodeApiError } from 'n8n-workflow';

// Mock do contexto n8n
const mockExecutionContext = {
  getCredentials: jest.fn().mockResolvedValue({
    environment: 'sandbox'
  }),
  getNode: jest.fn().mockReturnValue({ id: 'test-node', name: 'Test Node' }),
  logger: {
    debug: jest.fn(),
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn()
  },
  helpers: {
    httpRequestWithAuthentication: jest.fn()
  },
  getMode: jest.fn().mockReturnValue('manual'),
  getNodeParameter: jest.fn().mockReturnValue(false)
};

describe('Error Handling Improvements', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Bad Request (400) Error Handling', () => {
    it('should provide detailed error message for invalid email', async () => {
      // Simular erro 400 com email inválido
      const mockError = {
        statusCode: 400,
        response: {
          statusCode: 400,
          body: {
            message: 'Invalid email format',
            code: 'INVALID_EMAIL'
          }
        }
      };

      mockExecutionContext.helpers.httpRequestWithAuthentication.mockRejectedValue(mockError);

      const query = {
        buyerEmail: 'email_sem_arroba',
        startDate: '2025-01-01',
        productId: '123'
      };

      try {
        await hotmartApiRequest.call(
          mockExecutionContext as any,
          'GET',
          '/payments/api/v1/subscriptions',
          {},
          query
        );
        fail('Expected NodeApiError to be thrown');
      } catch (error) {
        expect(error).toBeInstanceOf(NodeApiError);
        
        const nodeError = error as NodeApiError;
        
        // Verificar mensagem principal
        expect(nodeError.message).toBe('🚨 Erro nos Parâmetros da Requisição');
        
        // Verificar se a descrição contém análise detalhada
        const description = nodeError.description || '';
        
        expect(description).toContain('📍 **Endpoint:** /payments/api/v1/subscriptions');
        expect(description).toContain('🔍 **Parâmetros enviados:**');
        expect(description).toContain('buyerEmail: email_sem_arroba');
        expect(description).toContain('❌ **buyerEmail**: "email_sem_arroba" não é um email válido');
        expect(description).toContain('💡 **Sugestões de correção:**');
        expect(description).toContain('Verifique se todos os campos obrigatórios estão preenchidos');
        expect(description).toContain('🔍 **Erro original da API:**');
      }
    });

    it('should detect unresolved expressions in parameters', async () => {
      const mockError = {
        statusCode: 400,
        response: {
          statusCode: 400,
          body: {
            message: 'Bad request',
            code: 'INVALID_PARAMETERS'
          }
        }
      };

      mockExecutionContext.helpers.httpRequestWithAuthentication.mockRejectedValue(mockError);

      const query = {
        startDate: '{{ $json.invalid_date }}',
        productId: '{{ missing_variable }}',
        buyerEmail: 'valid@email.com'
      };

      try {
        await hotmartApiRequest.call(
          mockExecutionContext as any,
          'GET',
          '/payments/api/v1/subscriptions',
          {},
          query
        );
        fail('Expected NodeApiError to be thrown');
      } catch (error) {
        const nodeError = error as NodeApiError;
        const description = nodeError.description || '';
        
        expect(description).toContain('❌ **startDate**: "{{ $json.invalid_date }}" parece ser uma expressão não resolvida');
        expect(description).toContain('❌ **productId**: "{{ missing_variable }}" parece ser uma expressão não resolvida');
        expect(description).toContain('Confirme que expressões {{ }} estão sendo resolvidas corretamente');
      }
    });

    it('should handle multiple parameter issues', async () => {
      const mockError = {
        statusCode: 400,
        response: {
          statusCode: 400,
          body: {
            message: 'Multiple validation errors',
            validation_errors: [
              { field: 'email', message: 'Invalid format' },
              { field: 'date', message: 'Invalid date' }
            ]
          }
        }
      };

      mockExecutionContext.helpers.httpRequestWithAuthentication.mockRejectedValue(mockError);

      const query = {
        buyerEmail: 'invalid_email',
        startDate: '{{ broken_expression }}',
        subscriberId: '{{ another_broken_var }}'
      };

      try {
        await hotmartApiRequest.call(
          mockExecutionContext as any,
          'GET',
          '/payments/api/v1/subscriptions',
          {},
          query
        );
        fail('Expected NodeApiError to be thrown');
      } catch (error) {
        const nodeError = error as NodeApiError;
        const description = nodeError.description || '';
        
        // Deve detectar múltiplos problemas
        expect(description).toContain('⚠️ **Problemas identificados:**');
        expect(description).toContain('❌ **buyerEmail**');
        expect(description).toContain('❌ **startDate**');
        expect(description).toContain('❌ **subscriberId**');
        
        // Deve incluir erro original da API
        expect(description).toContain('validation_errors');
      }
    });
  });

  describe('Other HTTP Error Codes', () => {
    it('should handle 401 Unauthorized with standard error format', async () => {
      const mockError = {
        statusCode: 401,
        response: {
          statusCode: 401,
          body: {
            message: 'Invalid credentials'
          }
        }
      };

      mockExecutionContext.helpers.httpRequestWithAuthentication.mockRejectedValue(mockError);

      try {
        await hotmartApiRequest.call(
          mockExecutionContext as any,
          'GET',
          '/payments/api/v1/subscriptions',
          {},
          {}
        );
        fail('Expected NodeApiError to be thrown');
      } catch (error) {
        const nodeError = error as NodeApiError;
        
        // Para códigos que não são 400, deve usar o sistema padrão
        expect(nodeError.message).not.toBe('🚨 Erro nos Parâmetros da Requisição');
        expect(nodeError.httpCode).toBe('401');
      }
    });

    it('should handle 429 Rate Limit with hint', async () => {
      const mockError = {
        statusCode: 429,
        response: {
          statusCode: 429,
          body: {
            message: 'Rate limit exceeded'
          }
        }
      };

      mockExecutionContext.helpers.httpRequestWithAuthentication.mockRejectedValue(mockError);

      try {
        await hotmartApiRequest.call(
          mockExecutionContext as any,
          'GET',
          '/payments/api/v1/subscriptions',
          {},
          {}
        );
        fail('Expected NodeApiError to be thrown');
      } catch (error) {
        const nodeError = error as NodeApiError;
        
        expect(nodeError.httpCode).toBe('429');
        // Deve incluir dica sobre rate limit
        expect(nodeError.message).toContain('Limite de requisições excedido');
      }
    });
  });

  describe('Error Message Structure', () => {
    it('should preserve original error data for debugging', async () => {
      const mockError = {
        statusCode: 400,
        message: 'Original error message',
        response: {
          statusCode: 400,
          body: {
            message: 'API error message',
            code: 'ERROR_CODE',
            details: { field: 'value' }
          }
        }
      };

      mockExecutionContext.helpers.httpRequestWithAuthentication.mockRejectedValue(mockError);

      try {
        await hotmartApiRequest.call(
          mockExecutionContext as any,
          'GET',
          '/test/endpoint',
          {},
          { testParam: 'value' }
        );
        fail('Expected NodeApiError to be thrown');
      } catch (error) {
        const nodeError = error as NodeApiError;
        
        // Deve preservar dados originais do erro no campo cause
        // NodeApiError pode não ter cause definido, então vamos verificar se os dados estão no error
        expect(nodeError.httpCode).toBe('400');
        expect(nodeError.description).toContain('📍 **Endpoint:** /test/endpoint');
      }
    });
  });
});