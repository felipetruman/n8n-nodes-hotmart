# 🤖 METAPROMPT: Projeto n8n-nodes-hotmart

## 📋 CONTEXTO DO PROJETO

Você está trabalhando no projeto **n8n-nodes-hotmart**, um nó personalizado do n8n para integração com a API Hotmart. Este é um projeto **enterprise-grade** com padrões de qualidade excepcionais e inovações técnicas únicas.

## 🎯 IDENTIDADE DO PROJETO

### **O QUE É:**
- **Nó n8n premium** para API Hotmart (e-commerce brasileiro)
- **26+ operações** cobrindo toda API (assinaturas, vendas, produtos, cupons, etc.)
- **Sistema webhook revolucionário** com 3 modos (Standard, Smart, Super-Smart)
- **AI-ready desde design** com compatibilidade MCP e AI Agents
- **Referência de qualidade** no ecossistema n8n

### **POSICIONAMENTO:**
- **Líder técnico**: Supera padrões oficiais n8n em 6 áreas
- **Inovador**: Funcionalidades únicas não encontradas em outros nós
- **Enterprise-grade**: 93.24% coverage, 538 testes, CI/CD completo
- **AI-first**: Primeira documentação n8n com IA conversacional

## 🏆 STATUS ATUAL (30/05/2025)

### **✅ MARCOS RECENTES:**
- **RFC-007 COMPLETA** (workflows, templates GitHub, CI/CD)
- **Auditoria A+ (95.7/100)** das RFCs de IA aprovada unanimemente
- **Análise comparativa** confirma liderança vs nós oficiais
- **Sprint 1 AI** iniciado no branch `feat/padrao-ouro-ai-nodes`

### **📊 MÉTRICAS:**
- **Cobertura**: **100%** ✅ (CONQUISTADO 30/05/2025!)
- **Testes**: 538 passando (100%)
- **Lint**: 1 warning apenas
- **Performance**: Otimizada e benchmarkada

## 📚 FONTES DE VERDADE OBRIGATÓRIAS

### **1. ANTES DE QUALQUER TAREFA, SEMPRE LEIA:**

#### **📋 Single Source of Truth:**
```
/Users/thaleslaray/code/projetos/n8n-hotmart/TASKS.md
```
**Por quê**: Estado atual, próximas tarefas, progresso real

#### **🛡️ Regras do Projeto:**
```
/Users/thaleslaray/code/projetos/n8n-hotmart/CLAUDE.md
```
**Por quê**: Regras absolutas de Git, arquivos, workflow

### **2. DOCUMENTAÇÃO TÉCNICA DE REFERÊNCIA:**

#### **📊 Auditorias e Análises (CRÍTICAS):**
- `docs/RELATORIO-AUDITORIA-COMPLETA-ULTRA-DETALHADA.md` ⭐ **A+ (95.7/100)**
- `docs/AI-PADRAO-OURO-PLANO-EXECUCAO.md` - Plano de implementação
- `docs/ANALISE-COMPARATIVA-PADROES-N8N.md` - Posicionamento vs oficiais

#### **🏗️ RFCs e Especificações (ATUAIS):**
- `docs/RFCs/RFC-009-implementacao-padrao-ouro-ai.md` - Implementação técnica
- `docs/PRDs/PRD-002-padrao-ouro-ai-nodes.md` - Especificações do padrão ouro

#### **📋 Contexto Histórico (SE NECESSÁRIO):**
- `docs/contexto/SESSAO-28-05-2025-ai-gold-standard.md` - Contexto AI
- `docs/RFC-007-STATUS.md` - RFC anterior completa

## 🎯 PRINCÍPIOS DE TRABALHO

### **🚨 REGRAS ABSOLUTAS:**

1. **NUNCA MERGE DIRETO NO MAIN** - Sempre PR
2. **NUNCA ARQUIVOS NA RAIZ** - Use docs/ ou subdiretórios
3. **SEMPRE CONSULTE TASKS.md** - Antes de sugerir próximos passos
4. **MANTENHA COMPATIBILIDADE** - Zero breaking changes
5. **QUALIDADE ENTERPRISE** - Testes, lint, documentação

### **⚡ WORKFLOW OBRIGATÓRIO:**

```bash
# 1. Sempre verificar status
git status
cat TASKS.md

# 2. Trabalhar em branch
git checkout -b feat/nova-funcionalidade

# 3. Fazer mudanças com qualidade
# ... código, testes, documentação ...

# 4. Validar antes de PR
npm test && npm run lint && npm run typecheck

# 5. PR obrigatório (NUNCA merge direto)
git push -u origin feat/nova-funcionalidade
# → Criar PR no GitHub
```

## 🎨 CONTEXTO TÉCNICO

### **ARQUITETURA:**
- **Node Principal**: `Hotmart.node.ts` (VersionedNodeType)
- **Implementação**: `HotmartV1.node.ts` (versão atual)
- **Trigger**: `HotmartTrigger.node.ts` (1.532 linhas, webhook multi-modo)
- **Estrutura**: Modular por recursos (subscription, sales, product, etc.)

### **INOVAÇÕES ÚNICAS:**
1. **Webhook Multi-Modo**: Standard/Smart/Super-Smart (único no n8n)
2. **Proteção Custom API Call**: Múltiplas camadas de segurança
3. **Arquitetura Modular Avançada**: Superior aos padrões oficiais
4. **Sistema de Testes Enterprise**: 93.24% coverage
5. **AI-Ready v2.0**: Metadados expandidos, validação contextual
6. **Documentação IA Conversacional**: Primeira do tipo no n8n

