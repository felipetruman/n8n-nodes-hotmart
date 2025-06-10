# 🤖 GitHub Actions - Automação Completa

Este diretório contém workflows do GitHub Actions que automatizam **completamente** o processo de desenvolvimento, validação e release do projeto n8n-nodes-hotmart.

## 📋 Workflows Disponíveis

### 1. 🚀 CI - Validação Completa (`ci.yml`)

**Executa automaticamente** quando você faz push ou abre PR.

#### ✅ O que valida:
- **3 versões do Node.js** (18.x, 20.x, 22.x)
- **Lint** (0 erros obrigatório)
- **TypeScript** (0 erros obrigatório)
- **Build** (compilação limpa)
- **Testes unitários** (todos passando)
- **Testes de integração** (conectividade)
- **📋 Validação de pacote n8n** (27 requisitos)
- **Cobertura de testes** (upload para Codecov)
- **Estrutura do pacote** (.tgz válido)

#### 📊 Resultado:
```
✅ Todos os checks passaram - Pronto para merge!
❌ Falha detectada - Precisa corrigir antes do merge
```

### 2. 📦 Release Automático (`release.yml`)

**Cria releases automaticamente** quando necessário.

#### 🔄 Quando executa:
1. **Push no main** com mudanças em código
2. **Manualmente** via GitHub Actions tab

#### 🎯 O que faz:
- **Detecta** automaticamente se release é necessário
- **Determina tipo** de release (patch/minor/major)
- **Executa validação completa** (igual ao CI)
- **Cria tag** nova no Git
- **Gera CHANGELOG** automático
- **Cria GitHub Release** com arquivo .tgz
- **Valida pacote final** para comunidade n8n

#### 📋 Tipos de Release:
```bash
feat: nova funcionalidade    → minor (0.7.0 → 0.8.0)
fix: correção de bug        → patch (0.7.0 → 0.7.1)
BREAKING CHANGE: mudança    → major (0.7.0 → 1.0.0)
```

## 🎮 Como Usar

### ✅ Desenvolvimento Normal (Automático)

```bash
# 1. Trabalhar normalmente
git checkout -b feat/minha-feature
# ... fazer mudanças ...
git commit -m "feat: adicionar nova funcionalidade"

# 2. Abrir Pull Request
git push origin feat/minha-feature
# → GitHub automaticamente executa CI
# → Mostra status: ✅ ou ❌

# 3. Merge após aprovação
# → GitHub automaticamente cria release se necessário
```

### 🚀 Release Manual (Se Precisar)

1. **Ir para GitHub Actions**
2. **Escolher "📦 Release Automático"**
3. **Clicar "Run workflow"**
4. **Escolher tipo**: patch/minor/major
5. **Aguardar execução** (~5 minutos)

## 📊 Status em Tempo Real

### No Pull Request:
```
📊 Checks
✅ Testes (1058 passed)
✅ Build (successful) 
✅ Lint (0 errors)
✅ TypeScript (0 errors)
✅ Validação n8n (27/27 passed)  ← NOSSO TESTE ESPECIAL!
✅ All checks passed - Ready to merge!
```

### No Release:
```
🎉 Release v0.7.1 criado com sucesso!
📦 Pacote: n8n-nodes-hotmart-0.7.1.tgz
✅ Todos os 27 requisitos n8n atendidos
🚀 Disponível em GitHub Releases
```

## 🛡️ Proteções Automáticas

### ❌ O que IMPEDE merge:
- Testes falhando
- Erros de lint
- Erros de TypeScript
- Build quebrado
- **Pacote inválido para n8n**

### ✅ O que PERMITE merge:
- Todos os testes passando
- 0 erros de qualidade
- Build funcionando
- **Pacote 100% válido para comunidade n8n**

## 🎯 Benefícios para Você

### 🚫 Nunca mais se preocupar com:
- "Esqueci de rodar os testes"
- "Será que quebrei algo?"
- "O pacote está válido para n8n?"
- "Como criar um release?"

### ✅ Garantias automáticas:
- **Zero bugs** chegam ao main
- **Sempre funciona** no n8n
- **Releases perfeitos** automaticamente
- **Comunidade n8n** sempre compatível

## 📋 Logs e Debugging

### Ver execução em tempo real:
1. **GitHub → Actions tab**
2. **Escolher workflow executando**
3. **Ver logs detalhados** de cada step

### Exemplo de log:
```bash
🔍 Executando validação personalizada...
✅ deve ter nome começando com "n8n-nodes-"
✅ deve ter keyword "n8n-community-node-package"
✅ deve ter n8nNodesApiVersion = 1
...
✅ Pacote aprovado para comunidade n8n!
```

## 🚀 Próximos Passos (Futuro)

### 📦 Publicação npm (Desabilitado)
```yaml
# Quando configurar NPM_TOKEN
publish-npm:
  if: true  # Habilitar quando necessário
```

### 🤖 Notificações Slack/Discord
- Avisar time sobre releases
- Alertas de build quebrada

### 📊 Métricas Avançadas
- Performance dos testes
- Tempo de build
- Qualidade de código

---

## 🎉 Resultado Final

**Você só precisa:**
1. **Programar** normalmente
2. **Fazer commit** com padrão conventional
3. **Abrir PR** 

**GitHub faz o resto:**
- ✅ Valida tudo automaticamente
- ✅ Cria releases quando necessário  
- ✅ Garante compatibilidade n8n
- ✅ Mantém qualidade 100%

**Zero trabalho manual! 🤖✨**