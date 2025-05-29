import { NodeOperationError } from 'n8n-workflow';
import { AIErrorResponse } from '../types/ai.types';

/**
 * AI-friendly error handling system
 * Provides descriptive errors with suggestions and recovery steps
 */
export class AIFriendlyError extends Error {
  constructor(
    message: string,
    public code: string,
    public suggestion?: string,
    public alternatives?: string[],
    public documentationUrl?: string
  ) {
    super(message);
    this.name = 'AIFriendlyError';
  }

  /**
   * Converts error to AI-friendly response format
   */
  toAIResponse(): AIErrorResponse {
    return {
      error: this.message,
      code: this.code,
      suggestion: this.suggestion || this.getDefaultSuggestion(),
      alternatives: this.alternatives || [],
      help: this.documentationUrl || this.getHelpUrl(),
      recovery: this.getRecoverySteps(),
    };
  }

  /**
   * Get default suggestion based on error code
   */
  private getDefaultSuggestion(): string {
    const suggestions: Record<string, string> = {
      // Authentication errors
      'AUTH_FAILED': 'Verifique suas credenciais OAuth2 e certifique-se de que não expiraram',
      'TOKEN_EXPIRED': 'O token de acesso expirou. Reconecte suas credenciais',
      'INVALID_CREDENTIALS': 'Credenciais inválidas. Gere novas credenciais no painel Hotmart',
      
      // Validation errors
      'INVALID_SUBSCRIPTION_ID': 'Use o formato correto: sub_XXXXXXXXX (começando com "sub_")',
      'INVALID_PRODUCT_ID': 'ID do produto deve estar no formato prod_XXXXX ou use loadOptions',
      'INVALID_DATE_FORMAT': 'Use o formato ISO 8601: YYYY-MM-DD',
      'INVALID_DATE_RANGE': 'A data inicial deve ser anterior à data final',
      
      // Resource errors
      'SUBSCRIPTION_NOT_FOUND': 'Assinatura não encontrada. Verifique o ID ou liste assinaturas primeiro',
      'PRODUCT_NOT_FOUND': 'Produto não encontrado. Use "Listar Produtos" para obter IDs válidos',
      'COUPON_NOT_FOUND': 'Cupom não encontrado. Verifique o código ou liste cupons disponíveis',
      'CUSTOMER_NOT_FOUND': 'Cliente não encontrado. Verifique o email ou ID',
      
      // Business logic errors
      'SUBSCRIPTION_ALREADY_CANCELED': 'Esta assinatura já foi cancelada anteriormente',
      'SUBSCRIPTION_NOT_ACTIVE': 'Operação permitida apenas para assinaturas ativas',
      'COUPON_ALREADY_EXISTS': 'Já existe um cupom com este código. Use outro código',
      'INVALID_BILLING_DATE': 'Data de cobrança deve ser entre 1 e 28',
      
      // Rate limiting
      'RATE_LIMIT_EXCEEDED': 'Limite de requisições excedido. Aguarde 60 segundos',
      'QUOTA_EXCEEDED': 'Cota mensal excedida. Verifique seu plano na Hotmart',
      
      // Server errors
      'INTERNAL_SERVER_ERROR': 'Erro no servidor Hotmart. Tente novamente em alguns minutos',
      'SERVICE_UNAVAILABLE': 'Serviço temporariamente indisponível. Aguarde e tente novamente',
      'TIMEOUT': 'Requisição demorou muito. Tente com menos dados ou filtros',
      
      // Default
      'UNKNOWN_ERROR': 'Erro desconhecido. Verifique os parâmetros e tente novamente',
    };

    return suggestions[this.code] || suggestions['UNKNOWN_ERROR'];
  }

  /**
   * Get documentation URL based on error code
   */
  private getHelpUrl(): string {
    const baseUrl = 'https://developers.hotmart.com/docs/pt-BR';
    
    const urlMap: Record<string, string> = {
      'AUTH_FAILED': `${baseUrl}/start/app-auth`,
      'INVALID_SUBSCRIPTION_ID': `${baseUrl}/subscription`,
      'INVALID_PRODUCT_ID': `${baseUrl}/product`,
      'RATE_LIMIT_EXCEEDED': `${baseUrl}/rate-limits`,
    };

    return urlMap[this.code] || baseUrl;
  }

