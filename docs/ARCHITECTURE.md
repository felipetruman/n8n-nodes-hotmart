# 🏗️ Arquitetura - n8n-nodes-hotmart

Visão detalhada da arquitetura técnica do projeto e decisões de design.

## 🎯 Visão Geral

O n8n-nodes-hotmart foi projetado seguindo princípios de **modularidade**, **testabilidade** e **extensibilidade**, criando uma base sólida para integração com a API Hotmart.

```mermaid
graph TB
    A[n8n Core] --> B[Hotmart Node]
    A --> C[Hotmart Trigger Node]
    
    B --> D[Version Router v1]
    C --> E[Webhook Handler]
    
    D --> F[Resource Router]
    F --> G[Operations]
    G --> H[HTTP Transport]
    
    E --> I[Event Processor]
    I --> J[Smart Routing]
    
    H --> K[Hotmart API]
    
    style A fill:#e1f5fe
    style B fill:#f3e5f5
    style C fill:#f3e5f5
    style K fill:#fff3e0
```

## 📁 Estrutura do Projeto

### Organização de Diretórios

```
n8n-nodes-hotmart/
├── nodes/                          # Nós n8n
│   └── Hotmart/
│       ├── Hotmart.node.ts         # Nó principal (versioned)
│       ├── HotmartTrigger.node.ts  # Nó trigger (webhooks)
│       └── v1/                     # Implementação v1
│           ├── HotmartV1.node.ts   # Core v1
│           ├── actions/            # Recursos e operações
│           ├── transport/          # Comunicação HTTP
│           ├── helpers/            # Utilitários
│           ├── methods/            # Métodos n8n
│           └── types/              # Tipos TypeScript
├── credentials/                    # Credenciais OAuth2
├── __tests__/                      # Testes completos
├── scripts/                        # Automação
├── docs/                          # Documentação
└── examples/                      # Workflows exemplo
```

### Padrão de Versionamento

```typescript
// Hotmart.node.ts - Versioned Node Pattern
export class Hotmart implements INodeType {
  description: INodeTypeDescription = {
    version: [1],
    defaults: {
      name: 'Hotmart',
    },
    // Delega para implementações versionadas
  };
}

// HotmartV1.node.ts - Implementação específica
export class HotmartV1 implements IVersionedNodeType {
  description: INodeTypeDescription = {
    version: 1,
    // Implementação completa da v1
  };
}
```

## 🔧 Componentes Principais

### 1. System Core

```typescript
// Arquitetura do nó principal
interface NodeArchitecture {
  entry: 'Hotmart.node.ts',           // Ponto de entrada
  versioning: 'v1/HotmartV1.node.ts', // Versionamento
  routing: 'actions/router.ts',        // Roteamento
  transport: 'transport/request.ts',   // HTTP client
  helpers: 'helpers/*',                // Utilitários
  types: 'types/index.ts'              // Definições de tipo
}
```

### 2. Resource & Operations Pattern

```typescript
// Padrão de organização por recurso
interface ResourcePattern {
  structure: {
    'actions/sales/': {
      'sales.resource.ts': 'Definição do recurso',
      'getHistory.operation.ts': 'Operação específica',
      'getCommissions.operation.ts': 'Outra operação',
      'index.ts': 'Exports consolidados'
    }
  }
}

// Exemplo: sales.resource.ts
export const salesResource: INodeProperties = {
  displayName: 'Resource',
  name: 'resource',
  type: 'options',
  options: [
    {
      name: 'Sales',
      value: 'sales',
      description: 'Operações de vendas'
    }
  ]
};
```

### 3. Router System

