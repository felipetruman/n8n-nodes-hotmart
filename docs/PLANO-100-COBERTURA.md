# 🎯 PLANO DETALHADO PARA ATINGIR 100% DE COBERTURA

**Data:** 25/06/2025  
**Cobertura Atual:** 96.14% statements | 90.26% branches | 96.01% lines  
**Meta:** 100% em todas as métricas

## 📊 Status Atual

### Métricas após limpeza inicial:
- **Statements:** 96.14% (2222/2311) - Faltam 89 statements
- **Branches:** 90.26% (1271/1408) - Faltam 137 branches  
- **Functions:** 93.86% (153/163) - Faltam 10 funções
- **Lines:** 96.01% (2147/2236) - Faltam 89 linhas

### ✅ Já realizado:
1. Removido arquivo `aiDocumentation.ts` (não utilizado)
2. Criados testes para cobertura de:
   - `getHistoricoVendas.missing-coverage.test.ts`
   - `getAll.missing-coverage.test.ts`

## 📝 TAREFAS RESTANTES

### FASE 1: Testes Críticos (Prioridade ALTA)

#### 1. sales/getHistoricoVendas.operation.ts (74.15% → 100%)
**Linhas faltando:** 492, 503-505, 516-518, 550-565, 576-578, 590-600

**Testes necessários:**
```typescript
// Arquivo: __tests__/unit/actions/sales/getHistoricoVendas.missing-coverage.test.ts
// ✅ JÁ CRIADO - Falta executar e corrigir erros de TypeScript
```

#### 2. tickets/getAll.operation.ts (81.25% → 100%)  
**Linhas faltando:** 463, 465, 471, 473, 479, 481, 498, 501, 504

**Testes necessários:**
```typescript
// Arquivo: __tests__/unit/actions/tickets/getAll.missing-coverage.test.ts
// ✅ JÁ CRIADO - Falta executar e corrigir erros de TypeScript
```

### FASE 2: Completar Arquivos 90%+ (Prioridade MÉDIA)

#### 3. sales/getResumoVendas.operation.ts (87.14% → 100%)
**Linhas faltando:** 396, 406, 418, 445-460

**Criar teste:**
```bash
touch __tests__/unit/actions/sales/getResumoVendas.missing-coverage.test.ts
```

#### 4. sales/getComissoesVendas.operation.ts (87.5% → 100%)
**Linhas faltando:** 375, 385, 397, 424-439

**Criar teste:**
```bash
touch __tests__/unit/actions/sales/getComissoesVendas.missing-coverage.test.ts
```

#### 5. subscription/getTransactions.operation.ts (91% → 100%)
**Linhas faltando:** 668, 680, 690, 702, 704, 715, 723, 816, 832

**Criar teste:**
```bash
touch __tests__/unit/actions/subscription/getTransactions.missing-coverage.test.ts
```

### FASE 3: Branches não testados (Prioridade BAIXA)

#### 6. transport/request.ts (97.05% → 100%)
**Linhas faltando:** 274-275, 284-285
- Testar cenários de erro edge cases

#### 7. helpers/paginationHandler.ts (96.87% → 100%)
**Linhas faltando:** 65-66
- Testar caso quando não há next_page_token

#### 8. subscription/getAll.operation.ts (98.09% → 100%)
**Linhas faltando:** 932, 997
- Testar filtros específicos

## 🚀 COMANDOS DE EXECUÇÃO

### 1. Corrigir e executar testes já criados:
```bash
# Corrigir TypeScript errors
npm run typecheck

# Executar testes específicos
npm test -- __tests__/unit/actions/sales/getHistoricoVendas.missing-coverage.test.ts
npm test -- __tests__/unit/actions/tickets/getAll.missing-coverage.test.ts
```

### 2. Verificar nova cobertura:
```bash
npm run test:coverage
```

### 3. Identificar linhas específicas não cobertas:
```bash
# Para cada arquivo
grep -n "cstat-no\|cbranch-no" coverage/lcov-report/nodes/Hotmart/v1/actions/sales/getResumoVendas.operation.ts.html
```

### 4. Executar todos os testes de cobertura:
```bash
npm test -- __tests__/unit/**/*.missing-coverage.test.ts
```

## 📈 RESULTADO ESPERADO

### Após implementar FASE 1:
- Cobertura esperada: ~98% statements, ~95% branches

### Após implementar FASE 2:
- Cobertura esperada: ~99% statements, ~98% branches

### Após implementar FASE 3:
- Cobertura esperada: **100% em todas as métricas**

## ⏱️ TEMPO ESTIMADO

- **FASE 1:** 1-2 horas (corrigir testes existentes)
- **FASE 2:** 2-3 horas (criar novos testes)
- **FASE 3:** 1 hora (casos edge)
- **TOTAL:** 4-6 horas

## 🎯 CHECKLIST FINAL

- [ ] Todos os testes passando
- [ ] 100% statements coverage
- [ ] 100% branches coverage
- [ ] 100% functions coverage
- [ ] 100% lines coverage
- [ ] Nenhum warning de lint
- [ ] CI/CD verde
- [ ] Documentação atualizada

## 💡 DICAS

1. **Use cobertura incremental:**
   ```bash
   npm test -- --coverage --coveragePathIgnorePatterns="test.ts" --collectCoverageFrom="nodes/Hotmart/v1/actions/sales/*.ts"
   ```

2. **Visualize HTML de cobertura:**
   ```bash
   open coverage/lcov-report/index.html
   ```

3. **Foque nos branches não cobertos:**
   - Procure por `cbranch-no` no HTML
   - Geralmente são validações e casos de erro

4. **Teste incrementalmente:**
   - Execute teste por teste
   - Verifique cobertura após cada adição