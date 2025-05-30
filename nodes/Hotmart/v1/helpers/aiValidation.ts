/**
 * Sistema de Validação Contextual para AI - RFC-009
 * 
 * Valida campos baseado no contexto de execução (manual vs AI)
 * Fornece sugestões inteligentes e alternativas
 */

import { IExecuteFunctions } from 'n8n-workflow';
import { ValidationResult } from '../types/ai.types';

interface ValidatorRule {
  field: string;
  resource: string;
  operation: string;
  validator: (value: any, context: ExecutionContext) => ValidationResult;
}

interface ValidationConfig {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  customMessage?: string;
  aiHints?: string[];
  commonMistakes?: string[];
  alternatives?: string[];
}

export type ExecutionContext = 'manual' | 'ai' | 'webhook' | 'unknown';

export class AIValidator {
  private static validators = new Map<string, ValidatorRule>();
  private static config = new Map<string, ValidationConfig>();

  /**
   * Valida campo baseado no contexto de execução
   */
  static validateField(
    fieldName: string,
    value: any,
    context: IExecuteFunctions,
    itemIndex: number = 0
  ): ValidationResult {
    try {
      const resource = context.getNodeParameter('resource', itemIndex) as string;
      const operation = context.getNodeParameter('operation', itemIndex) as string;
      const executionContext = this.detectExecutionContext(context);

      // Buscar validador específico
      const validatorKey = `${resource}.${operation}.${fieldName}`;
      const validator = this.validators.get(validatorKey);

      if (validator) {
        return validator.validator(value, executionContext);
      }

      // Validação genérica baseada no tipo de campo
      return this.validateGeneric(fieldName, value, executionContext);
    } catch (error) {
      console.warn(`AIValidator: Erro durante validação de ${fieldName}`, error);
      return {
        valid: true, // Em caso de erro, não bloquear
        error: `Erro interno de validação: ${error instanceof Error ? error.message : 'Desconhecido'}`
      };
    }
  }

  /**
   * Registra validador específico para campo
   */
  static registerValidator(
    resource: string,
    operation: string,
    field: string,
    validator: (value: any, context: ExecutionContext) => ValidationResult
  ): void {
    const key = `${resource}.${operation}.${field}`;
    this.validators.set(key, {
      field,
      resource,
      operation,
      validator
    });
  }

  /**
   * Configura validação para campo
   */
  static configureField(
    resource: string,
    operation: string,
    field: string,
    config: ValidationConfig
  ): void {
    const key = `${resource}.${operation}.${field}`;
    this.config.set(key, config);
  }

  /**
   * Detecta contexto de execução
   */
  private static detectExecutionContext(context: IExecuteFunctions): ExecutionContext {
    try {
      // Verificar dados de entrada para padrões AI
      const inputData = context.getInputData();
      if (inputData && inputData.length > 0) {
        const firstItem = inputData[0].json;
        if (firstItem?.fromAI || firstItem?.__ai_generated || firstItem?.$fromAI) {
          return 'ai';
        }
      }

      // Verificar modo de execução
      const mode = context.getMode();
      if (mode === 'webhook') {
        return 'webhook';
      }

      // Default para manual
      return 'manual';
    } catch {
      return 'unknown';
    }
  }

  /**
   * Validação genérica baseada no nome do campo
   */
  private static validateGeneric(
    fieldName: string,
    value: any,
    _context: ExecutionContext
  ): ValidationResult {
    // Validações específicas por tipo de campo
    if (fieldName.toLowerCase().includes('id')) {
      return this.validateId(fieldName, value, _context);
    }

    if (fieldName.toLowerCase().includes('email')) {
      return this.validateEmail(value, _context);
    }

    if (fieldName.toLowerCase().includes('date')) {
      return this.validateDate(value, _context);
    }

    if (fieldName.toLowerCase().includes('url') || fieldName.toLowerCase().includes('link')) {
      return this.validateUrl(value, _context);
    }

    // Validação padrão
    return {
      valid: true
    };
  }

