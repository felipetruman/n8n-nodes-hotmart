/**
 * Protótipo de Nó Adaptativo para n8n
 * 
 * Este arquivo explora como implementar um nó n8n que:
 * 1. É compatível com AI Agents (usableAsTool: true)
 * 2. Tem capacidades adaptativas baseadas em contexto
 * 3. Pode se auto-configurar com base em requisições
 */

import { INodeTypeDescription, NodeConnectionTypes } from 'n8n-workflow';

// Simulação de análise de contexto
interface ContextAnalysis {
  detectedResource: string;
  detectedOperation: string;
  confidence: number;
  suggestedParameters: Record<string, any>;
}

// Mapeamento de palavras-chave para recursos/operações
const CONTEXT_MAPPINGS = {
  resources: {
    subscription: ['assinatura', 'subscription', 'cancelar', 'reativar', 'cobrança'],
    sales: ['venda', 'vendas', 'comissão', 'reembolso', 'histórico'],
    product: ['produto', 'produtos', 'listar produtos'],
    coupon: ['cupom', 'desconto', 'criar cupom'],
    club: ['área de membros', 'aluno', 'módulo', 'progresso'],
    tickets: ['ingresso', 'evento', 'participante'],
    negotiate: ['negociação', 'parcela', 'pagamento']
  },
  operations: {
    subscription: {
      getAll: ['listar', 'obter', 'buscar'],
      cancel: ['cancelar', 'cancela'],
      reactivate: ['reativar', 'reativa'],
      changeBillingDate: ['alterar cobrança', 'mudar data']
    },
    sales: {
      getHistoricoVendas: ['histórico', 'vendas realizadas'],
      getComissoesVendas: ['comissões', 'ganhos'],
      solicitarReembolso: ['reembolso', 'estornar']
    }
  }
};

// Função para analisar contexto de texto
function analyzeContext(text: string): ContextAnalysis {
  const lowerText = text.toLowerCase();
  let detectedResource = '';
  let detectedOperation = '';
  let confidence = 0;
  
  // Detectar recurso
  for (const [resource, keywords] of Object.entries(CONTEXT_MAPPINGS.resources)) {
    for (const keyword of keywords) {
      if (lowerText.includes(keyword)) {
        detectedResource = resource;
        confidence += 0.3;
        break;
      }
    }
    if (detectedResource) break;
  }
  
  // Detectar operação
  if (detectedResource && CONTEXT_MAPPINGS.operations[detectedResource as keyof typeof CONTEXT_MAPPINGS.operations]) {
    const operations = CONTEXT_MAPPINGS.operations[detectedResource as keyof typeof CONTEXT_MAPPINGS.operations];
    for (const [operation, keywords] of Object.entries(operations)) {
      for (const keyword of keywords) {
        if (lowerText.includes(keyword)) {
          detectedOperation = operation;
          confidence += 0.4;
          break;
        }
      }
      if (detectedOperation) break;
    }
  }
  
  // Sugerir parâmetros baseado no contexto
  const suggestedParameters: Record<string, any> = {};
  
  // Exemplo: detectar datas
  const datePattern = /\d{4}-\d{2}-\d{2}/g;
  const dates = lowerText.match(datePattern);
  if (dates && dates.length > 0) {
    suggestedParameters.startDate = dates[0];
    if (dates.length > 1) {
      suggestedParameters.endDate = dates[1];
    }
    confidence += 0.1;
  }
  
  // Exemplo: detectar IDs
  const idPattern = /[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}/gi;
  const ids = text.match(idPattern);
  if (ids && ids.length > 0) {
    suggestedParameters.id = ids[0];
    confidence += 0.2;
  }
  
  return {
    detectedResource,
    detectedOperation,
    confidence: Math.min(confidence, 1),
    suggestedParameters
  };
}

