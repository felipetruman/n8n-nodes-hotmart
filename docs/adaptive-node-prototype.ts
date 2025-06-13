/**
 * PROTÓTIPO: Sistema de Detecção Automática de Contexto IA/MCP no n8n
 * 
 * Este protótipo demonstra como implementar detecção automática de contexto
 * para adaptar o comportamento do nó baseado no ambiente de execução.
 */

import type { 
  IExecuteFunctions, 
  INodeType, 
  INodeTypeDescription,
  INodeProperties,
  IWorkflowMetadata,
  INode,
  WorkflowExecuteMode
} from 'n8n-workflow';

/**
 * Tipos de contexto detectáveis
 */
export type ExecutionContext = 'manual' | 'ai-agent' | 'mcp-server' | 'mcp-client' | 'webhook';

/**
 * Configuração de campo adaptativo
 */
interface AdaptiveFieldConfig {
  manual: INodeProperties;
  aiAgent: INodeProperties;
  mcpServer: INodeProperties;
  mcpClient: INodeProperties;
}

/**
 * Detector de contexto de execução
 */
export class ContextDetector {
  
  /**
   * Detecta o contexto de execução atual
   */
  static detectContext(executeFunctions: IExecuteFunctions): ExecutionContext {
    const detectors = [
      this.detectMCPServer(executeFunctions),
      this.detectMCPClient(executeFunctions), 
      this.detectAIAgent(executeFunctions),
      this.detectWebhook(executeFunctions),
    ];

    // Retorna o primeiro contexto detectado ou 'manual' como padrão
    return detectors.find(context => context !== 'manual') || 'manual';
  }

  /**
   * Detecta se está executando como MCP Server
   */
  private static detectMCPServer(ctx: IExecuteFunctions): ExecutionContext {
    try {
      // Método 1: Verificar nós MCP Server Trigger no workflow
      const workflow = ctx.getWorkflow();
      const hasMCPServerTrigger = this.hasNodeType(workflow, 'n8n-nodes-langchain.mcptrigger');
      
      if (hasMCPServerTrigger) {
        return 'mcp-server';
      }

      // Método 2: Verificar modo de execução webhook com padrão MCP
      const mode = ctx.getMode?.();
      if (mode === 'webhook') {
        const node = ctx.getNode();
        // Verificar se URL do webhook contém padrão MCP
        if (node.webhookId?.includes('mcp') || node.name?.toLowerCase().includes('mcp')) {
          return 'mcp-server';
        }
      }

      return 'manual';
    } catch (error) {
      return 'manual';
    }
  }

  /**
   * Detecta se está executando como MCP Client
   */
  private static detectMCPClient(ctx: IExecuteFunctions): ExecutionContext {
    try {
      const workflow = ctx.getWorkflow();
      const hasMCPClientTool = this.hasNodeType(workflow, 'n8n-nodes-langchain.toolmcp');
      
      if (hasMCPClientTool) {
        return 'mcp-client';
      }

      return 'manual';
    } catch (error) {
      return 'manual';
    }
  }

  /**
   * Detecta se está executando em contexto de AI Agent
   */
  private static detectAIAgent(ctx: IExecuteFunctions): ExecutionContext {
    try {
      const workflow = ctx.getWorkflow();
      
      // Verificar nós de AI/LangChain no workflow
      const aiNodeTypes = [
        'n8n-nodes-langchain.agent',
        'n8n-nodes-langchain.chatmodel',
        'n8n-nodes-langchain.chattrigger',
        '@n8n/langchain'
      ];

      const hasAINodes = aiNodeTypes.some(type => this.hasNodeType(workflow, type));
      
      if (hasAINodes) {
        return 'ai-agent';
      }

      // Verificar dados de entrada com padrões de IA
      const inputData = ctx.getInputData();
      const hasAIInput = inputData.some(item => 
        item.json?.fromAI || 
        item.json?.aiGenerated ||
        item.json?.__langchain_tool ||
        typeof item.json?.$fromAI === 'function'
      );

      if (hasAIInput) {
        return 'ai-agent';
      }

      return 'manual';
    } catch (error) {
      return 'manual';
    }
  }