```typescript
// Router pattern para escalabilidade
interface RouterArchitecture {
  'router.ts': {
    purpose: 'Rotear chamadas para recursos corretos',
    pattern: 'Factory + Strategy',
    extensibility: 'Adicionar recursos sem modificar core'
  }
}

// Implementação do router
export async function router(
  resource: string,
  operation: string,
  context: IExecuteFunctions,
  items: INodeExecutionData[]
): Promise<INodeExecutionData[][]> {
  
  const resourceMap = {
    sales: () => import('./sales'),
    subscriptions: () => import('./subscriptions'),
    products: () => import('./products'),
    // Facilmente extensível
  };
  
  const resourceModule = await resourceMap[resource]();
  return resourceModule.execute(operation, context, items);
}
```

## 🌐 Transport Layer

### HTTP Client Abstraction

```typescript
// transport/request.ts - Cliente HTTP centralizado
interface TransportArchitecture {
  authentication: 'OAuth2 + automatic refresh',
  retry_logic: 'Exponential backoff',
  rate_limiting: 'Automatic throttling',
  error_handling: 'Standardized errors',
  caching: 'Response caching when appropriate'
}

// Implementação
export class HotmartHttpClient {
  async request<T>(config: RequestConfig): Promise<T> {
    // 1. Aplicar autenticação
    await this.ensureAuthenticated();
    
    // 2. Rate limiting
    await this.respectRateLimit();
    
    // 3. Fazer request com retry
    return this.executeWithRetry(config);
  }
}
```

### Request/Response Pipeline

```mermaid
graph LR
    A[n8n Input] --> B[Parameter Validation]
    B --> C[Request Builder]
    C --> D[Authentication]
    D --> E[Rate Limiting]
    E --> F[HTTP Request]
    F --> G[Response Handler]
    G --> H[Error Handler]
    H --> I[Data Formatter]
    I --> J[n8n Output]
    
    F -.-> K[Hotmart API]
    
    style A fill:#e3f2fd
    style J fill:#e8f5e8
    style K fill:#fff3e0
```

## 🎭 Webhook Architecture

### Event Processing System

```typescript
// HotmartTrigger.node.ts - Arquitetura de webhooks
interface WebhookArchitecture {
  modes: {
    standard: 'Single output for all events',
    smart: 'Multiple outputs by event type',
    super_smart: 'Ultra-granular separation'
  },
  processing: {
    validation: 'Signature + IP validation',
    routing: 'Smart event routing',
    transformation: 'Event normalization'
  }
}

// Smart routing implementation
export class SmartEventRouter {
  route(event: HotmartEvent): number {
    const eventMap = {
      // Purchase events → Output 0
      'PURCHASE_APPROVED': 0,
      'PURCHASE_COMPLETE': 0,
      
      // Subscription events → Output 1
      'SUBSCRIPTION_CANCELLATION': 1,
      'SWITCH_PLAN': 1,
      
      // Refund events → Output 2
      'PURCHASE_CANCELED': 2,
      'SUBSCRIPTION_REFUND': 2,
    };
    
    return eventMap[event.type] ?? -1; // Default output
  }
}
```

## 🧪 Testing Architecture

### Pirâmide de Testes

```mermaid
pyramid
    title Testing Pyramid
    
    "E2E Tests" : 10
    "Integration Tests" : 20
    "Contract Tests" : 30
    "Unit Tests" : 40
```

### Test Structure

```typescript
interface TestArchitecture {
  unit: {
    path: '__tests__/unit/',
    coverage: '90%+',
    types: ['Execution', 'Structure', 'Contract']
  },
  integration: {
    path: '__tests__/integration/',
    coverage: '80%+',
    focus: 'API interactions'
  },
  e2e: {
    path: '__tests__/e2e/',
    coverage: '70%+',
    focus: 'Full workflows'
  }
}

// Exemplo: structure test
describe('Sales Operations Structure', () => {
  it('should follow 3-level filter pattern', () => {
    const fields = getHistoryOperation.description;
    expect(hasThreeLevelPattern(fields)).toBe(true);
  });
});
```

## 🔄 Data Flow

### Request Flow

