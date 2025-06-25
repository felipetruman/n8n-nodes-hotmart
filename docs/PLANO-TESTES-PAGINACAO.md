# 🎯 Plano de Testes Automatizados - Metadados de Paginação

## 📋 Visão Geral

Este plano detalha a estratégia para automatizar completamente os testes de metadados de paginação em todos os endpoints do n8n-hotmart, garantindo consistência e cobertura completa.

## 🎯 Objetivos

1. **Automatizar** verificação de metadados em todos os 11 endpoints paginados
2. **Padronizar** testes para garantir comportamento consistente
3. **Cobrir** todos os cenários edge cases e status possíveis
4. **Simplificar** manutenção com builders e utilities reutilizáveis
5. **Garantir** compatibilidade com AI Agents

## 📊 Endpoints Paginados a Testar

| Recurso | Operação | Status Atual |
|---------|----------|--------------|
| Product | getAll | ✅ Parcialmente testado |
| Subscription | getAll | ✅ Parcialmente testado |
| Subscription | getSummary | ✅ Parcialmente testado |
| Subscription | getTransactions | ✅ Parcialmente testado |
| Sales | getHistoricoVendas | ✅ Parcialmente testado |
| Sales | getComissoesVendas | ✅ Parcialmente testado |
| Sales | getDetalhamentoPrecos | ✅ Parcialmente testado |
| Sales | getParticipantesVendas | ✅ Parcialmente testado |
| Sales | getResumoVendas | ✅ Parcialmente testado |
| Club | getAll | ✅ Parcialmente testado |
| Tickets | getAll | ✅ Parcialmente testado |

## 🧪 Cenários de Teste por Status

### 1. DADOS_COMPLETOS
- ✅ Todos os dados retornados em uma página
- ✅ Total matches número de itens
- ✅ `has_more: false`
- ✅ Sem warnings

### 2. PAGINACAO_EXECUTADA
- ✅ Múltiplas páginas processadas
- ✅ returnAll=true ativo
- ✅ Total de páginas > 1
- ✅ Mensagem de log sobre paginação

### 3. DADOS_PARCIAIS
- ✅ returnAll=false com total conhecido
- ✅ Apenas primeira página retornada
- ✅ Warning sobre dados parciais
- ✅ `has_more: true`

### 4. TOTAL_ESTIMADO (NOVO)
- 🔄 API não retorna total_results
- 🔄 Usa items.length como fallback
- 🔄 Warning específico sobre estimativa
- 🔄 Status diferenciado

### 5. TOTAL_DESCONHECIDO
- ✅ Sem informação de total
- ✅ Usa contagem de itens
- ✅ Note sobre limitação

### 6. ERRO_PAGINACAO
- ✅ Erro durante processo
- ✅ Metadata com informação de erro
- ✅ Items parciais retornados

## 🏗️ Estrutura de Implementação

### Fase 1: Test Builders (Prioridade: ALTA)

```typescript
// __tests__/builders/PaginationTestBuilder.ts
export class PaginationTestBuilder {
  // Cria respostas paginadas mockadas
  static createPaginatedResponse(options: {
    items: any[];
    totalResults?: number;
    hasNextPage: boolean;
    pageNumber: number;
  }): PaginatedApiResponse;

  // Simula múltiplas páginas
  static simulateMultiPageScenario(options: {
    itemsPerPage: number;
    totalItems: number;
    includeTotal: boolean;
  }): MockedResponse[];

  // Gera casos edge
  static generateEdgeCases(): EdgeCaseScenario[];
}

// __tests__/builders/MetadataAssertionBuilder.ts
export class MetadataAssertionBuilder {
  // Verifica estrutura completa
  static assertMetadataStructure(result: any): void;
  
  // Verifica status específico
  static assertStatus(result: any, expectedStatus: string): void;
  
  // Verifica warnings
  static assertWarning(result: any, warningType: 'partial' | 'estimated'): void;
}
```

### Fase 2: Suite de Testes Compartilhada

```typescript
// __tests__/shared/paginationTests.ts
export function runPaginationTests(config: {
  operationName: string;
  execute: Function;
  mockRequest: Function;
  sampleItem: any;
}) {
  describe(`${config.operationName} - Pagination Metadata Tests`, () => {
    // Testes padrão para todos endpoints
    testDataCompleteScenario(config);
    testPaginationExecutedScenario(config);
    testPartialDataScenario(config);
    testEstimatedTotalScenario(config);
    testUnknownTotalScenario(config);
    testErrorScenario(config);
    testEdgeCases(config);
  });
}
```

### Fase 3: Testes de Contrato