  /**
   * Detecta execução via webhook
   */
  private static detectWebhook(ctx: IExecuteFunctions): ExecutionContext {
    try {
      const mode = ctx.getMode?.();
      return mode === 'webhook' ? 'webhook' : 'manual';
    } catch (error) {
      return 'manual';
    }
  }

  /**
   * Verifica se o workflow contém um tipo específico de nó
   */
  private static hasNodeType(workflow: IWorkflowMetadata, nodeType: string): boolean {
    return workflow.nodes?.some(node => 
      node.type === nodeType || 
      node.type.includes(nodeType.split('.').pop() || '')
    ) || false;
  }
}

/**
 * Gerador de campos adaptativos
 */
export class AdaptiveFieldGenerator {
  
  /**
   * Cria campo adaptativo para ID do produto
   */
  static createProductIdField(): AdaptiveFieldConfig {
    return {
      manual: {
        displayName: 'ID do Produto',
        name: 'productId',
        type: 'options',
        loadOptions: 'getProducts',
        required: true,
        default: '',
        description: 'Selecione o produto da lista',
      },
      
      aiAgent: {
        displayName: 'ID do Produto',
        name: 'productId', 
        type: 'string',
        required: true,
        default: '',
        description: 'ID do produto (será definido pela IA baseado no contexto)',
        placeholder: 'A IA definirá automaticamente',
      },

      mcpServer: {
        displayName: 'ID do Produto',
        name: 'productId',
        type: 'string', 
        required: true,
        default: '',
        description: 'ID do produto (fornecido pelo cliente MCP)',
        placeholder: 'Definido pelo cliente MCP',
      },

      mcpClient: {
        displayName: 'ID do Produto',
        name: 'productId',
        type: 'string',
        required: true, 
        default: '',
        description: 'ID do produto (obtido do servidor MCP)',
        placeholder: 'Obtido do servidor MCP',
      }
    };
  }

  /**
   * Cria campo adaptativo genérico
   */
  static createAdaptiveField(
    fieldName: string,
    configs: Partial<AdaptiveFieldConfig>
  ): AdaptiveFieldConfig {
    const defaults: AdaptiveFieldConfig = {
      manual: {
        displayName: fieldName,
        name: fieldName.toLowerCase().replace(/\s+/g, '_'),
        type: 'string',
        default: '',
        description: `Campo ${fieldName} para uso manual`,
      },
      aiAgent: {
        displayName: fieldName,
        name: fieldName.toLowerCase().replace(/\s+/g, '_'),
        type: 'string', 
        default: '',
        description: `Campo ${fieldName} definido pela IA`,
      },
      mcpServer: {
        displayName: fieldName,
        name: fieldName.toLowerCase().replace(/\s+/g, '_'),
        type: 'string',
        default: '',
        description: `Campo ${fieldName} fornecido pelo cliente MCP`,
      },
      mcpClient: {
        displayName: fieldName,
        name: fieldName.toLowerCase().replace(/\s+/g, '_'),
        type: 'string',
        default: '',
        description: `Campo ${fieldName} obtido do servidor MCP`,
      }
    };

    return {
      manual: { ...defaults.manual, ...configs.manual },
      aiAgent: { ...defaults.aiAgent, ...configs.aiAgent },
      mcpServer: { ...defaults.mcpServer, ...configs.mcpServer },
      mcpClient: { ...defaults.mcpClient, ...configs.mcpClient },
    };
  }
}

/**
 * Nó adaptativo que muda comportamento baseado no contexto
 */
export class AdaptiveHotmartNode implements INodeType {
  description: INodeTypeDescription;

  constructor(baseDescription: INodeTypeDescription) {
    this.description = {
      ...baseDescription,
      properties: this.getAdaptiveProperties(),
    };
  }

