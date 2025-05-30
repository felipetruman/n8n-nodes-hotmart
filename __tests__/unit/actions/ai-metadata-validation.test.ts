/**
 * Testes de Validação do Sistema _aiMetadata v2.0
 * 
 * OBJETIVO: Validar sistematicamente toda a estrutura do metadata AI conforme RFC-009
 */

import { versionDescription } from '../../../nodes/Hotmart/v1/actions/versionDescription';

interface AIMetadata {
  version: string;
  capabilities: string[];
  aiReady: boolean;
  supportedOperations: number;
  apiVersion: string;
  contextDetection: {
    enabled: boolean;
    confidence: string;
    patterns: number;
    naturalLanguageProcessing: boolean;
    autoParameterExtraction: boolean;
  };
  validation: {
    enabled: boolean;
    contextAware: boolean;
    provideSuggestions: boolean;
    nonBlocking: boolean;
  };
  examples: Record<string, string[]>;
  errorHandling: {
    descriptive: boolean;
    suggestions: boolean;
    recovery: boolean;
    contextualHelp: boolean;
    documentationLinks: boolean;
  };
  performance: {
    loadOptionsCache: boolean;
    cacheTTL: number;
    parallelRequests: boolean;
    smartBatching: boolean;
  };
  loadOptions: {
    available: string[];
    dynamic: boolean;
    cached: boolean;
  };
  helpText: {
    inline: boolean;
    examples: boolean;
    tooltips: boolean;
    placeholders: boolean;
  };
}