```mermaid
sequenceDiagram
    participant U as User/n8n
    participant N as Node
    participant R as Router
    participant O as Operation
    participant T as Transport
    participant H as Hotmart API
    
    U->>N: Execute with parameters
    N->>R: Route to resource/operation
    R->>O: Execute specific operation
    O->>T: Make HTTP request
    T->>H: API call
    H-->>T: Response
    T-->>O: Processed response
    O-->>R: Formatted data
    R-->>N: Final result
    N-->>U: n8n output format
```

### Error Flow

```mermaid
graph TD
    A[Error Occurs] --> B{Error Type?}
    B -->|HTTP Error| C[HTTP Error Handler]
    B -->|Validation Error| D[Validation Handler]
    B -->|Auth Error| E[Auth Error Handler]
    
    C --> F[Retry Logic]
    D --> G[User-Friendly Message]
    E --> H[Token Refresh]
    
    F --> I{Retry Success?}
    I -->|Yes| J[Continue]
    I -->|No| K[Fail with Context]
    
    G --> L[Detailed Error Info]
    H --> M{Refresh Success?}
    M -->|Yes| N[Retry Original Request]
    M -->|No| O[Authentication Failed]
    
    style A fill:#ffebee
    style K fill:#ffcdd2
    style O fill:#ffcdd2
```

## 🎨 Design Patterns

### 1. Factory Pattern

```typescript
// Para criação de operações
export class OperationFactory {
  static create(resource: string, operation: string): Operation {
    const operationMap = {
      'sales.getHistory': () => new SalesHistoryOperation(),
      'subscriptions.getAll': () => new SubscriptionsListOperation(),
      // Pattern facilita extensão
    };
    
    return operationMap[`${resource}.${operation}`]();
  }
}
```

### 2. Strategy Pattern

```typescript
// Para diferentes modos de webhook
interface WebhookStrategy {
  process(event: HotmartEvent): WebhookOutput[];
}

export class SmartWebhookStrategy implements WebhookStrategy {
  process(event: HotmartEvent): WebhookOutput[] {
    // Lógica específica do modo smart
  }
}
```

### 3. Builder Pattern

```typescript
// Para construção de requests complexos
export class RequestBuilder {
  private config: RequestConfig = {};
  
  setEndpoint(endpoint: string): this {
    this.config.endpoint = endpoint;
    return this;
  }
  
  setFilters(filters: Record<string, any>): this {
    this.config.params = { ...this.config.params, ...filters };
    return this;
  }
  
  build(): RequestConfig {
    return this.config;
  }
}
```

## 🚀 Performance Architecture

### Caching Strategy

```typescript
interface CacheArchitecture {
  levels: {
    l1: 'In-memory (node scope)',
    l2: 'n8n workflow scope',
    l3: 'Redis (optional)'
  },
  policies: {
    products: 'TTL: 1 hour',
    subscriptions: 'TTL: 5 minutes',
    sales: 'No cache (real-time)'
  }
}

// Cache implementation
export class CacheManager {
  async get<T>(key: string): Promise<T | null> {
    // L1: Memory
    if (this.memoryCache.has(key)) {
      return this.memoryCache.get(key);
    }
    
    // L2: n8n context
    const contextValue = await this.context.getNodeParameter(key);
    if (contextValue) {
      this.memoryCache.set(key, contextValue);
      return contextValue;
    }
    
    return null;
  }
}
```

### Pagination Handling

```typescript
interface PaginationArchitecture {
  strategy: 'Automatic continuation',
  implementation: 'Cursor-based + offset fallback',
  memory_management: 'Streaming for large datasets'
}

// Auto-pagination
export async function* paginateResults<T>(
  requester: () => Promise<PaginatedResponse<T>>
): AsyncGenerator<T[], void, unknown> {
  let hasMore = true;
  let cursor: string | undefined;
  
  while (hasMore) {
    const response = await requester();
    yield response.data;
    
    cursor = response.next_page_token;
    hasMore = !!cursor;
  }
}
```

