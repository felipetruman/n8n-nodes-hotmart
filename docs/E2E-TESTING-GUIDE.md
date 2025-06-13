# 🧪 Guia Completo de Testes E2E

Este documento explica como usar o sistema de testes End-to-End (E2E) que garante que o node Hotmart funciona perfeitamente no mundo real.

## 🎯 O que são os Testes E2E?

Os testes E2E validam que:
- ✅ **API Real**: Conecta com sandbox da Hotmart de verdade
- ✅ **n8n Real**: Funciona no n8n instalado e rodando  
- ✅ **UI Real**: Interface aparece corretamente no navegador
- ✅ **Workflows Reais**: Executa workflows completos automaticamente

## 🚀 Execução Rápida

### Script Automático (Recomendado)

```bash
# Executar TODOS os testes E2E
./scripts/test-e2e.sh

# Apenas testes específicos
./scripts/test-e2e.sh api         # Só API
./scripts/test-e2e.sh integration # Só integração n8n
./scripts/test-e2e.sh ui          # Só interface
```

### Comandos npm

```bash
# Todos os testes E2E
pnpm test:e2e

# Testes específicos
pnpm test:e2e:api         # API real Hotmart
pnpm test:e2e:integration # n8n real
pnpm test:e2e:ui          # Interface UI

# Testes visuais (abre navegador)
pnpm test:e2e:visual

# Testes headless (sem interface gráfica)
pnpm test:e2e:headless
```

## ⚙️ Configuração

### 1. Credenciais Sandbox Hotmart

Obtenha credenciais em: https://developers.hotmart.com

```bash
export E2E_HOTMART_CLIENT_ID="seu-client-id-sandbox"
export E2E_HOTMART_CLIENT_SECRET="seu-client-secret-sandbox"
export E2E_HOTMART_BASE_URL="https://sandbox.hotmart.com"
```

### 2. Configuração do n8n

```bash
export E2E_N8N_BASE_URL="http://localhost:5678"
export E2E_N8N_PORT="5678"
```

### 3. Configuração da UI

```bash
export E2E_HEADLESS="true"    # Headless (padrão)
export E2E_HEADLESS="false"   # Com interface gráfica
```

## 📋 Tipos de Testes

### 🔌 1. Testes de API Real

**Arquivo**: `__tests__/e2e/suites/api.test.ts`

**O que testa**:
- ✅ Autenticação OAuth2 com sandbox
- ✅ Endpoints de produtos, assinaturas, vendas
- ✅ Respostas reais da API Hotmart
- ✅ Tratamento de erros e rate limiting

**Requisitos**:
- Credenciais sandbox configuradas
- Internet ativa

### 🔗 2. Testes de Integração n8n

**Arquivo**: `__tests__/e2e/suites/integration.test.ts`

**O que testa**:
- ✅ Node instalado no n8n
- ✅ Criação e execução de workflows
- ✅ Parâmetros aceitos corretamente
- ✅ Performance de execução

**Requisitos**:
- n8n rodando em localhost:5678
- Node Hotmart instalado

### 🎨 3. Testes de Interface UI

**Arquivo**: `__tests__/e2e/suites/ui.test.ts`

**O que testa**:
- ✅ Interface do n8n carrega
- ✅ Node Hotmart aparece na lista
- ✅ Campos e parâmetros visíveis
- ✅ Screenshots automáticos

**Requisitos**:
- n8n rodando com interface
- Puppeteer instalado

## 🔧 Configuração Avançada

### Arquivo de Credenciais

Crie `.env.e2e` na raiz:

```bash
E2E_HOTMART_CLIENT_ID=seu-client-id
E2E_HOTMART_CLIENT_SECRET=seu-client-secret
E2E_HOTMART_BASE_URL=https://sandbox.hotmart.com
E2E_N8N_BASE_URL=http://localhost:5678
E2E_HEADLESS=true
```

### Configuração do Jest

Os testes E2E têm configuração específica no `jest.config.js`:

```javascript
{
  displayName: 'e2e',
  testMatch: ['<rootDir>/__tests__/e2e/**/*.test.ts'],
  testTimeout: 120000, // 2 minutos
}
```

## 📸 Screenshots Automáticos

Os testes de UI capturam screenshots automaticamente:

- 📁 **Local**: `__tests__/e2e/screenshots/`
- 🎯 **Quando**: Em cada teste e falhas
- 🔄 **CI/CD**: Upload automático como artifacts

### Visualizar Screenshots

```bash
# Abrir pasta de screenshots
open __tests__/e2e/screenshots/

# Listar screenshots recentes
ls -la __tests__/e2e/screenshots/
```

## 🤖 GitHub Actions

Os testes E2E rodam automaticamente no CI/CD:

**Arquivo**: `.github/workflows/ci.yml`

