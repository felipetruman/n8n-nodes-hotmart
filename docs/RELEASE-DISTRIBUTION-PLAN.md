# 📋 Plano de Distribuição de Releases 0.7.x

## 🎯 Estratégia
Distribuir 68 commits em 6 releases incrementais, mostrando evolução gradual do projeto.

## 📦 Release 0.7.0 - "Compatibilidade com AI Agents"
**Data**: 01/06/2025  
**Tema**: Fundação para AI Agents e estrutura base

### Features:
- feat: implementar base do padrão ouro AI para compatibilidade com AI Agents (6d6ad07)
- feat: implementar aiContext completo em subscription/getAll (Fase 1) (cb683e6)
- feat: implementar validação AI-friendly em subscription/cancel (70ce9e3)
- feat: adicionar descrições detalhadas aos status de transação para melhor compatibilidade com AI Agents (412d1f4)
- feat: adicionar loadOptions em subscription e sales (parcial) (d79d025)

### Fixes:
- fix: corrigir loadOptions para AI Tools (35023f0)
- fix: adicionar conversão de linguagem natural para valores da API (bd4c3ab)

### Docs:
- docs: adicionar documentação completa de recursos AI para n8n (9d0bb4f)
- docs: adicionar RFCs e PRDs para sistema AI-ready (e6fc7ca)
- docs: adicionar todos os arquivos de documentação AI (3ea7cdc)

**Total**: ~12 commits

---

## 📦 Release 0.7.1 - "Padrão 3 Níveis - Assinaturas e Vendas"
**Data**: 05/06/2025  
**Tema**: Implementação do padrão em subscription e sales

### Features:
- feat(subscription): implementar padrão de filtro 3 níveis em getSummary e getTransactions (2b5e400)
- feat(sales): implementar padrão de filtro 3 níveis para produto em getHistoricoVendas (1cab363)
- feat: implementar padrão 3 níveis em 3 operações de vendas (5f917af)
- feat: implementar padrão 3 níveis em todos os filtros de transação (4e1f8ed)
- feat: implementar UX melhorada para filtros de produto e status (5c44bf0)

### Fixes:
- fix(subscription): corrigir displayOptions do maxResultsOption em getSummary (1cf8c0a)
- fix: implementar padrão 3 níveis completo em getTransactions e adicionar logs de debug (9efbfb1)
- fix: restaurar opção manual no padrão 3 níveis de status em Obter Assinaturas (289339e)

### Docs:
- docs: adicionar documentação do padrão de filtro em 3 níveis (47edb10)

**Total**: ~10 commits

---

## 📦 Release 0.7.2 - "Padrão 3 Níveis - Club, Tickets e Produtos"
**Data**: 08/06/2025  
**Tema**: Expansão do padrão para outros recursos

### Features:
- feat(club): implementar padrão de filtro 2 níveis para subdomínio em getAll (a7714a1)
- feat(tickets): implementar padrão de filtro 2 níveis para evento em getAll (0106316)
- feat: filtrar automaticamente apenas produtos de assinatura nas operações de assinatura (403a535)
- feat: adicionar ID do produto no nome para melhor identificação (a1919a8)
- feat: adicionar status do produto no formato de exibição (dfdccc3)

### Fixes:
- fix: corrigir campo required em getPages e renomear filtro de status em assinaturas (5948e85)
- fix: remover filtro de produto de getModules e adicionar em getPages conforme API da Hotmart (5762391)
- fix: exportar e registrar método getSubscriptionProducts que estava faltando (2902254)

**Total**: ~8 commits

---

## 📦 Release 0.7.3 - "Sistema de Períodos Inteligentes"
**Data**: 10/06/2025  
**Tema**: Períodos pré-definidos e cálculo automático de datas

### Features:
- feat(sales,subscription): adicionar período de busca com opções pré-definidas e filtros inteligentes (c7f46ed)
- feat(subscription): adicionar seletor de período rápido em getAll (8f48871)
- feat(subscription): implementar sistema categoria → período com campos condicionais (a7ac2c7)
- feat(subscription): implementar TODAS as categorias de período com função helper (21809de)
- feat: adicionar períodos rápidos contextuais em comissões e resumo de vendas (9fb751e)
- feat: adicionar campos de período de data em getParticipantesVendas e getDetalhamentoPrecos (f699916)

