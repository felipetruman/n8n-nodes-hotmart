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
  input: Record<string, any>;
  output: Record<string, any>;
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
  suggestedParameters?: Record<string, any>;
}

export interface CacheEntry {
  data: any;
  timestamp: number;
}

export interface AIFieldContext {
  examples?: string[];
  commonMistakes?: string[];
  extractionHint?: string;
  naturalLanguageMap?: Record<string, string>;
}