  /**
   * Valida IDs (subscription, product, etc.)
   */
  private static validateId(
    fieldName: string,
    value: any,
    _context: ExecutionContext
  ): ValidationResult {
    if (!value || value === '') {
      return {
        valid: false,
        error: `${fieldName} é obrigatório`,
        suggestion: 'Forneça um ID válido',
        aiHint: 'Use loadOptions para buscar IDs válidos ou verifique o formato'
      };
    }

    const stringValue = String(value).trim();

    // Validação específica para subscription ID
    if (fieldName.toLowerCase().includes('subscription')) {
      if (!stringValue.startsWith('sub_')) {
        return {
          valid: false,
          error: 'ID de assinatura deve começar com "sub_"',
          suggestion: 'Use formato: sub_XXXXX',
          alternatives: ['sub_abc123def456', 'sub_xyz789ghi012'],
          aiHint: 'Procure por IDs que começam com "sub_" nos dados de entrada'
        };
      }

      if (stringValue.length < 8) {
        return {
          valid: false,
          error: 'ID de assinatura muito curto',
          suggestion: 'ID deve ter pelo menos 8 caracteres',
          aiHint: 'IDs de assinatura típicos têm 15-20 caracteres'
        };
      }
    }

    // Validação específica para product ID
    if (fieldName.toLowerCase().includes('product')) {
      const isNumeric = /^\d+$/.test(stringValue);
      if (!isNumeric) {
        return {
          valid: false,
          error: 'ID de produto deve ser numérico',
          suggestion: 'Use apenas números',
          alternatives: ['123456', '789012'],
          aiHint: 'IDs de produto na Hotmart são sempre números'
        };
      }

      if (stringValue.length < 4 || stringValue.length > 10) {
        return {
          valid: false,
          error: 'ID de produto deve ter entre 4 e 10 dígitos',
          suggestion: 'Verifique se o ID está completo',
          aiHint: 'IDs de produto típicos têm 6-8 dígitos'
        };
      }
    }

    return { valid: true };
  }