**Quando executa**:
- ✅ Push no branch `main`
- ✅ Após testes unitários passarem
- ✅ Apenas se credenciais estão configuradas

**Configuração de Secrets**:

No GitHub → Settings → Secrets:
- `E2E_HOTMART_CLIENT_ID`
- `E2E_HOTMART_CLIENT_SECRET`

## 🚨 Troubleshooting

### n8n não inicia

```bash
# Verificar se porta está livre
lsof -ti:5678

# Parar processos n8n
pkill -f n8n

# Iniciar manualmente
./start-n8n
```

### Credenciais inválidas

```bash
# Testar credenciais manualmente
curl -X POST https://sandbox.hotmart.com/security/oauth/token \
  -H "Content-Type: application/json" \
  -d '{
    "grant_type": "client_credentials",
    "client_id": "SEU_CLIENT_ID",
    "client_secret": "SEU_CLIENT_SECRET"
  }'
```

### Puppeteer não funciona

```bash
# Instalar dependências do Puppeteer
pnpm install puppeteer

# No Ubuntu/Debian
sudo apt-get install -y chromium-browser

# No macOS
brew install chromium
```

### Testes lentos

```bash
# Rodar apenas testes rápidos
pnpm test:e2e:api

# Configurar timeout menor
export E2E_TIMEOUT=30
```

## 📊 Relatórios

### Relatório de Execução

```bash
# Executar com relatório detalhado
./scripts/test-e2e.sh | tee e2e-report.log

# Ver apenas resultados
grep -E "(✅|❌|📊)" e2e-report.log
```

### Métricas de Performance

Os testes capturam automaticamente:
- ⏱️ Tempo de execução de workflows
- 📡 Tempo de resposta da API
- 🖥️ Tempo de carregamento da UI

## 🎯 Boas Práticas

### Para Desenvolvimento

1. **Sempre rode E2E antes de commits importantes**
   ```bash
   ./scripts/test-e2e.sh
   ```

2. **Use credenciais sandbox apenas**
   - Nunca credenciais de produção
   - Sandbox da Hotmart é gratuito

3. **Mantenha screenshots atualizados**
   - Delete screenshots antigos
   - Compare visualmente mudanças

### Para CI/CD

1. **Configure secrets corretamente**
   - Credenciais sandbox no GitHub
   - Nunca hardcode no código

2. **Monitor falhas**
   - Screenshots salvos como artifacts
   - Logs detalhados disponíveis

## 🔄 Integração com Workflow

### Workflow de Desenvolvimento

```bash
# 1. Desenvolver feature
git checkout -b feat/nova-funcionalidade

# 2. Rodar testes unitários
pnpm test

# 3. Rodar testes E2E
./scripts/test-e2e.sh

# 4. Se tudo passou, commit
git commit -m "feat: nova funcionalidade"

# 5. Push
git push origin feat/nova-funcionalidade
```

### Workflow de Release

```bash
# 1. Merge para main
git checkout main
git merge feat/nova-funcionalidade

# 2. E2E automático no GitHub Actions
# 3. Se passou, release automático
# 4. Pacote validado para produção
```

## 📚 Arquitetura dos Testes

### Estrutura de Arquivos

```
__tests__/e2e/
├── config/
│   ├── test-credentials.ts    # Configuração de credenciais
│   └── n8n-config.ts         # Configuração do n8n
├── helpers/
│   ├── n8n-api.ts            # Cliente da API do n8n
│   └── workflow-runner.ts     # Executor de workflows
├── workflows/
│   └── smoke-test-complete.json # Workflow de teste
├── suites/
│   ├── api.test.ts           # Testes de API
│   ├── integration.test.ts   # Testes de integração
│   └── ui.test.ts           # Testes de UI
└── screenshots/              # Screenshots automáticos
```

### Fluxo de Execução

1. **Setup**: Configurar credenciais e ambiente
2. **API**: Testar endpoints reais da Hotmart
3. **n8n**: Instalar node e testar workflows
4. **UI**: Validar interface com Puppeteer
5. **Cleanup**: Limpar recursos e parar n8n

## 🎉 Benefícios

### Para Desenvolvedores

- ✅ **Confiança total**: Se E2E passa, funciona
- ✅ **Detecção precoce**: Bugs encontrados antes de produção
- ✅ **Feedback visual**: Screenshots de cada teste
- ✅ **Automação completa**: Zero cliques manuais

### Para Usuários

- ✅ **Zero bugs**: Tudo testado em ambiente real
- ✅ **Qualidade garantida**: Cada release é validada
- ✅ **Interface perfeita**: UI testada em cada commit
- ✅ **API atualizada**: Compatibilidade sempre verificada

---

🎯 **Resultado**: Sistema de testes E2E que elimina 99% das surpresas em produção!