// Estrutura adaptativa do nó
export const adaptiveNodeTypeDescription: INodeTypeDescription = {
  displayName: 'Hotmart Adaptive',
  name: 'hotmartAdaptive',
  icon: 'file:hotmart.svg',
  group: ['transform'],
  version: 1,
  subtitle: '={{$parameter["adaptiveMode"] ? "🤖 Modo Adaptativo" : $parameter["resource"] + " - " + $parameter["operation"]}}',
  description: 'Nó Hotmart com capacidades adaptativas para AI Agents',
  defaults: {
    name: 'Hotmart Adaptive',
  },
  
  // Compatível com AI Agents
  usableAsTool: true,
  
  // Metadados estendidos para AI (comentado por enquanto)
  // codex: {
  //   categories: ['Marketing', 'Sales', 'AI'],
  //   subcategories: {
  //     Marketing: ['Email Marketing', 'Customer Data'],
  //     Sales: ['E-commerce', 'Payments'],
  //     AI: ['Adaptive', 'Context-Aware']
  //   },
  //   resources: {
  //     primaryDocumentation: [
  //       {
  //         url: 'https://developers.hotmart.com/docs/pt-BR/'
  //       }
  //     ]
  //   }
  // },
  
  inputs: [NodeConnectionTypes.Main],
  outputs: [NodeConnectionTypes.Main],
  
  credentials: [
    {
      name: 'hotmartOAuth2Api',
      required: true,
    },
  ],
  
  properties: [
    // Metadados AI aprimorados
    {
      displayName: 'AI Metadata Enhanced',
      name: '_aiMetadataEnhanced',
      type: 'hidden',
      default: {
        version: '2.0',
        capabilities: [
          'contextual_adaptation',
          'parameter_inference',
          'natural_language_processing',
          'self_configuration',
          'intelligent_routing',
          'error_recovery',
          'suggestion_engine'
        ],
        adaptiveFeatures: {
          contextAnalysis: true,
          autoConfiguration: true,
          learningCapability: false, // Futura implementação
          multiModalInput: false // Futura implementação
        },
        supportedLanguages: ['pt-BR', 'en-US', 'es-ES'],
        apiVersion: 'v1'
      },
    },
    
    // Modo Adaptativo
    {
      displayName: 'Modo Adaptativo',
      name: 'adaptiveMode',
      type: 'boolean',
      default: false,
      description: 'Ativa detecção automática de contexto e configuração inteligente',
    },
    
    // Input de contexto para modo adaptativo
    {
      displayName: 'Contexto ou Instrução',
      name: 'contextInput',
      type: 'string',
      typeOptions: {
        rows: 4,
      },
      default: '',
      placeholder: 'Ex: "Listar todas as vendas do último mês" ou "Cancelar assinatura 123"',
      description: 'Descreva o que deseja fazer em linguagem natural',
      displayOptions: {
        show: {
          adaptiveMode: [true],
        },
      },
    },
    
    // Análise de contexto (somente leitura)
    {
      displayName: 'Análise de Contexto',
      name: 'contextAnalysis',
      type: 'notice',
      default: '',
      displayOptions: {
        show: {
          adaptiveMode: [true],
        },
      },
    },
    
    // Campos tradicionais (quando não adaptativo)
    {
      displayName: 'Resource',
      name: 'resource',
      type: 'options',
      noDataExpression: true,
      options: [
        { name: 'Assinaturas', value: 'subscription' },
        { name: 'Vendas', value: 'sales' },
        { name: 'Produtos', value: 'product' },
        { name: 'Cupons', value: 'coupon' },
        { name: 'Área de Membros', value: 'club' },
        { name: 'Ingressos', value: 'tickets' },
        { name: 'Negociação', value: 'negotiate' },
      ],
      default: 'subscription',
      displayOptions: {
        show: {
          adaptiveMode: [false],
        },
      },
    },
    
    // Sugestões inteligentes
    {
      displayName: 'Sugestões Inteligentes',
      name: 'smartSuggestions',
      type: 'collection',
      placeholder: 'Adicionar Sugestão',
      default: {},
      displayOptions: {
        show: {
          adaptiveMode: [true],
        },
      },
      options: [
        {
          displayName: 'Recurso Detectado',
          name: 'detectedResource',
          type: 'string',
          default: '',
          description: 'Recurso identificado pelo contexto',
        },
        {
          displayName: 'Operação Detectada',
          name: 'detectedOperation',
          type: 'string',
          default: '',
          description: 'Operação identificada pelo contexto',
        },
        {
          displayName: 'Confiança',
          name: 'confidence',
          type: 'number',
          default: 0,
          description: 'Nível de confiança da detecção (0-1)',
        },
        {
          displayName: 'Parâmetros Sugeridos',
          name: 'suggestedParams',
          type: 'json',
          default: '{}',
          description: 'Parâmetros inferidos do contexto',
        },
      ],
    },
  ],
};

// Exemplo de uso da análise de contexto
const testCases = [
  "Quero listar todas as vendas de janeiro de 2024",
  "Cancelar a assinatura do cliente 123e4567-e89b-12d3-a456-426614174000",
  "Criar um cupom de 20% de desconto",
  "Ver o histórico de vendas com comissões",
  "Obter todos os alunos da área de membros",
  "Reembolsar a venda #12345"
];

console.log('=== Teste de Análise de Contexto ===\n');
testCases.forEach(testCase => {
  const analysis = analyzeContext(testCase);
  console.log(`Input: "${testCase}"`);
  console.log(`Análise:`, analysis);
  console.log('---\n');
});

// Exportar funções úteis
export { analyzeContext, CONTEXT_MAPPINGS };