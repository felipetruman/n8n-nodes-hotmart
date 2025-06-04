# 🧪 Cultura de Testes - n8n-nodes-hotmart

> "Um bug encontrado em produção custa 100x mais que um bug encontrado em testes" - IBM Systems Sciences Institute

## 📋 Índice
1. [Filosofia de Testes](#filosofia-de-testes)
2. [Tipos de Testes Obrigatórios](#tipos-de-testes-obrigatórios)
3. [Padrões e Convenções](#padrões-e-convenções)
4. [Templates Prontos](#templates-prontos)
5. [Checklist Pré-Commit](#checklist-pré-commit)
6. [Métricas de Qualidade](#métricas-de-qualidade)
7. [Ferramentas e Setup](#ferramentas-e-setup)

## 🎯 Filosofia de Testes

### Princípios Fundamentais

1. **"Test First, Code Later"** - Escreva o teste antes da implementação quando possível
2. **"If It's Not Tested, It's Broken"** - Código sem teste é débito técnico
3. **"Quality Over Coverage"** - 80% de cobertura bem feita > 99% mal feita
4. **"Test What Matters"** - Foque em comportamento, não implementação

### O Que NÃO É Aceitável

❌ Testes que apenas verificam se "não quebra"  
❌ Copy-paste de testes sem adaptação  
❌ Ignorar testes falhando  
❌ Mockar demais (esconder bugs reais)  
❌ Testar apenas o "caminho feliz"  

## 🔍 Tipos de Testes Obrigatórios

### 1. Testes de Estrutura de UI (NOVO!)

**Quando:** SEMPRE que criar/modificar operations com campos de UI

```typescript
// __tests__/unit/actions/[resource]/[operation].structure.test.ts
describe('[Operation] UI Structure Tests', () => {
  it('should not have duplicate field names across levels', () => {
    // Teste que encontraria o bug do status duplicado
  });
  
  it('should follow the established UI patterns', () => {
    // Verificar padrão 3-níveis, etc
  });
  
  it('should have all required field properties', () => {
    // displayName, name, type, etc
  });
});
```

### 2. Testes de Execução

**Quando:** Toda lógica de negócio

```typescript
describe('[Operation] Execution Tests', () => {
  it('should handle success case correctly', () => {});
  it('should handle API errors gracefully', () => {});
  it('should process empty input arrays', () => {});
  it('should respect continueOnFail setting', () => {});
});
```

### 3. Testes de Contrato de API

**Quando:** Qualquer integração com API externa

```typescript
describe('[Operation] API Contract Tests', () => {
  it('should send correct parameters to API', () => {
    // Verificar EXATAMENTE o que é enviado
  });
  
  it('should handle all possible API responses', () => {
    // 200, 400, 401, 404, 500, etc
  });
});
```

### 4. Testes de Snapshot

**Quando:** Estruturas complexas que não devem mudar sem intenção

```typescript
describe('[Operation] Snapshot Tests', () => {
  it('should match field structure snapshot', () => {
    expect(description).toMatchSnapshot();
  });
  
  it('should match output format snapshot', () => {
    expect(formattedOutput).toMatchSnapshot();
  });
});
```

### 5. Testes de Integração

**Quando:** Fluxos que envolvem múltiplos componentes

```typescript
describe('[Resource] Integration Tests', () => {
  it('should work with real API responses', () => {});
  it('should handle pagination correctly', () => {});
  it('should process webhook events end-to-end', () => {});
});
```

### 6. Testes de Validação

**Quando:** Inputs do usuário precisam ser validados

```typescript
describe('[Field] Validation Tests', () => {
  it('should validate email format', () => {});
  it('should reject invalid product IDs', () => {});
  it('should handle edge cases', () => {});
});
```

## 📐 Padrões e Convenções

### Estrutura de Arquivos

```
__tests__/
├── unit/
│   ├── actions/
│   │   └── [resource]/
│   │       ├── [operation].test.ts         # Execução
│   │       ├── [operation].structure.test.ts # UI/Campos
│   │       └── [operation].contract.test.ts  # API
│   ├── helpers/
│   └── transport/
├── integration/
├── fixtures/
└── snapshots/
```

### Nomenclatura de Testes

```typescript
// ✅ BOM: Específico e claro
it('should return subscription_status as string when multiple statuses selected', () => {});

// ❌ RUIM: Genérico demais
it('should work correctly', () => {});
```

### Cobertura Mínima por Tipo

- **Operations**: 90% de cobertura
- **Helpers**: 95% de cobertura  
- **Transport**: 85% de cobertura
- **Types**: N/A (são tipos)

## 🔨 Templates Prontos

### Template: Teste de Estrutura

```typescript
// Template salvo em: scripts/templates/structure.test.template.ts
import { description } from '[OPERATION_PATH]';
import { validateFieldStructure, findDuplicateFields, checkUIPatterns } from '@/test-utils';

describe('[OPERATION_NAME] Structure Tests', () => {
  describe('Field Structure Validation', () => {
    it('should not have duplicate field names', () => {
      const duplicates = findDuplicateFields(description);
      expect(duplicates).toHaveLength(0);
    });

    it('should follow 3-level filter pattern for list operations', () => {
      const hasCorrectPattern = checkUIPatterns.threeLevel(description);
      expect(hasCorrectPattern).toBe(true);
    });

    it('should have all required field properties', () => {
      const validation = validateFieldStructure(description);
      expect(validation.errors).toHaveLength(0);
    });

    it('should match structure snapshot', () => {
      const structure = description.map(field => ({
        name: field.name,
        type: field.type,
        required: field.required || false,
        options: field.type === 'collection' ? field.options?.length : undefined
      }));
      expect(structure).toMatchSnapshot();
    });
  });

  describe('Field Relationships', () => {
    it('should have correct displayOptions dependencies', () => {
      // Verificar se campos condicionais estão corretos
    });

    it('should not reference non-existent fields', () => {
      // Verificar referências quebradas
    });
  });
});
```

### Template: Teste de Contrato

```typescript
// Template salvo em: scripts/templates/contract.test.template.ts
import { execute } from '[OPERATION_PATH]';
import { mockExecutionContext, captureAPICall } from '@/test-utils';

describe('[OPERATION_NAME] API Contract Tests', () => {
  describe('Request Contract', () => {
    it('should send correct parameters for basic request', async () => {
      const context = mockExecutionContext({
        parameters: { /* ... */ }
      });

      await execute.call(context, []);
      
      const apiCall = captureAPICall();
      expect(apiCall).toMatchObject({
        method: 'GET',
        endpoint: '/expected/endpoint',
        query: {
          expected_param: 'value'
        }
      });
    });

    it('should handle array parameters correctly', async () => {
      // Verificar serialização de arrays
    });

    it('should omit undefined parameters', async () => {
      // Verificar que undefined não é enviado
    });
  });

  describe('Response Contract', () => {
    it('should handle standard success response', async () => {
      // Mock e verificação
    });

    it('should handle pagination response', async () => {
      // Verificar next_page_token, etc
    });

    it('should handle error responses', async () => {
      // 400, 401, 404, 500
    });
  });
});
```

## ✅ Checklist Pré-Commit

### Para Novas Operations

- [ ] Teste de execução com casos de sucesso e erro
- [ ] Teste de estrutura validando campos UI
- [ ] Teste de contrato verificando parâmetros API
- [ ] Teste de snapshot para estrutura
- [ ] Teste de validação para inputs
- [ ] Documentação dos casos de teste

### Para Modificações

- [ ] Testes existentes continuam passando
- [ ] Novos testes para nova funcionalidade
- [ ] Snapshots atualizados conscientemente
- [ ] Sem duplicação de campos/lógica
- [ ] Performance não degradou

## 📊 Métricas de Qualidade

### O Que Medimos

1. **Coverage por Tipo de Teste**
   - Unit: 90%+
   - Structure: 100% (todas operations)
   - Contract: 100% (todas integrações)
   - Integration: 80%+

2. **Qualidade dos Testes**
   - Asserções por teste: 2-5 (nem muito, nem pouco)
   - Mocks por teste: máximo 3
   - Tempo de execução: < 50ms por teste unitário

3. **Bugs em Produção**
   - Meta: < 1 bug/mês
   - Bugs que testes deveriam pegar: 0

### Dashboard de Qualidade

```bash
# Rodar relatório de qualidade
npm run test:quality-report

# Output esperado:
# ✅ Unit Tests: 92% coverage, 245 tests
# ✅ Structure Tests: 100% coverage, 48 tests  
# ✅ Contract Tests: 100% coverage, 36 tests
# ⚠️  Integration Tests: 78% coverage, 18 tests
# 
# 🎯 Quality Score: 94/100
```

## 🛠 Ferramentas e Setup

### Instalação Inicial

```bash
# Instalar dependências de teste
npm install --save-dev @testing-library/node
npm install --save-dev jest-extended
npm install --save-dev jest-snapshot
npm install --save-dev jest-json-schema

# Configurar Git Hooks
npm install --save-dev husky lint-staged
npx husky init
```

### Configuração do Jest

```javascript
// jest.config.js - adicionar
module.exports = {
  // ... existing config
  projects: [
    {
      displayName: 'unit',
      testMatch: ['<rootDir>/__tests__/unit/**/*.test.ts'],
    },
    {
      displayName: 'structure',
      testMatch: ['<rootDir>/__tests__/unit/**/*.structure.test.ts'],
    },
    {
      displayName: 'contract',
      testMatch: ['<rootDir>/__tests__/unit/**/*.contract.test.ts'],
    },
    {
      displayName: 'integration',
      testMatch: ['<rootDir>/__tests__/integration/**/*.test.ts'],
    },
  ],
  coverageThreshold: {
    global: {
      branches: 85,
      functions: 90,
      lines: 90,
      statements: 90,
    },
  },
};
```

### Scripts NPM

```json
{
  "scripts": {
    "test:structure": "jest --selectProjects=structure",
    "test:contract": "jest --selectProjects=contract",
    "test:quality-report": "node scripts/test-quality-report.js",
    "test:generate": "node scripts/generate-test.js",
    "test:missing": "node scripts/find-missing-tests.js"
  }
}
```

### Git Hooks

```bash
# .husky/pre-commit
#!/bin/sh
. "$(dirname "$0")/_/husky.sh"

# Verificar testes de estrutura para arquivos modificados
npm run test:structure -- --findRelatedTests

# Verificar se há testes faltando
npm run test:missing -- --staged
```

## 🚨 Regras de Ouro

1. **NUNCA** faça commit de código sem teste
2. **NUNCA** desabilite um teste sem criar issue
3. **SEMPRE** rode os testes localmente antes do push
4. **SEMPRE** atualize snapshots conscientemente
5. **SEMPRE** teste casos extremos e erros

## 📚 Recursos de Aprendizado

- [Jest Documentation](https://jestjs.io/docs/getting-started)
- [Testing Best Practices](https://github.com/goldbergyoni/javascript-testing-best-practices)
- [n8n Node Development](https://docs.n8n.io/integrations/creating-nodes/)
- Videos internos de treinamento (em desenvolvimento)

## 🎖 Reconhecimento

Mensalmente, reconheceremos:
- 🏆 "Test Champion" - Melhor cobertura de testes
- 🛡 "Bug Hunter" - Mais bugs prevenidos
- 📚 "Test Educator" - Melhor documentação/ajuda

---

**Lembre-se:** Testes não são overhead, são investimento. Um bug em produção custa tempo, dinheiro e confiança. Um teste bem escrito custa apenas alguns minutos.

*"Legacy code is code without tests"* - Michael Feathers