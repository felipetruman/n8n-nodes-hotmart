# 📋 Guia de Boas Práticas para Desenvolvimento AI-Ready

> **Baseado em lições aprendidas durante implementação do Padrão Ouro AI**  
> Data: 30/05/2025  
> Versão: 1.0

## 🎯 Princípios Fundamentais

### **Golden Rule: Simples que Funciona > Complexo que Não Funciona**

> *"8 campos com aiContext básico funcionando valem mais que 15 campos com features avançadas quebradas"*

---

## 🚫 **Anti-Patterns: O que NÃO fazer**

### **1. Over-Engineering Prematuro**
```typescript
// ❌ EVITE: Implementar features complexas sem validar necessidade
autoDescription: {
  template: 'Configurado para {action}...',
  examples: [...],
  contextualPhrases: {...}
}

// ✅ PREFIRA: Implementação mínima que funciona
aiContext: {
  naturalLanguageMap: { 'todas': true, 'limitado': false },
  examples: [{ input: 'todas as assinaturas', value: true }]
}
```

### **2. Assumir Comportamento sem Testar**
```bash
# ❌ ERRO COMUM:
"Vou implementar X porque acho que funciona assim"

# ✅ ABORDAGEM CORRETA:
1. Criar teste mínimo
2. Validar comportamento real
3. SÓ ENTÃO implementar feature completa
```

### **3. Implementação em Massa**
```typescript
// ❌ EVITE: Implementar tudo de uma vez
const fields = getAllFields();
fields.forEach(field => {
  field.aiContext = createComplexAIContext(field); // Perigoso!
});

// ✅ PREFIRA: Implementação incremental
const testField = getOneField();
testField.aiContext = createSimpleAIContext();
// Testar, validar, SÓ ENTÃO expandir
```

---

## ✅ **Boas Práticas: O que FAZER**

### **Regra 1: Teste Mínimo Viável (TMV)**

#### **Workflow Obrigatório:**
```bash
1. Implementar 1 campo/feature simples
2. Executar build (pnpm build)
3. Testar funcionamento básico
4. SE funcionar → expandir gradualmente
5. SE quebrar → reverter e ajustar
```

#### **Exemplo Prático:**
```typescript
// FASE 1: Implementar aiContext mínimo
aiContext: {
  naturalLanguageMap: { 'todas': true }
}

// TESTAR: Build + Funcionalidade

// FASE 2: Expandir se Fase 1 funcionar
aiContext: {
  naturalLanguageMap: { 'todas': true, 'limitado': false },
  examples: [...]
}
```

### **Regra 2: Validação de Suporte de Plataforma**

#### **Checklist Antes de Implementar:**
```bash
[ ] A plataforma (n8n) suporta esta feature?
[ ] TypeScript aceita esta estrutura?
[ ] Há documentação/exemplos existentes?
[ ] Já foi testado em ambiente isolado?
```

#### **Exemplo de Validação:**
```typescript
// ❌ ERRO: Usar aiContext em collections sem verificar suporte
options: [
  { aiContext: {...} } // TypeScript pode não suportar
]

// ✅ CORRETO: Verificar suporte primeiro
// 1. Testar em campo simples
// 2. Verificar se build passa
// 3. Confirmar funcionamento
// 4. SÓ ENTÃO usar em estruturas complexas
```

### **Regra 3: Build Frequente**

#### **Comando Obrigatório Após Cada Mudança:**
```bash
pnpm build

# Se quebrar:
git checkout -- .  # Reverter mudanças
# Ou ajustar código até build passar

# Se funcionar:
git add . && git commit -m "feat: adicionar X"
```

#### **Frequência Recomendada:**
- ✅ **Após cada campo implementado**
- ✅ **Antes de implementar próxima feature**
- ✅ **Antes de fazer commit**
- ✅ **Antes de testar com usuário**

### **Regra 4: Reversão Rápida**

#### **Sinais para Reverter Imediatamente:**
- ❌ Build quebrado
- ❌ Feature não funciona como esperado
- ❌ Complexidade aumentou sem benefício claro
- ❌ Usuário reporta que "era melhor antes"

#### **Como Reverter Eficientemente:**
```bash
# Reverter último commit
git reset --hard HEAD~1

# Reverter arquivo específico
git checkout HEAD~1 -- arquivo.ts

# Reverter para tag estável
git checkout v1.0.0-stable
```

### **Regra 5: Testes Incrementais**

#### **Estratégia de Teste:**
```bash
# NÍVEL 1: Teste Técnico
1. Build passa?
2. TypeScript sem erros?
3. Lint limpo?

# NÍVEL 2: Teste Funcional
1. Interface aparece corretamente?
2. Valores são aceitos?
3. Comportamento básico funciona?

# NÍVEL 3: Teste de Integração
1. AI Agent reconhece?
2. MCP funciona?
3. API retorna dados corretos?

# NÍVEL 4: Teste de Usuário
1. UX é intuitiva?
2. Performance é aceitável?
3. Usuário consegue usar sem dificuldade?
```

---

## 🛠️ **Workflows Específicos**

### **Implementando Nova Feature AI:**

#### **Fase 1: Validação (1-2 horas)**
```bash
1. Pesquisar se n8n suporta
2. Criar exemplo mínimo
3. Testar build
4. Validar funcionamento básico
```