  /**
   * Valida endereços de email
   */
  private static validateEmail(value: any, context: ExecutionContext): ValidationResult {
    if (!value || value === '') {
      return {
        valid: context === 'ai', // AI pode deixar vazio para preenchimento posterior
        error: 'Email é obrigatório',
        suggestion: 'Forneça um endereço de email válido',
        aiHint: 'Use formato: nome@dominio.com'
      };
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const stringValue = String(value).trim();

    if (!emailRegex.test(stringValue)) {
      return {
        valid: false,
        error: 'Formato de email inválido',
        suggestion: 'Use formato: nome@dominio.com',
        alternatives: ['user@example.com', 'cliente@hotmart.com'],
        aiHint: 'Certifique-se de incluir @ e um domínio válido'
      };
    }

    return { valid: true };
  }

  /**
   * Valida datas
   */
  private static validateDate(value: any, context: ExecutionContext): ValidationResult {
    if (!value || value === '') {
      return {
        valid: context === 'ai',
        error: 'Data é obrigatória',
        suggestion: 'Use formato ISO: YYYY-MM-DD',
        aiHint: 'Aceita formatos: 2025-01-01, 2025-01-01T10:00:00Z'
      };
    }

    const stringValue = String(value).trim();

    // Tentar parsear como data
    const date = new Date(stringValue);
    if (isNaN(date.getTime())) {
      return {
        valid: false,
        error: 'Formato de data inválido',
        suggestion: 'Use formato ISO: YYYY-MM-DD',
        alternatives: ['2025-01-01', '2025-12-31T23:59:59Z'],
        aiHint: 'Formato ISO 8601 é o mais compatível'
      };
    }

    // Verificar se data não é muito antiga ou muito futura
    const now = new Date();
    const minDate = new Date('1900-01-01');
    const maxDate = new Date();
    maxDate.setFullYear(now.getFullYear() + 10);

    if (date < minDate || date > maxDate) {
      return {
        valid: false,
        error: 'Data fora do intervalo válido',
        suggestion: 'Use data entre 1900 e ' + maxDate.getFullYear(),
        aiHint: 'Verifique se o ano está correto'
      };
    }

    return { valid: true };
  }

  /**
   * Valida URLs
   */
  private static validateUrl(value: any, context: ExecutionContext): ValidationResult {
    if (!value || value === '') {
      return {
        valid: context === 'ai',
        error: 'URL é obrigatória',
        suggestion: 'Forneça uma URL válida',
        aiHint: 'Use formato: https://exemplo.com'
      };
    }

    const stringValue = String(value).trim();

    try {
      new URL(stringValue);
      return { valid: true };
    } catch {
      return {
        valid: false,
        error: 'URL inválida',
        suggestion: 'Use formato completo: https://exemplo.com',
        alternatives: ['https://hotmart.com', 'https://exemplo.com.br'],
        aiHint: 'Certifique-se de incluir http:// ou https://'
      };
    }
  }

  /**
   * Obtém sugestões baseadas em valor inválido
   */
  static getAlternatives(fieldName: string, invalidValue: any): string[] {
    const stringValue = String(invalidValue).toLowerCase();

    // Sugestões baseadas em similaridade para campos comuns
    const commonSuggestions: Record<string, string[]> = {
      subscription_id: ['sub_abc123def456', 'sub_xyz789ghi012', 'sub_123456789abc'],
      product_id: ['123456', '789012', '456789'],
      email: ['user@example.com', 'cliente@hotmart.com', 'admin@empresa.com'],
      status: ['ACTIVE', 'CANCELED', 'SUSPENDED'],
      currency: ['BRL', 'USD', 'EUR'],
      payment_method: ['CREDIT_CARD', 'BILLET', 'PIX']
    };

    // Buscar por campo específico
    for (const [field, suggestions] of Object.entries(commonSuggestions)) {
      if (fieldName.toLowerCase().includes(field.toLowerCase())) {
        return suggestions;
      }
    }

    // Sugestões genéricas baseadas no valor
    if (stringValue.includes('@') && !stringValue.includes('.')) {
      return ['user@example.com', 'user@hotmart.com'];
    }

    if (stringValue.includes('sub') && !stringValue.startsWith('sub_')) {
      return ['sub_' + stringValue.replace('sub', '').replace('_', '')];
    }

    return [];
  }

  /**
   * Limpa configurações (útil para testes)
   */
  static clearValidators(): void {
    this.validators.clear();
    this.config.clear();
  }

  /**
   * Obtém estatísticas de validação
   */
  static getStats(): {
    totalValidators: number;
    configuredFields: number;
    supportedResources: string[];
  } {
    const resources = new Set<string>();
    
    for (const validator of this.validators.values()) {
      resources.add(validator.resource);
    }

    return {
      totalValidators: this.validators.size,
      configuredFields: this.config.size,
      supportedResources: Array.from(resources)
    };
  }
}

// Registrar validadores padrão para Hotmart
AIValidator.registerValidator('subscription', 'cancel', 'subscriptionId', (value, context) => {
  return AIValidator['validateId']('subscriptionId', value, context);
});

AIValidator.registerValidator('subscription', 'reactivate', 'subscriptionId', (value, context) => {
  return AIValidator['validateId']('subscriptionId', value, context);
});

AIValidator.registerValidator('product', 'getAll', 'productId', (value, context) => {
  return AIValidator['validateId']('productId', value, context);
});

AIValidator.registerValidator('coupon', 'create', 'couponCode', (value, _context) => {
  if (!value || value === '') {
    return {
      valid: false,
      error: 'Código do cupom é obrigatório',
      suggestion: 'Use formato: DESCONTO20',
      aiHint: 'Códigos de cupom geralmente contêm letras maiúsculas e números'
    };
  }

  const stringValue = String(value).trim().toUpperCase();

  if (stringValue.length < 3 || stringValue.length > 20) {
    return {
      valid: false,
      error: 'Código deve ter entre 3 e 20 caracteres',
      suggestion: 'Use código mais curto ou mais longo',
      alternatives: ['DESCONTO10', 'PROMO2025', 'BLACK50']
    };
  }

  if (!/^[A-Z0-9_-]+$/.test(stringValue)) {
    return {
      valid: false,
      error: 'Código deve conter apenas letras maiúsculas, números, _ e -',
      suggestion: 'Remova caracteres especiais',
      alternatives: ['DESCONTO_20', 'PROMO-2025', 'BLACK50']
    };
  }

  return { valid: true };
});