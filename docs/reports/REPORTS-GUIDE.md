# 📊 Guia de Relatórios - n8n-nodes-hotmart

Esta pasta contém todos os relatórios gerados automaticamente pelos sistemas de teste e análise do projeto.

## 📁 **Estrutura de Relatórios**

### **🧪 Relatórios de Teste**

#### **`test-report-full.md`** - Relatório Principal de Testes
- **Gerado por:** `./test-full`
- **Conteúdo:** Análise completa de todos os testes (unitários + webhooks)
- **Formato:** Markdown detalhado com métricas e tabelas
- **Frequência:** A cada execução do test-full

**Exemplo de conteúdo:**
```markdown
# 📊 Relatório de Teste - n8n-nodes-hotmart
**Data**: 28/05/2025  
**Versão**: 0.6.7  
**Status**: ✅ TODOS OS TESTES PASSARAM

## 🎯 Resumo Executivo
- **Total de Testes**: 459 ✅ (411 unitários + 48 webhooks)
- **Taxa de Sucesso**: 100%
- **Tempo de Execução**: 15s
```

#### **`test-report-real-data.json`** - Dados Brutos dos Webhooks
- **Gerado por:** Scripts de teste de webhook
- **Conteúdo:** Resultados JSON de todos os testes de webhook
- **Uso:** Fonte de dados para relatórios formatados

### **🤖 Relatórios do CodeRabbit**

#### **`coderabbit-report-pr-{PR_NUMBER}.md`** - Análise de PRs
- **Gerado por:** `npm run coderabbit:pr {PR_NUMBER}`
- **Conteúdo:** Análise limpa das sugestões do CodeRabbit
- **Formato:** Markdown categorizado (Críticas/Sugestões/Estilo)

**Exemplo:**
```markdown
# 🤖 CodeRabbit - PR #14
**Autor:** @thaleslaray  
**Data Análise:** 28/05/2025 10:18

## 📊 Resumo
| Categoria | Quantidade |
|-----------|------------|
| 🚨 **Críticas** | 2 |
| 💡 **Sugestões** | 8 |
| 🎨 **Estilo** | 3 |
```

### **📋 Outros Relatórios**

#### **`created-workflows-optimal.json`** - Workflows de Teste
- **Gerado por:** Scripts de automação de teste
- **Conteúdo:** IDs e configurações dos workflows criados
- **Uso:** Limpeza automática após testes

## 🔄 **Como os Relatórios são Gerados**

### **Fluxo Automático de Testes**
```bash
./test-full
├── 🧪 Executa testes unitários
├── 🌐 Cria workflows de teste
├── 📡 Executa testes de webhook
├── 📊 Coleta métricas em tempo real
├── 💾 Salva test-report-real-data.json
├── 📝 Gera test-report-full.md
└── 🧹 Limpa workflows (opcional)
```

### **Fluxo do CodeRabbit**
```bash
npm run coderabbit:pr 14
├── 🔍 Busca comentários do PR
├── 🤖 Processa sugestões do CodeRabbit
├── 🏷️ Categoriza por prioridade
└── 📝 Gera coderabbit-report-pr-14.md
```

## 📖 **Como Usar os Relatórios**

### **Visualizar Relatório Principal**
```bash
# No terminal
cat docs/reports/test-report-full.md

# No VSCode (abre automaticamente após test-full)
code docs/reports/test-report-full.md

# Versão resumida
./test-full
# → Mostra resumo no terminal + pergunta se quer abrir completo
```

### **Analisar PRs com CodeRabbit**
```bash
# Listar PRs disponíveis
npm run coderabbit:list

# Analisar PR específico
npm run coderabbit:pr 14

# Interface interativa
npm run coderabbit
```

### **Verificar Dados de Webhook**
```bash
# Ver dados brutos JSON
jq '.' docs/reports/test-report-real-data.json

# Ver estatísticas rápidas
jq '.summary' docs/reports/test-report-real-data.json
```

## 🎯 **Localização e Persistência**

### **✅ Salvos no Git**
- `docs/reports/README.md` - Este guia
- Relatórios importantes são commitados quando relevantes

### **❌ Não Salvos no Git** (.gitignore)
- `docs/reports/test-report-full.md` - Regenerado a cada teste
- `docs/reports/test-report-real-data.json` - Dados dinâmicos
- `docs/reports/coderabbit-report-pr-*.md` - Relatórios temporários

### **🔄 Regeneração Automática**
- **Testes:** Sempre regenera a cada execução de `./test-full`
- **CodeRabbit:** Regenera por PR quando solicitado
- **Webhooks:** Dados atualizados a cada teste de webhook

## 🛠️ **Comandos Úteis**

### **Relatórios de Teste**
```bash
./test-full                          # Gerar relatório completo
cat docs/reports/test-report-full.md # Ver último relatório
```

### **Relatórios CodeRabbit**
```bash
npm run coderabbit                   # Interface interativa
npm run coderabbit:pr 14             # Análise específica
ls docs/reports/coderabbit-report-*  # Listar relatórios
```

### **Análise de Dados**
```bash
# Estatísticas de webhook
jq '.summary' docs/reports/test-report-real-data.json

# Ver workflows criados
jq '.workflows' docs/reports/created-workflows-optimal.json

# Histórico de relatórios
ls -la docs/reports/
```

## 📊 **Métricas Importantes**

### **Testes Unitários**
- **Total:** ~411 testes
- **Suites:** ~47 suites
- **Coverage:** 99%+ (target: 80%)
- **Tempo:** ~3-5s

### **Testes de Webhook**
- **Total:** 48 testes (15 standard + 15 smart + 18 super-smart)
- **Eventos:** 12 tipos diferentes
- **Performance:** ~20-30ms por webhook
- **Dados:** Fixtures reais anonimizados

### **CodeRabbit**
- **Categorias:** Críticas / Sugestões / Estilo
- **Priorização:** Automática por palavras-chave
- **Formatos:** Markdown limpo para Claude Code

---

**Última atualização:** 28/05/2025  
**Versão do guia:** 1.0