#### **Fase 2: Implementação (2-4 horas)**
```bash
1. Implementar em 1 campo simples
2. Testar completamente
3. Documentar comportamento
4. Expandir para 2-3 campos similares
```

#### **Fase 3: Expansão (1-3 horas)**
```bash
1. Aplicar a campos restantes
2. Testar cenários complexos
3. Validar com usuário final
4. Documentar e fazer commit
```

### **Debugando Problemas:**

#### **Checklist de Debug:**
```bash
[ ] Build está passando?
[ ] Logs mostram erros específicos?
[ ] Problema é de TypeScript ou runtime?
[ ] Feature funcionava antes? O que mudou?
[ ] Há exemplos similares funcionando?
```

#### **Estratégia de Isolamento:**
```bash
1. Reverter para último estado funcionando
2. Aplicar mudança mínima
3. Testar imediatamente
4. Se quebrar → reverter e tentar abordagem diferente
5. Se funcionar → aplicar próxima mudança mínima
```

---

## 📊 **Métricas de Qualidade**

### **Green Flags (Continue assim):**
- ✅ Build sempre passa
- ✅ Features implementadas funcionam
- ✅ Usuário consegue usar sem dificuldade
- ✅ Código é simples e legível
- ✅ Testes passam consistentemente

### **Yellow Flags (Atenção):**
- ⚠️ Build demora para passar
- ⚠️ Features parcialmente funcionando
- ⚠️ Usuário precisa de ajuda frequente
- ⚠️ Código ficando complexo
- ⚠️ Alguns testes falhando

### **Red Flags (Parar e Revisar):**
- 🚨 Build quebrado por >30 minutos
- 🚨 Features não funcionam conforme esperado
- 🚨 Usuário não consegue usar
- 🚨 Código incompreensível
- 🚨 Maioria dos testes falhando

---

## 🎯 **Casos de Uso Específicos**

### **Implementando aiContext:**

#### **Estrutura Mínima:**
```typescript
aiContext: {
  naturalLanguageMap: {
    'termo_simples': valor_correspondente
  },
  examples: [
    { input: 'exemplo claro', value: valor_esperado }
  ]
}
```

#### **Expansão Gradual:**
```typescript
// Após validar estrutura mínima:
aiContext: {
  naturalLanguageMap: { /* mais mapeamentos */ },
  examples: [ /* mais exemplos */ ],
  recommendation: 'Guia para usuário',
  decisionHint: 'Como AI deve decidir'
}
```

### **Adicionando LoadOptions:**

#### **Implementação Segura:**
```typescript
// 1. Teste função isoladamente
async function getSimpleOptions() {
  return [{ name: 'Teste', value: 'test' }];
}

// 2. Adicione ao campo
typeOptions: {
  loadOptionsMethod: 'getSimpleOptions'
}

// 3. Teste no n8n
// 4. Expanda se funcionar
```

---

## 🚀 **Templates Prontos**

### **Template: Nova Feature AI**
```typescript
// 1. Estrutura mínima
const newFeature = {
  aiContext: {
    naturalLanguageMap: {
      'termo_basico': 'valor_basico'
    },
    examples: [
      { input: 'exemplo_simples', value: 'valor_simples' }
    ]
  }
};

// 2. Validação
describe('Nova Feature', () => {
  test('mapeia termo básico corretamente', () => {
    expect(mapNaturalLanguage('termo_basico')).toBe('valor_basico');
  });
});

// 3. Build test
// pnpm build

// 4. Funcional test
// Testar no n8n

// 5. Expansão (se tudo funcionou)
```

### **Template: Debug Session**
```bash
# 1. Identificar problema
git status
git log --oneline -10

# 2. Isolar mudanças
git stash
pnpm build  # Funciona?

# 3. Aplicar mudanças incrementalmente
git stash pop
# Testar cada arquivo modificado

# 4. Fix ou revert
git checkout -- problema.ts  # Se não conseguir corrigir
```

---

## 📚 **Recursos de Emergência**

### **Comandos de Recuperação:**
```bash
# Build quebrado
pnpm clean && pnpm install && pnpm build

# Reverter arquivo específico
git checkout HEAD~1 -- nodes/problema.ts

# Voltar para tag estável
git tag --list | grep stable
git checkout v1.0.0-stable

# Backup de emergência
cp -r nodes/ backup-nodes-$(date +%Y%m%d_%H%M%S)/
```

### **Contatos/Recursos:**
- 📖 **Documentação n8n**: https://docs.n8n.io/
- 🤖 **AI Context Examples**: Ver `examples/` no projeto
- 🧪 **Testes**: `__tests__/` para referência
- 📋 **Issues**: Documentar problemas em `TASKS.md`

---

## 🎉 **Conclusão**

### **Lembre-se:**
1. **Simples primeiro**, complexo depois
2. **Teste cedo**, teste sempre
3. **Reverta rápido** se não funcionar
4. **Usuário em primeiro lugar**
5. **Documentar aprendizados**

### **Mantra do Desenvolvedor:**
> *"Se está funcionando e o usuário está feliz, está bom.  
> Se não está funcionando, simplifique até funcionar.  
> Se está muito complexo, provavelmente está errado."*

---

**Última atualização**: 30/05/2025  
**Próxima revisão**: Após implementação Fase 2  
**Mantenedor**: @thaleslaray