```typescript
// __tests__/contracts/paginationMetadata.contract.ts
describe('Pagination Metadata Contract', () => {
  const endpoints = getAllPaginatedEndpoints();
  
  test.each(endpoints)('$name should follow metadata contract', async ({ execute }) => {
    // Verifica que todos endpoints seguem o mesmo contrato
    const result = await execute(mockContext);
    
    expect(result[0][0].json).toMatchObject({
      _metadata: {
        type: 'api_info',
        pagination: {
          results_per_page: expect.any(Number),
          total_results: expect.any(Number),
          items_returned: expect.any(Number),
          total_pages: expect.any(Number),
          has_more: expect.any(Boolean),
          status: expect.stringMatching(/^(DADOS_COMPLETOS|PAGINACAO_EXECUTADA|...)/),
        }
      }
    });
  });
});
```

### Fase 4: Testes de Integração E2E

```typescript
// __tests__/integration/paginationE2E.test.ts
describe('Pagination E2E Tests', () => {
  // Testa fluxo completo com API real (opcional)
  it('should handle real pagination flow', async () => {
    // Configura interceptor para simular API
    nock('https://developers.hotmart.com')
      .get('/payments/api/v1/products')
      .query(true)
      .reply(200, firstPageResponse)
      .get('/payments/api/v1/products')
      .query({ page: 2 })
      .reply(200, secondPageResponse);
    
    // Executa e verifica
    const result = await productGetAll.execute.call(mockContext);
    expect(result[0][0].json._metadata.pagination.status).toBe('PAGINACAO_EXECUTADA');
  });
});
```

### Fase 5: Testes de Performance

```typescript
// __tests__/performance/paginationPerf.test.ts
describe('Pagination Performance', () => {
  it('should handle 1000+ items efficiently', async () => {
    const start = Date.now();
    const largeDataset = generateLargeDataset(1000);
    
    const result = await execute(largeDataset);
    
    const duration = Date.now() - start;
    expect(duration).toBeLessThan(1000); // < 1 second
  });
});
```

## 📝 Implementação Passo a Passo

### Semana 1: Infraestrutura
1. ✅ Criar PaginationTestBuilder
2. ✅ Criar MetadataAssertionBuilder
3. ✅ Criar fixtures para responses mockadas
4. ✅ Setup dos helpers de teste

### Semana 2: Testes Unitários
5. ✅ Implementar suite compartilhada
6. ✅ Aplicar em 3 endpoints piloto
7. ✅ Validar padrões e ajustar
8. ✅ Expandir para todos endpoints

### Semana 3: Testes de Contrato
9. ✅ Criar testes de contrato genéricos
10. ✅ Validar estrutura de metadata
11. ✅ Garantir consistência entre endpoints
12. ✅ Documentar desvios aceitáveis

### Semana 4: Integração e Estabilidade
13. ✅ Testes E2E com mocks
14. ✅ Testes de performance
15. ✅ Testes de estabilidade
16. ✅ Documentação final

## 🎯 Métricas de Sucesso

1. **Cobertura**: 100% dos endpoints paginados com testes automatizados
2. **Redução de Bugs**: 0 bugs de paginação em produção
3. **Tempo de Desenvolvimento**: -50% tempo para adicionar novos endpoints
4. **Manutenibilidade**: 1 lugar para atualizar comportamento de paginação
5. **CI/CD**: Todos testes passando em < 2 minutos

## 🚀 Benefícios Esperados

1. **Para Desenvolvedores**:
   - Menos código duplicado
   - Testes mais fáceis de escrever
   - Bugs detectados mais cedo

2. **Para Usuários**:
   - Comportamento consistente
   - Mensagens claras
   - Sem surpresas

3. **Para AI Agents**:
   - Metadata padronizado
   - Informações confiáveis
   - Melhor entendimento dos dados

## 📋 Checklist de Validação

- [ ] Todos endpoints retornam metadata como primeiro item
- [ ] Todos status são testados para cada endpoint
- [ ] Warnings em português são consistentes
- [ ] Performance adequada para grandes datasets
- [ ] Documentação atualizada com exemplos
- [ ] CI/CD configurado para rodar todos testes

## 🔄 Manutenção Contínua

1. **A cada novo endpoint**: Aplicar suite de testes padrão
2. **A cada mudança na API**: Atualizar mocks e fixtures
3. **Mensalmente**: Revisar testes de performance
4. **Trimestralmente**: Audit de cobertura e qualidade

---

**Última atualização**: Janeiro 2025
**Responsável**: Time de Desenvolvimento n8n-hotmart
**Status**: 🟡 Em Planejamento