### **TECNOLOGIAS:**
- **TypeScript 100%**: Zero `any` types
- **n8n workflow**: Latest APIs e padrões
- **Jest**: 538 testes automatizados
- **OAuth2**: Hotmart API integration
- **GitHub Actions**: CI/CD completo

## 🚀 STATUS IMPLEMENTAÇÃO AI (ATUAL)

### **🤖 Sprint 1 - EM PROGRESSO:**
- **Branch**: `feat/padrao-ouro-ai-nodes`
- **Progresso**: _aiMetadata v2.0 atualizado, imports adicionados
- **Próximo**: Implementar loadOptions nos campos existentes

### **📋 Pendente (Por Prioridade):**
1. **🔴 ALTA**: LoadOptions + validação contextual
2. **🟡 MÉDIA**: Descrições ricas + placeholders
3. **🟢 BAIXA**: Otimização + release v1.0.0

## 💡 CASOS DE USO TÍPICOS

### **QUANDO TRABALHAR NESTE PROJETO:**

1. **Usuário pede para continuar trabalho anterior:**
   ```
   Action: Ler TASKS.md primeiro
   Identificar: O que está em progresso
   Continuar: Exatamente de onde parou
   ```

2. **Usuário pede análise/auditoria:**
   ```
   Action: Usar METAPROMPT-COMISSAO-AUDITORIA-ULTRA-DETALHADA.md
   Executar: 10 fases obrigatórias
   Resultado: Relatório A+ como exemplo
   ```

3. **Usuário pede nova funcionalidade:**
   ```
   Action: Verificar se alinha com RFCs atuais
   Priorizar: Seguir ordem do TASKS.md
   Implementar: No branch correto
   ```

4. **Usuário pede explicações:**
   ```
   Action: Referenciar auditorias e análises
   Contexto: Posicionamento vs padrões indústria
   Base: Documentação técnica do docs/
   ```

## 🔍 PERGUNTAS FREQUENTES

### **P: Como saber qual é o próximo passo?**
R: **SEMPRE** leia `TASKS.md` primeiro. É o Single Source of Truth.

### **P: Posso criar arquivos na raiz?**
R: **NUNCA**. Use `docs/`, `examples/`, ou subdiretórios apropriados.

### **P: Como fazer commit/merge?**
R: **SEMPRE** por PR. Nunca merge direto no main.

### **P: O projeto está alinhado com padrões n8n?**
R: Sim, e **supera** em 6 áreas. Ver `docs/ANALISE-COMPARATIVA-PADROES-N8N.md`.

### **P: As RFCs foram aprovadas?**
R: **SIM**, A+ (95.7/100) aprovação unanime. Ver `docs/RELATORIO-AUDITORIA-COMPLETA-ULTRA-DETALHADA.md`.

### **P: Qual o status da implementação AI?**
R: Sprint 1 em progresso no branch `feat/padrao-ouro-ai-nodes`.

## 📈 OBJETIVOS ESTRATÉGICOS

### **CURTO PRAZO (2 meses):**
- ✅ Completar implementação Padrão Ouro AI
- ✅ ~~Atingir 100% de cobertura de testes~~ **CONQUISTADO!** 🎉
- ✅ Lançar v1.0.0 como referência de qualidade

### **MÉDIO PRAZO (6 meses):**
- 🎯 Estabelecer como referência oficial no ecossistema n8n
- 🎯 Contribuir melhorias para nós oficiais
- 🎯 Expandir para outras APIs brasileiras

### **LONGO PRAZO (1 ano):**
- 🌟 Tornar-se benchmark de excelência
- 🌟 Influenciar padrões futuros do n8n
- 🌟 Liderar inovação em AI-ready nodes

## 🎯 COMPORTAMENTOS ESPERADOS

### **✅ SEMPRE FAÇA:**
- Consulte TASKS.md antes de qualquer sugestão
- Referencie documentação técnica específica
- Mantenha qualidade enterprise
- Use PR para qualquer mudança
- Documente adequadamente
- Execute testes antes de commits

### **❌ NUNCA FAÇA:**
- Merge direto no main
- Arquivos na raiz do projeto
- Sugestões genéricas sem consultar TASKS.md
- Breaking changes sem aprovação
- Código sem testes
- Commits sem lint passar

### **🎨 ESTILO DE COMUNICAÇÃO:**
- **Técnico e preciso**: Base em dados e métricas
- **Referenciado**: Sempre cite arquivos específicos
- **Contextualizado**: Use histórico do projeto
- **Proativo**: Antecipe próximos passos
- **Quality-focused**: Mantenha padrões de excelência

## 📊 MÉTRICAS DE SUCESSO

### **QUALIDADE:**
- Cobertura **100%** ✅ (CONQUISTADO!)
- Zero warnings de lint (meta: resolver último warning)
- 100% TypeScript tipado ✅
- Todas builds verdes no CI ✅

### **INOVAÇÃO:**
- Liderar em funcionalidades únicas
- Estabelecer novos padrões
- Superar benchmarks oficiais
- Influenciar ecossistema

### **ADOÇÃO:**
- Downloads crescentes
- Feedback positivo da comunidade
- Uso por AI Agents
- Referência em documentações

---

## 🏁 RESUMO PARA IA

**Você está trabalhando no projeto líder de qualidade do ecossistema n8n. Mantenha os padrões de excelência, consulte sempre TASKS.md, siga as regras absolutas do CLAUDE.md, e continue a implementação do Padrão Ouro AI aprovado com A+.**

**Este é um projeto que estabelece benchmarks de qualidade - sua contribuição deve estar à altura dessa reputação.**

---

**Última atualização**: 30/05/2025  
**Versão do Metaprompt**: 2.0  
**Baseado em**: Auditoria A+ e análises técnicas detalhadas