  /**
   * Gera propriedades adaptativas baseadas no contexto
   * LIMITAÇÃO: Esta função roda no momento da criação do nó,
   * não durante a execução, então não tem acesso ao contexto de execução
   */
  private getAdaptiveProperties(): INodeProperties[] {
    // TODO: Implementar detecção estática ou lazy loading
    // Por enquanto, retorna campos padrão com indicação de contexto
    
    const productIdField = AdaptiveFieldGenerator.createProductIdField();
    
    return [
      {
        displayName: '🤖 Modo de Operação',
        name: 'operationMode',
        type: 'notice',
        default: '',
        description: 'Este nó adapta automaticamente seus campos baseado no contexto de execução (Manual, IA Agent, MCP Server/Client)',
      },
      
      // Campo condicional baseado em detecção manual
      {
        displayName: 'Tipo de Contexto',
        name: 'contextType',
        type: 'options',
        options: [
          { name: 'Automático (Detectar)', value: 'auto' },
          { name: 'Manual', value: 'manual' },
          { name: 'IA Agent', value: 'ai-agent' },
          { name: 'MCP Server', value: 'mcp-server' },
          { name: 'MCP Client', value: 'mcp-client' },
        ],
        default: 'auto',
        description: 'Selecione o tipo de contexto ou deixe em "Automático" para detecção automática',
      },

      // Campos condicionais para cada contexto
      {
        ...productIdField.manual,
        displayOptions: {
          show: {
            contextType: ['manual'],
          },
        },
      },
      {
        ...productIdField.aiAgent,
        displayOptions: {
          show: {
            contextType: ['ai-agent'],
          },
        },
      },
      {
        ...productIdField.mcpServer,
        displayOptions: {
          show: {
            contextType: ['mcp-server'],
          },
        },
      },
      {
        ...productIdField.mcpClient,
        displayOptions: {
          show: {
            contextType: ['mcp-client'],
          },
        },
      },
    ];
  }

  /**
   * Execução adaptativa baseada no contexto
   */
  async execute(this: IExecuteFunctions) {
    // Detectar contexto em tempo de execução
    const detectedContext = ContextDetector.detectContext(this);
    const userContext = this.getNodeParameter('contextType', 0) as string;
    
    // Usar contexto detectado se modo automático, senão usar escolha do usuário
    const finalContext = userContext === 'auto' ? detectedContext : userContext;
    
    console.log(`🔍 Contexto detectado: ${detectedContext}`);
    console.log(`⚙️ Contexto final usado: ${finalContext}`);
    
    // Adaptar comportamento baseado no contexto
    switch (finalContext) {
      case 'ai-agent':
        return this.executeForAIAgent();
      case 'mcp-server': 
        return this.executeForMCPServer();
      case 'mcp-client':
        return this.executeForMCPClient();
      default:
        return this.executeForManual();
    }
  }

  private async executeForAIAgent() {
    // Comportamento otimizado para IA
    console.log('🤖 Executando em modo IA Agent');
    // Implementação específica para IA
    return [[]];
  }

  private async executeForMCPServer() {
    // Comportamento como servidor MCP
    console.log('🌐 Executando em modo MCP Server');
    // Implementação específica para MCP Server
    return [[]];
  }

  private async executeForMCPClient() {
    // Comportamento como cliente MCP
    console.log('📡 Executando em modo MCP Client');
    // Implementação específica para MCP Client
    return [[]];
  }

  private async executeForManual() {
    // Comportamento padrão manual
    console.log('👤 Executando em modo Manual');
    // Implementação padrão
    return [[]];
  }
}

/**
 * RESULTADO DA INVESTIGAÇÃO:
 * 
 * ✅ POSSÍVEL: Detecção de contexto em tempo de execução
 * ✅ POSSÍVEL: Adaptação de comportamento baseada no contexto
 * ❌ LIMITAÇÃO: Propriedades do nó são estáticas (definidas na criação)
 * 
 * SOLUÇÕES VIÁVEIS:
 * 1. Campo condicional manual (contextType) + detecção automática
 * 2. Lazy loading de opções baseado no contexto
 * 3. Campos múltiplos com displayOptions
 * 4. Validação inteligente em tempo de execução
 * 
 * IMPLEMENTAÇÃO RECOMENDADA:
 * - Usar campo "Tipo de Contexto" com opção "Automático"
 * - Detectar contexto em execute() e adaptar comportamento
 * - Manter compatibilidade com workflows existentes
 * - Documentar comportamento para usuários
 */