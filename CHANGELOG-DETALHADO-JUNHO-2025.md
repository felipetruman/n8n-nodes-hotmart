# 📋 CHANGELOG DETALHADO - Junho 2025

## [0.7.0] - 2025-06-12 (Em desenvolvimento)

### 🎯 Resumo

Versão focada em compatibilidade com AI Agents e correções críticas de filtros de data.

### ➕ Adicionado

- **AI Agent Support**:

  - Confirmado `usableAsTool: true` em todos os endpoints
  - Criados workflows de exemplo em `/examples/test-ai-agent-*.json`
  - Documentação completa de 100+ queries para testar via AI

- **Documentação**:

  - `/docs/AI-AGENT-COMPLETE-TEST-QUERIES.md` - Queries para todos endpoints
  - `/docs/ENDPOINT-TEST-RESULTS.md` - Comparação Sandbox vs Produção
  - `/docs/ENDPOINTS-PERIGOSOS-PRODUCAO.md` - Segurança em produção
  - `/docs/COMMUNITY-PACKAGE-CHECKLIST.md` - Checklist publicação
  - `/docs/N8N-COMMUNITY-PACKAGE-REQUIREMENTS.md` - Requisitos n8n

- **Scripts de Teste**:
  - `test-all-endpoints-sandbox.js` - Testa todos os 26 endpoints
  - `test-all-endpoints-fixed.js` - Versão com comparação
  - Múltiplos scripts para debug de loadOptions

### 🔧 Alterado

- **Filtros de Data "Últimos 30 dias"**:

  - TODOS os endpoints agora usam comportamento "fake"
  - Quando `quickPeriod === 'last30Days'`, NÃO envia parâmetros de data
  - API usa seu comportamento padrão (realmente últimos 30 dias)

- **LoadOptions Debug**:
  - Adicionado logging detalhado
  - Mensagens de erro mais informativas
  - Mostra status HTTP e mensagem específica

### ❌ Removido

- **Módulos AI Desnecessários** (não eram oficiais n8n):
  - `/nodes/Hotmart/v1/ai/` (diretório completo)
  - `aiErrorHandler.ts`
  - `aiValidation.ts`
  - `contextDetection.ts`
  - `mcpAdapter.ts`
  - Campo `_aiMetadata` das operações

### 🐛 Corrigido

- **LoadOptions não funcionava**: Era problema de credenciais (sandbox vs produção)
- **Filtro de datas incorreto**: Agora respeita comportamento da API
- **Imports quebrados**: Removidas referências aos módulos AI deletados

### 📊 Estatísticas

- **Testes**: 476 passando (89.47% cobertura)
- **Endpoints testados**: 26 total
  - Sandbox: 57.7% sucesso (15/26)
  - Produção: 84.6% sucesso (22/26)
- **Tamanho do build**: 1.6MB

## [0.6.4] - 2025-06-11

### 🔧 Alterado

- Adicionado status do produto no formato de exibição
- ID do produto agora aparece no nome para melhor identificação
- Removidos campos notice vazios que apareciam como caixas amarelas na UI

### 🐛 Corrigido

- Corrigido TODOS os campos notice/info vazios na UI
- Adicionado `typeOptions.noticeType` em campos notice faltantes

## Commits Importantes

### 12 de Junho

- `fix: remover imports de módulos AI deletados`
- `feat: adicionar debug detalhado em loadOptions`
- `docs: criar documentação completa para AI Agent`
- `test: criar scripts para testar todos endpoints`

### 11 de Junho

- `fix: corrigir filtro últimos 30 dias para usar comportamento padrão da API`
- `feat: adicionar compatibilidade com AI Agents`
- `fix: remover campos vazios da UI`

## 🔑 Mudanças Breaking

1. **Remoção de \_aiMetadata**: Se algum workflow usava este campo, precisa ser removido
2. **Comportamento de filtros de data**: "Últimos 30 dias" agora não envia datas (usa padrão API)

## 📦 Dependências

- Nenhuma mudança nas dependências
- Compatível com n8n 1.92.0+

## 🚀 Como Atualizar

```bash
# Fazer backup antes
./backup

# Compilar e instalar
npm run build
./install

# Reiniciar n8n
pkill -f n8n
./start-n8n
```

## ⚠️ Notas Importantes

1. **Credenciais**: Use PRODUÇÃO para funcionalidade completa
2. **Sandbox**: Muito limitado, apenas ~60% dos endpoints funcionam
3. **Endpoints perigosos**: NÃO teste reembolsos, cancelamentos em produção
4. **Club API**: Precisa de subdomínio real para funcionar

---

**Gerado em**: 12/06/2025  
**Por**: Sistema de documentação automática