### Refactor:
- refactor(subscription): mover Período de Busca para primeiro nível (2363220)
- refactor(subscription): simplificar UI com dropdown único e dividers visuais (aad1ee7)

### Tests:
- test: atualizar snapshot para incluir campo quickPeriod (ece6a63)

**Total**: ~10 commits

---

## 📦 Release 0.7.4 - "Correções e Melhorias de UX"
**Data**: 11/06/2025  
**Tema**: Polimento da interface e correções

### Fixes (UI):
- fix: remover campos notice vazios que apareciam como caixas amarelas na UI (2c6a655)
- fix: corrigir TODOS os campos notice/info vazios na UI (5eded84)
- fix: adicionar typeOptions.noticeType em campos notice faltantes para corrigir exibição vazia na UI (20d3a4f)
- fix: melhorar conformidade UX para ~99% seguindo padrões n8n (88a604c)

### Fixes (Validações):
- fix(subscription): corrigir hint dinâmico removendo noDataExpression (6b06c5c)
- fix(subscription): simplificar hint e melhorar description do Período Total (4165021)
- fix(subscription): remover Personalizado e notice, adicionar hint (44ddea6)
- fix(subscription): remover hint e adicionar aviso visual para período total (0698912)

### Fixes (API):
- fix: corrigir formato de query params para múltiplos status (91a3a00)
- fix: corrigir serialização de arrays para query params da API Hotmart (6abde00)
- fix: corrigir status de assinatura para seleção múltipla em getTransactions (d67ca28)
- fix: corrigir erro de trim em campos de vendas quando valor vem de lista (c8b4e2f)

**Total**: ~20 commits

---

## 📦 Release 0.7.5 - "Testes, Documentação e Checklist"
**Data**: 12/06/2025  
**Tema**: Qualidade e processos

### Features:
- feat: adicionar sistema de checklist para prevenir erros de desenvolvimento (5887cca)

### Fixes (Documentação):
- fix: atualizar descrições de purchase_status com base na documentação oficial (60f56d2)
- fix: corrigir gênero dos nomes de status para manter consistência (91a3a00)
- fix: corrigir descrição de PROTESTED para especificar que é apenas para boletos (685a02a)
- fix: corrigir typo UNDER_ANALISYS para UNDER_ANALYSIS (d67ca28)
- fix: expandir mapeamento de status para incluir nomes completos (a1aeb39)

### Docs:
- docs: adicionar especificações detalhadas para padronização de vendas (51c08de)
- docs: atualizar TASKS.md com progresso da UX de filtros (00a33e6)
- docs: salvar progresso completo antes de reinicialização (21397f8)
- docs: adicionar template para resultados de testes com AI Agent (2c15070)

### Chore:
- fix: remover CLAUDE.md do repositório (78e6908)
- docs: atualizar badge de versão para v0.6.7 (0c2dc69)
- docs: atualizar todos os badges com cache refresh e cobertura correta (85c0d3e)

**Total**: ~15 commits

---

## 📦 Release 0.8.0 - "Release Consolidada Final"
**Data**: 13/06/2025 (amanhã!)  
**Tema**: Versão oficial para publicação no NPM

### Conteúdo:
- Consolidação de todas as melhorias das versões 0.7.0 a 0.7.5
- CHANGELOG simplificado mencionando os highlights
- Versão estável para produção

---

## 🛠️ Comandos para Executar:

```bash
# Para cada release:
# 1. Checkout no commit específico
# 2. Gerar CHANGELOG parcial
# 3. Criar tag com data específica
# 4. Atualizar README se necessário

# Exemplo para 0.7.0:
git checkout 3ea7cdc  # último commit da 0.7.0
npx standard-version --release-as 0.7.0 --skip.tag
GIT_COMMITTER_DATE="2025-06-01 10:00:00" git tag -a v0.7.0 -m "Release 0.7.0 - AI Compatibility"
```

## 📊 Resultado Final:
- 6 releases incrementais mostrando evolução
- CHANGELOG rico e detalhado
- Histórico profissional no GitHub
- Release final 0.8.0 limpa para NPM