  /**
   * Get recovery steps based on error code
   */
  private getRecoverySteps(): string[] {
    const steps: Record<string, string[]> = {
      'AUTH_FAILED': [
        'Verifique se as credenciais estão corretas',
        'Certifique-se de que o app tem as permissões necessárias',
        'Gere novas credenciais se necessário',
        'Teste as credenciais no Postman primeiro',
      ],
      
      'INVALID_SUBSCRIPTION_ID': [
        'Use a operação "Obter Assinaturas" para listar IDs válidos',
        'Verifique o formato: deve começar com "sub_"',
        'Copie o ID exatamente como aparece no sistema',
      ],
      
      'RATE_LIMIT_EXCEEDED': [
        'Aguarde 60 segundos antes de tentar novamente',
        'Implemente retry com backoff exponencial',
        'Considere usar paginação para grandes volumes',
        'Verifique os limites do seu plano',
      ],
      
      'SUBSCRIPTION_NOT_FOUND': [
        'Verifique se o ID está correto',
        'Liste assinaturas para confirmar que existe',
        'Pode ter sido deletada recentemente',
      ],
      
      'INVALID_DATE_RANGE': [
        'Verifique se a data inicial é anterior à final',
        'Use o formato YYYY-MM-DD',
        'Considere usar os períodos pré-definidos',
      ],
    };

    return steps[this.code] || [
      'Verifique os parâmetros fornecidos',
      'Consulte a documentação da API',
      'Tente com valores diferentes',
      'Entre em contato com o suporte se persistir',
    ];
  }

  /**
   * Convert to n8n NodeOperationError
   */
  toNodeError(node: any): NodeOperationError {
    const aiResponse = this.toAIResponse();
    
    // Formata mensagem amigável para n8n
    const formattedMessage = `
${this.message}

💡 Sugestão: ${aiResponse.suggestion}

🔧 Passos para resolver:
${aiResponse.recovery.map((step, i) => `${i + 1}. ${step}`).join('\n')}

📚 Documentação: ${aiResponse.help}
    `.trim();

    return new NodeOperationError(node, formattedMessage, {
      description: aiResponse.suggestion,
      httpCode: this.getHttpCode(),
    });
  }

  /**
   * Get appropriate HTTP code for error
   */
  private getHttpCode(): string {
    const codeMap: Record<string, string> = {
      'AUTH_FAILED': '401',
      'TOKEN_EXPIRED': '401',
      'INVALID_CREDENTIALS': '401',
      'RATE_LIMIT_EXCEEDED': '429',
      'NOT_FOUND': '404',
      'SUBSCRIPTION_NOT_FOUND': '404',
      'PRODUCT_NOT_FOUND': '404',
      'INTERNAL_SERVER_ERROR': '500',
      'SERVICE_UNAVAILABLE': '503',
    };

    return codeMap[this.code] || '400';
  }
}

/**
 * Error handler utility class
 */
export class AIErrorHandler {
  /**
   * Wraps API errors in AI-friendly format
   */
  static handleApiError(error: any, context?: string): AIFriendlyError {
    // Parse Hotmart API errors
    if (error.response?.data) {
      const apiError = error.response.data;
      
      // Map known API errors
      if (apiError.code === 'UNAUTHORIZED') {
        return new AIFriendlyError(
          'Falha na autenticação com a API Hotmart',
          'AUTH_FAILED',
          'Verifique suas credenciais OAuth2'
        );
      }
      
      if (apiError.code === 'NOT_FOUND') {
        return new AIFriendlyError(
          `${context || 'Recurso'} não encontrado`,
          `${context?.toUpperCase() || 'RESOURCE'}_NOT_FOUND`
        );
      }
      
      if (apiError.code === 'RATE_LIMIT') {
        return new AIFriendlyError(
          'Limite de requisições excedido',
          'RATE_LIMIT_EXCEEDED',
          'Aguarde 60 segundos antes de tentar novamente'
        );
      }
    }

    // Handle network errors
    if (error.code === 'ECONNREFUSED') {
      return new AIFriendlyError(
        'Não foi possível conectar à API Hotmart',
        'SERVICE_UNAVAILABLE',
        'Verifique sua conexão ou tente novamente mais tarde'
      );
    }

    if (error.code === 'ETIMEDOUT') {
      return new AIFriendlyError(
        'Tempo limite excedido ao conectar com Hotmart',
        'TIMEOUT',
        'Tente novamente ou reduza o tamanho da requisição'
      );
    }

    // Default error
    return new AIFriendlyError(
      error.message || 'Erro desconhecido',
      'UNKNOWN_ERROR',
      'Verifique os logs para mais detalhes'
    );
  }

  /**
   * Create validation error with field context
   */
  static validationError(
    field: string,
    value: any,
    expectedFormat: string
  ): AIFriendlyError {
    return new AIFriendlyError(
      `Campo "${field}" com valor inválido: ${value}`,
      'VALIDATION_ERROR',
      `O campo "${field}" deve estar no formato: ${expectedFormat}`,
      [] // Alternatives can be added based on field type
    );
  }
}