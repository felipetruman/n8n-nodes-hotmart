import { IExecuteFunctions } from 'n8n-workflow';
import { ValidationResult } from '../types/ai.types';

/**
 * AI-friendly validation system for field inputs
 * Provides context-aware validation with helpful suggestions for AI agents
 */
export class AIValidator {
  private static validators: Record<string, Record<string, Record<string, (value: any) => ValidationResult>>> = {
    subscription: {
      cancel: {
        subscriptionId: (value: any) => {
          if (!value || typeof value !== 'string') {
            return {
              valid: false,
              error: 'ID da assinatura é obrigatório',
              suggestion: 'Forneça um ID no formato sub_XXXXXXXXX',
              alternatives: ['sub_abc123def456', 'sub_xyz789ghi012'],
            };
          }
          
          const regex = /^sub_[a-zA-Z0-9]{10,}$/;
          if (!regex.test(value)) {
            return {
              valid: false,
              error: 'Formato de ID inválido',
              suggestion: 'O ID deve começar com "sub_" seguido de pelo menos 10 caracteres alfanuméricos',
              alternatives: this.generateSimilarIds(value),
              aiHint: `Corrija o formato do ID. Exemplo válido: sub_${this.generateRandomId()}`,
            };
          }
          
          return { valid: true };
        },
      },
      changeBillingDate: {
        subscriptionId: (value: any) => {
          // Reutiliza a validação de cancel
          return AIValidator.validators.subscription.cancel.subscriptionId(value);
        },
        dayOfMonth: (value: any) => {
          const day = parseInt(value, 10);
          if (isNaN(day) || day < 1 || day > 28) {
            return {
              valid: false,
              error: 'Dia do mês inválido',
              suggestion: 'Use um valor entre 1 e 28',
              alternatives: ['5', '10', '15', '20', '25'],
              aiHint: 'Para evitar problemas com meses de 29-31 dias, use valores até 28',
            };
          }
          return { valid: true };
        },
      },
    },
    sales: {
      getHistoricoVendas: {
        startDate: (value: any) => {
          if (!value) return { valid: true }; // Campo opcional
          
          const date = new Date(value);
          if (isNaN(date.getTime())) {
            return {
              valid: false,
              error: 'Data inválida',
              suggestion: 'Use o formato ISO 8601: YYYY-MM-DD',
              alternatives: [
                new Date().toISOString().split('T')[0],
                new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
              ],
              aiHint: 'Para datas, use o formato YYYY-MM-DD ou selecione um período pré-definido',
            };
          }
          
          if (date > new Date()) {
            return {
              valid: false,
              error: 'Data no futuro',
              suggestion: 'A data não pode ser posterior a hoje',
              alternatives: [new Date().toISOString().split('T')[0]],
            };
          }
          
          return { valid: true };
        },
      },
    },
    coupon: {
      create: {
        code: (value: any) => {
          if (!value || typeof value !== 'string') {
            return {
              valid: false,
              error: 'Código do cupom é obrigatório',
              suggestion: 'Use letras maiúsculas e números, sem espaços',
              alternatives: ['DESCONTO10', 'PROMO2025', 'BLACKFRIDAY'],
            };
          }
          
          if (!/^[A-Z0-9]+$/.test(value)) {
            return {
              valid: false,
              error: 'Formato de código inválido',
              suggestion: 'Use apenas letras maiúsculas e números',
              alternatives: [value.toUpperCase().replace(/[^A-Z0-9]/g, '')],
              aiHint: 'Cupons geralmente usam códigos curtos e memoráveis em maiúsculas',
            };
          }
          
          return { valid: true };
        },
        percentage: (value: any) => {
          const percent = parseFloat(value);
          if (isNaN(percent) || percent <= 0 || percent > 100) {
            return {
              valid: false,
              error: 'Percentual inválido',
              suggestion: 'Use um valor entre 0.01 e 100',
              alternatives: ['5', '10', '15', '20', '25', '50'],
              aiHint: 'Percentuais de desconto típicos variam de 5% a 50%',
            };
          }
          return { valid: true };
        },
      },
    },
  };

  static validateField(
    fieldName: string,
    value: any,
    context: IExecuteFunctions
  ): ValidationResult {
    try {
      const resource = context.getNodeParameter('resource', 0) as string;
      const operation = context.getNodeParameter('operation', 0) as string;
      
      const validator = this.validators[resource]?.[operation]?.[fieldName];
      
      if (!validator) {
        // Sem validador específico, considera válido
        return { valid: true };
      }
      
      const result = validator(value);
      
      // Adiciona contexto adicional se inválido
      if (!result.valid && !result.aiHint) {
        result.aiHint = `Campo ${fieldName} inválido. ${result.suggestion}`;
      }
      
      return result;
    } catch (error) {
      // Em caso de erro, retorna válido para não bloquear
      return { valid: true };
    }
  }

  /**
   * Obtém valores alternativos baseados em similaridade
   */
  static getAlternatives(fieldName: string, invalidValue: any): string[] {
    // Implementação simplificada - em produção, usar algoritmo de similaridade
    const commonAlternatives: Record<string, string[]> = {
      subscriptionId: ['sub_abc123def456', 'sub_xyz789ghi012'],
      productId: ['prod_123456', 'prod_789012'],
      couponCode: ['DESCONTO10', 'PROMO2025'],
      status: ['ACTIVE', 'CANCELED', 'DELAYED'],
    };
    
    return commonAlternatives[fieldName] || [];
  }

  /**
   * Gera IDs similares para sugestão
   */
  private static generateSimilarIds(invalidId: string): string[] {
    const suggestions: string[] = [];
    
    // Se não tem prefixo, adiciona
    if (!invalidId.startsWith('sub_')) {
      suggestions.push(`sub_${invalidId}`);
    }
    
    // Se tem espaços ou caracteres especiais, limpa
    const cleaned = invalidId.replace(/[^a-zA-Z0-9_]/g, '');
    if (cleaned !== invalidId) {
      suggestions.push(cleaned.startsWith('sub_') ? cleaned : `sub_${cleaned}`);
    }
    
    // Adiciona exemplo genérico
    suggestions.push(`sub_${this.generateRandomId()}`);
    
    return suggestions.slice(0, 3);
  }

  /**
   * Gera ID aleatório para exemplos
   */
  private static generateRandomId(): string {
    return Math.random().toString(36).substring(2, 15);
  }

  /**
   * Valida múltiplos campos de uma vez
   */
  static validateFields(
    fields: Record<string, any>,
    context: IExecuteFunctions
  ): Record<string, ValidationResult> {
    const results: Record<string, ValidationResult> = {};
    
    for (const [fieldName, value] of Object.entries(fields)) {
      results[fieldName] = this.validateField(fieldName, value, context);
    }
    
    return results;
  }

  /**
   * Verifica se todos os campos são válidos
   */
  static allValid(validationResults: Record<string, ValidationResult>): boolean {
    return Object.values(validationResults).every(result => result.valid);
  }
}