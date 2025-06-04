# 🎯 Padrão de Desenvolvimento n8n-nodes-hotmart

## 📋 Checklist Automático para TODA Implementação

### 1. Antes de Começar
```bash
# SEMPRE executar antes de qualquer mudança
npm test                    # Garantir que tudo está funcionando
npm run test:missing        # Ver se há testes faltando
git checkout -b feat/nova-funcionalidade
```

### 2. Durante o Desenvolvimento

#### Para QUALQUER Operação Nova:
```bash
# 1. Criar a operação
# 2. IMEDIATAMENTE gerar os testes
npm run test:generate -- --operation=resource/operation --type=structure
npm run test:generate -- --operation=resource/operation --type=execution
npm run test:generate -- --operation=resource/operation --type=contract
```

#### Para Modificações:
```bash
# SEMPRE rodar teste de estrutura após mudanças em campos
npm run test:structure
```

### 3. Antes do Commit
```bash
# Script que faz TUDO automaticamente
./scripts/pre-commit-check.sh
```

Ou manualmente:
```bash
npm run lint:fix            # Corrigir problemas de lint
npm run typecheck          # Verificar tipos
npm test                   # Rodar todos os testes
npm run build              # Fazer build
```

### 4. Para Instalar e Testar
```bash
# Script único que faz tudo
./install

# Ou com backup automático
./scripts/build-and-install.sh
```

## 🤖 Automatização Completa

### Script Master: `dev-check.sh`

Vou criar um script que faz TUDO automaticamente:

```bash
#!/bin/bash
# scripts/dev-check.sh

echo "🔍 Verificando estado do projeto..."

# 1. Testes
echo "📋 Rodando testes..."
npm test || { echo "❌ Testes falharam!"; exit 1; }

# 2. Lint
echo "🧹 Verificando lint..."
npm run lint || npm run lint:fix

# 3. Build
echo "🔨 Fazendo build..."
npm run build || { echo "❌ Build falhou!"; exit 1; }

# 4. Verificar estrutura
echo "🏗️ Verificando estrutura de campos..."
npm run test:structure || { echo "❌ Problemas de estrutura!"; exit 1; }

# 5. Relatório
echo "📊 Gerando relatório..."
npm run test:quality-report

echo "✅ Tudo pronto para commit!"
```

## 🏗️ Padrão de Estrutura para Novos Nodes

### 1. Estrutura de Diretórios
```
nodes/
└── MeuServico/
    ├── MeuServico.node.ts
    ├── MeuServico.node.json
    ├── MeuServicoTrigger.node.ts    # Se tiver webhook
    ├── MeuServicoTrigger.node.json
    ├── meuservico.svg
    └── v1/
        ├── MeuServicoV1.node.ts
        ├── actions/
        │   ├── recurso1/
        │   │   ├── Recurso1.resource.ts
        │   │   └── operacao.operation.ts
        │   └── router.ts
        ├── transport/
        │   └── request.ts
        └── types/
            └── index.ts
```

### 2. Template para Nova Operation

```typescript
// actions/resource/operation.operation.ts
import type { INodeProperties, IExecuteFunctions } from 'n8n-workflow';

export const description: INodeProperties[] = [
  // SEMPRE seguir padrão de 3 níveis para filtros
  {
    displayName: 'Filtrar por X',
    name: 'xMode',
    type: 'options',
    options: [
      { name: 'Todos', value: 'all' },
      { name: 'Selecionar da Lista', value: 'list' },
      { name: 'Inserir Manualmente', value: 'manual' }
    ],
    default: 'all',
  },
  // Campos dependentes com displayOptions
];

export const execute = async function(
  this: IExecuteFunctions,
  items: INodeExecutionData[]
): Promise<INodeExecutionData[][]> {
  // Implementação
};
```

### 3. Testes Obrigatórios

Para CADA operation, criar 3 arquivos de teste:

1. **execution.test.ts** - Lógica funciona?
2. **structure.test.ts** - Campos estão corretos?
3. **contract.test.ts** - API está correta?

## 🚨 Regras de Ouro

### NUNCA:
- ❌ Commitar sem rodar testes
- ❌ Duplicar campos em diferentes níveis
- ❌ Criar operation sem os 3 tipos de teste
- ❌ Ignorar warnings do lint
- ❌ Fazer build manual sem o script

### SEMPRE:
- ✅ Usar scripts automatizados
- ✅ Seguir padrão de 3 níveis para filtros
- ✅ Validar IDs numéricos
- ✅ Testar no n8n antes de fazer PR
- ✅ Documentar mudanças significativas

## 📝 Workflow Completo

```bash
# 1. Começar nova feature
git checkout -b feat/minha-feature

# 2. Desenvolver
# ... código ...

# 3. Gerar testes automaticamente
npm run test:generate -- --operation=resource/op --type=structure

# 4. Verificar tudo
./scripts/dev-check.sh

# 5. Instalar e testar
./install

# 6. Commit
git add .
git commit -m "feat: implementar X"

# 7. Push e PR
git push origin feat/minha-feature
```

## 🔄 CI/CD Integration

### GitHub Actions (`.github/workflows/test.yml`)
```yaml
name: Tests
on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - run: npm ci
      - run: npm run lint
      - run: npm run typecheck
      - run: npm test
      - run: npm run test:structure
      - run: npm run test:quality-report
      - run: npm run build
```

## 📊 Métricas de Qualidade

### Mínimos Aceitáveis:
- Coverage: 80%+
- Testes de Estrutura: 100% das operations
- Lint: 0 erros
- Build: Sem erros
- Quality Score: 85+

### Como Verificar:
```bash
npm run test:quality-report
npm run test:coverage
npm run test:missing
```

## 🎯 TL;DR - Resumo Executivo

**Para não precisar perguntar toda vez:**

1. **Desenvolveu algo novo?**
   ```bash
   npm run test:generate -- --operation=X/Y --type=structure
   ./scripts/dev-check.sh
   ```

2. **Modificou campos UI?**
   ```bash
   npm run test:structure
   ```

3. **Antes de commitar?**
   ```bash
   ./scripts/pre-commit-check.sh
   ```

4. **Para instalar e testar?**
   ```bash
   ./install
   ```

**É SÓ ISSO!** Os scripts fazem todo o resto automaticamente.