## 🔐 Security Architecture

### Multi-Layer Security

```mermaid
graph TB
    A[External Request] --> B[Network Layer]
    B --> C[Application Layer]
    C --> D[Authentication Layer]
    D --> E[Authorization Layer]
    E --> F[Business Logic]
    F --> G[Data Layer]
    
    B --> B1[IP Whitelist<br/>Rate Limiting<br/>DDoS Protection]
    C --> C1[Input Validation<br/>Sanitization<br/>HTTPS Only]
    D --> D1[OAuth2<br/>Token Validation<br/>Multi-factor]
    E --> E1[Scope Checking<br/>Resource Access<br/>Audit Logging]
    F --> F1[Business Rules<br/>Data Validation<br/>Error Handling]
    G --> G1[Encryption<br/>Access Controls<br/>Audit Trail]
    
    style A fill:#ffebee
    style G fill:#e8f5e8
```

## 📊 Monitoring & Observability

### Telemetry Architecture

```typescript
interface ObservabilityStack {
  metrics: {
    performance: 'Request duration, throughput',
    business: 'API calls per resource, error rates',
    system: 'Memory usage, CPU usage'
  },
  logging: {
    structured: 'JSON format with correlation IDs',
    levels: 'Error, Warn, Info, Debug',
    context: 'User ID, request ID, operation'
  },
  tracing: {
    distributed: 'Request flow through components',
    correlation: 'End-to-end request tracking'
  }
}

// Structured logging
export class Logger {
  info(message: string, context: LogContext) {
    console.log(JSON.stringify({
      timestamp: new Date().toISOString(),
      level: 'INFO',
      message,
      correlation_id: context.correlationId,
      user_id: context.userId,
      operation: context.operation,
      ...context.metadata
    }));
  }
}
```

## 🔄 Deployment Architecture

### Container Strategy

```dockerfile
# Multi-stage build for optimization
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

FROM node:18-alpine AS runtime
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nextjs -u 1001
WORKDIR /app
COPY --from=builder --chown=nextjs:nodejs /app/node_modules ./node_modules
COPY --chown=nextjs:nodejs . .

USER nextjs
EXPOSE 3000
CMD ["npm", "start"]
```

### Scaling Considerations

```yaml
# Horizontal scaling strategy
deployment:
  replicas: 3
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
  
resources:
  requests:
    memory: "256Mi"
    cpu: "100m"
  limits:
    memory: "512Mi"
    cpu: "500m"

# Auto-scaling
hpa:
  minReplicas: 2
  maxReplicas: 10
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 70
```

## 💡 Architectural Decisions (ADRs)

### ADR-001: Versioned Node Pattern
**Decision:** Usar padrão de nós versionados  
**Rationale:** Permite evolução da API sem quebrar workflows existentes  
**Alternatives:** Single node com backward compatibility  
**Status:** Accepted  

### ADR-002: Resource-Based Organization
**Decision:** Organizar por recursos (sales, subscriptions, etc.)  
**Rationale:** Escalabilidade e manutenibilidade  
**Alternatives:** Single file com todas operações  
**Status:** Accepted  

### ADR-003: Smart Webhook Routing
**Decision:** Múltiplos outputs baseados em tipo de evento  
**Rationale:** Simplifica workflows complexos  
**Alternatives:** Single output com filtering manual  
**Status:** Accepted  

## 🎯 Future Architecture

### Roadmap Arquitetural

```mermaid
timeline
    title Evolução Arquitetural
    
    section v1.0 (Atual)
        : Arquitetura base
        : Recursos principais
        : Testes 100%
    
    section v1.5 (Q3 2025)
        : GraphQL support
        : Advanced caching
        : Real-time subscriptions
    
    section v2.0 (Q1 2026)
        : Microservices ready
        : Event sourcing
        : AI-native operations
```

---

**🏗️ Arquitetura sólida é a base para crescimento sustentável e confiabilidade em produção!**