describe('_aiMetadata v2.0 System Validation', () => {
  let aiMetadata: AIMetadata;

  beforeAll(() => {
    // Encontrar o campo _aiMetadata no versionDescription
    const metadataField = versionDescription.properties.find(
      (prop: any) => prop.name === '_aiMetadata'
    );
    
    if (!metadataField) {
      throw new Error('_aiMetadata field não encontrado no versionDescription');
    }
    
    aiMetadata = metadataField.default as unknown as AIMetadata;
  });

  describe('Estrutura Básica', () => {
    test('deve ter versão 2.0', () => {
      expect(aiMetadata.version).toBe('2.0');
    });

    test('deve estar marcado como AI Ready', () => {
      expect(aiMetadata.aiReady).toBe(true);
    });

    test('deve ter todas as capabilities obrigatórias', () => {
      const requiredCapabilities = [
        'sales_management',
        'subscription_management', 
        'product_listing',
        'coupon_creation',
        'member_area_access',
        'event_ticketing',
        'payment_negotiation',
        'contextual_adaptation',
        'parameter_inference',
        'natural_language_processing',
        'self_configuration',
        'intelligent_validation',
        'error_recovery',
        'dynamic_options',
        'cache_optimization'
      ];

      requiredCapabilities.forEach(capability => {
        expect(aiMetadata.capabilities).toContain(capability);
      });
    });

    test('deve ter número correto de operações suportadas', () => {
      expect(aiMetadata.supportedOperations).toBe(26);
      expect(typeof aiMetadata.supportedOperations).toBe('number');
    });

    test('deve especificar versão da API', () => {
      expect(aiMetadata.apiVersion).toBe('v1');
    });
  });

  describe('Context Detection', () => {
    test('deve ter detecção de contexto habilitada', () => {
      expect(aiMetadata.contextDetection.enabled).toBe(true);
    });

    test('deve ter confiança alta', () => {
      expect(aiMetadata.contextDetection.confidence).toBe('high');
    });

    test('deve ter número de padrões definido', () => {
      expect(aiMetadata.contextDetection.patterns).toBe(15);
      expect(typeof aiMetadata.contextDetection.patterns).toBe('number');
    });

    test('deve ter processamento de linguagem natural', () => {
      expect(aiMetadata.contextDetection.naturalLanguageProcessing).toBe(true);
    });

    test('deve ter extração automática de parâmetros', () => {
      expect(aiMetadata.contextDetection.autoParameterExtraction).toBe(true);
    });
  });

  describe('Validation System', () => {
    test('deve ter validação habilitada', () => {
      expect(aiMetadata.validation.enabled).toBe(true);
    });

    test('deve ter validação context-aware', () => {
      expect(aiMetadata.validation.contextAware).toBe(true);
    });

    test('deve prover sugestões', () => {
      expect(aiMetadata.validation.provideSuggestions).toBe(true);
    });

    test('deve ser non-blocking', () => {
      expect(aiMetadata.validation.nonBlocking).toBe(true);
    });
  });

  describe('Examples for Natural Language', () => {
    test('deve ter exemplos para todos os recursos', () => {
      const requiredResources = ['subscription', 'sales', 'product', 'coupon', 'club', 'tickets', 'negotiate'];
      
      requiredResources.forEach(resource => {
        expect(aiMetadata.examples).toHaveProperty(resource);
        expect(aiMetadata.examples[resource]).toBeInstanceOf(Array);
        expect(aiMetadata.examples[resource].length).toBeGreaterThan(0);
      });
    });

    test('exemplos de subscription devem ser relevantes', () => {
      const subscriptionExamples = aiMetadata.examples.subscription;
      
      expect(subscriptionExamples).toContain('cancelar assinatura sub_123');
      expect(subscriptionExamples).toContain('listar assinaturas ativas');
      expect(subscriptionExamples).toContain('alterar dia de cobrança para 15');
    });

    test('exemplos de sales devem incluir operações complexas', () => {
      const salesExamples = aiMetadata.examples.sales;
      
      expect(salesExamples).toContain('vendas do último mês');
      expect(salesExamples).toContain('solicitar reembolso');
      expect(salesExamples).toContain('comissões de afiliados');
    });
  });

  describe('Error Handling', () => {
    test('deve ter tratamento de erros completo', () => {
      expect(aiMetadata.errorHandling.descriptive).toBe(true);
      expect(aiMetadata.errorHandling.suggestions).toBe(true);
      expect(aiMetadata.errorHandling.recovery).toBe(true);
      expect(aiMetadata.errorHandling.contextualHelp).toBe(true);
      expect(aiMetadata.errorHandling.documentationLinks).toBe(true);
    });
  });

  describe('Performance Configuration', () => {
    test('deve ter cache de loadOptions habilitado', () => {
      expect(aiMetadata.performance.loadOptionsCache).toBe(true);
    });

    test('deve ter TTL de cache configurado', () => {
      expect(aiMetadata.performance.cacheTTL).toBe(300000); // 5 minutos
      expect(typeof aiMetadata.performance.cacheTTL).toBe('number');
    });

    test('deve suportar requisições paralelas', () => {
      expect(aiMetadata.performance.parallelRequests).toBe(true);
    });

    test('deve ter smart batching', () => {
      expect(aiMetadata.performance.smartBatching).toBe(true);
    });
  });

  describe('LoadOptions Configuration', () => {
    test('deve ter loadOptions disponíveis especificados', () => {
      const expectedOptions = [
        'subscriptionStatus',
        'timeRanges', 
        'paymentMethods',
        'currencies',
        'couponTypes',
        'eventTypes',
        'billingCycles',
        'refundReasons'
      ];

      expectedOptions.forEach(option => {
        expect(aiMetadata.loadOptions.available).toContain(option);
      });
    });

    test('deve ter loadOptions dinâmicos', () => {
      expect(aiMetadata.loadOptions.dynamic).toBe(true);
    });

    test('deve ter cache habilitado para loadOptions', () => {
      expect(aiMetadata.loadOptions.cached).toBe(true);
    });
  });

  describe('Help Text Configuration', () => {
    test('deve ter help text inline', () => {
      expect(aiMetadata.helpText.inline).toBe(true);
    });

    test('deve ter exemplos no help', () => {
      expect(aiMetadata.helpText.examples).toBe(true);
    });

    test('deve ter tooltips', () => {
      expect(aiMetadata.helpText.tooltips).toBe(true);
    });

    test('deve ter placeholders', () => {
      expect(aiMetadata.helpText.placeholders).toBe(true);
    });
  });

  describe('Compliance with RFC-009', () => {
    test('deve estar em conformidade completa com RFC-009', () => {
      // Verificar que todos os campos obrigatórios estão presentes
      const requiredFields = [
        'version',
        'capabilities', 
        'aiReady',
        'supportedOperations',
        'apiVersion',
        'contextDetection',
        'validation',
        'examples',
        'errorHandling',
        'performance',
        'loadOptions',
        'helpText'
      ];

      requiredFields.forEach(field => {
        expect(aiMetadata).toHaveProperty(field);
      });
    });

    test('deve ter estrutura aninhada correta', () => {
      // contextDetection
      expect(aiMetadata.contextDetection).toHaveProperty('enabled');
      expect(aiMetadata.contextDetection).toHaveProperty('confidence');
      expect(aiMetadata.contextDetection).toHaveProperty('patterns');
      
      // validation
      expect(aiMetadata.validation).toHaveProperty('enabled');
      expect(aiMetadata.validation).toHaveProperty('contextAware');
      
      // errorHandling
      expect(aiMetadata.errorHandling).toHaveProperty('descriptive');
      expect(aiMetadata.errorHandling).toHaveProperty('suggestions');
      
      // performance
      expect(aiMetadata.performance).toHaveProperty('loadOptionsCache');
      expect(aiMetadata.performance).toHaveProperty('cacheTTL');
    });
  });

  describe('Integration Readiness', () => {
    test('deve estar pronto para uso por AI Agents', () => {
      // Verificar que o nó principal está marcado como usableAsTool
      expect(versionDescription.usableAsTool).toBe(true);
    });

    test('deve ter capabilities necessárias para contexto adaptativo', () => {
      expect(aiMetadata.capabilities).toContain('contextual_adaptation');
      expect(aiMetadata.capabilities).toContain('parameter_inference');
      expect(aiMetadata.capabilities).toContain('natural_language_processing');
    });

    test('deve ter performance otimizada para uso por AI', () => {
      expect(aiMetadata.performance.loadOptionsCache).toBe(true);
      expect(aiMetadata.performance.parallelRequests).toBe(true);
      expect(aiMetadata.performance.smartBatching).toBe(true);
    });
  });
});

describe('_aiMetadata v2.0 Advanced Features', () => {
  let metadata: AIMetadata;

  beforeAll(() => {
    const metadataField = versionDescription.properties.find(
      (prop: any) => prop.name === '_aiMetadata'
    );
    
    if (!metadataField) {
      throw new Error('_aiMetadata field não encontrado no versionDescription');
    }
    
    metadata = metadataField.default as unknown as AIMetadata;
  });

  test('deve suportar múltiplas linguagens de entrada', () => {
    // Verificar que exemplos incluem linguagem natural em português
    expect(metadata.examples.subscription).toContain('cancelar assinatura sub_123');
    expect(metadata.examples.sales).toContain('vendas do último mês');
  });

  test('deve ter configuração para cache inteligente', () => {
    expect(metadata.performance.cacheTTL).toBeGreaterThan(0);
    expect(metadata.performance.loadOptionsCache).toBe(true);
  });

  test('deve fornecer contexto para auto-configuração', () => {
    expect(metadata.capabilities).toContain('self_configuration');
    expect(metadata.contextDetection.autoParameterExtraction).toBe(true);
  });
});