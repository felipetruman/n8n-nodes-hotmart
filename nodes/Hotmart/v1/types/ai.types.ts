/**
 * AI-specific type definitions for enhanced AI Agent compatibility
 * Following the "Gold Standard" pattern identified from successful AI-ready nodes
 */

export interface AIMetadata {
  version: '2.0';
  capabilities: AICapability[];
  aiReady: true;
  supportedOperations: number;
  apiVersion: string;
  contextDetection: {
    enabled: boolean;
    confidence: 'low' | 'medium' | 'high';
    patterns: ContextPattern[];
  };
  examples: Record<string, Example[]>;
  errorHandling: {
    descriptive: boolean;
    suggestions: boolean;
    recovery: boolean;
  };
  performance: {
    loadOptionsCache: boolean;
    cacheTTL: number;
  };
}

export type AICapability = 
  | 'sales_management'
  | 'subscription_management' 
  | 'product_listing'
  | 'coupon_creation'
  | 'member_area_access'
  | 'event_ticketing'
  | 'payment_negotiation';

export interface ContextPattern {
  resource: string;
  operation: string;
  keywords: string[];
  regex?: RegExp;
  confidence: number;
}

export interface Example {
  description: string;
  input: Record<string, unknown>;
  output: Record<string, unknown>;
}

export interface ValidationResult {
  valid: boolean;
  error?: string;
  suggestion?: string;
  alternatives?: string[];
  aiHint?: string;
}

export interface AIErrorResponse {
  error: string;
  code: string;
  suggestion: string;
  alternatives: string[];
  help: string;
  recovery: string[];
}

export interface ContextDetectionResult {
  detected: boolean;
  resource?: string;
  operation?: string;
  confidence?: number;
  suggestedParameters?: Record<string, string | number | boolean>;
}

export interface CacheEntry {
  data: unknown;
  timestamp: number;
}

export interface AIFieldContext {
  // Exemplos de valores válidos
  examples?: Array<{ input: string; value: unknown }> | string[];
  
  // Erros comuns a evitar
  commonMistakes?: string[];
  
  // Dica para extração de dados
  extractionHint?: string;
  
  // Mapeamento de linguagem natural para valores
  naturalLanguageMap?: Record<string, unknown>;
  
  // Padrões de extração com regex
  extractionPatterns?: RegExp[];
  
  // Valores comuns mapeados
  commonValues?: Record<string, string>;
  
  // Estratégia de fallback
  fallbackStrategy?: string;
  
  // Escolha padrão quando não há menção específica
  defaultChoice?: unknown;
  
  // Dica para decisão
  decisionHint?: string;
  
  // Recomendação de uso
  recommendation?: string;
  
  // Campos preferidos sobre este
  preferredOver?: string[];
  
  // Ajuda de validação
  validationHelp?: string;
  
  // Formatos de data aceitos
  dateFormats?: string[];
}

// Extensão das interfaces n8n para incluir aiContext
import type { INodeProperties, INodePropertyOptions, INodePropertyCollection } from 'n8n-workflow';

export interface INodePropertiesWithAI extends INodeProperties {
  aiContext?: AIFieldContext;
}

export interface INodePropertyOptionsWithAI extends INodePropertyOptions {
  aiContext?: AIFieldContext;
}

export interface INodePropertyCollectionWithAI extends INodePropertyCollection {
  aiContext?: AIFieldContext;
}