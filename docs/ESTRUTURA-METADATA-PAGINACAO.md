# 📊 Estrutura de Metadados de Paginação - n8n-hotmart

## 📋 Visão Geral

Este documento detalha a estrutura completa dos metadados de paginação implementados em todos os endpoints paginados do n8n-hotmart. Esta estrutura foi projetada para fornecer informações completas sobre o estado da paginação, especialmente útil para AI Agents e automações.

## 🏗️ Estrutura Completa do Objeto `_metadata`

```json
{
  "_metadata": {
    "type": "api_info",
    "pagination": {
      "results_per_page": 100,
      "total_results": 1283,
      "items_returned": 100,
      "total_pages": 13,
      "has_more": true,
      "next_page_token": "3cc50d92223dc40ca637553d4e7dc1a1b5b590c5a124e822075e4798ae028b0f881439c89a5f35922cae6d5c9a64d769",
      "status": "DADOS_PARCIAIS",
      "warning": "Mostrando apenas 100 de 1283 registros. Use \"Retornar Todos os Resultados\" = true para obter todos.",
      "note": "Informação adicional quando aplicável",
      "error": "Mensagem de erro quando aplicável"
    }
  }
}
```

## 📝 Descrição dos Campos

### Campos Principais

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `type` | string | Sempre `"api_info"` - identifica o tipo de metadados |
| `pagination` | object | Contém todas as informações de paginação |

### Campos de Paginação

| Campo | Tipo | Descrição | Exemplo |
|-------|------|-----------|---------|
| `results_per_page` | number | Quantos resultados foram solicitados por página | `100` |
| `total_results` | number | Total de resultados disponíveis na API | `1283` |
| `items_returned` | number | Quantos itens foram efetivamente retornados | `100` |
| `total_pages` | number | Total de páginas calculado (total_results / results_per_page) | `13` |
| `has_more` | boolean | Indica se existem mais páginas disponíveis | `true` |
| `next_page_token` | string? | Token para buscar a próxima página (quando disponível) | `"3cc50d..."` |
| `status` | string | Status da operação de paginação (ver seção abaixo) | `"DADOS_PARCIAIS"` |
| `warning` | string? | Aviso em português quando aplicável | `"Mostrando apenas..."` |
| `note` | string? | Nota adicional sobre a paginação | `"Paginação automática..."` |
| `error` | string? | Mensagem de erro quando houver falha | `"Erro ao processar..."` |

## 🎯 Status de Paginação

### 1. `DADOS_COMPLETOS`
- **Quando**: Todos os dados foram retornados em uma única página
- **Características**:
  - `items_returned` = `total_results`
  - `has_more` = `false`
  - Sem `warning`

```json
{
  "status": "DADOS_COMPLETOS",
  "total_results": 45,
  "items_returned": 45,
  "has_more": false
}
```

### 2. `PAGINACAO_EXECUTADA`
- **Quando**: `returnAll=true` e múltiplas páginas foram processadas
- **Características**:
  - `total_pages` > 1
  - `has_more` = `false`
  - Inclui `note` sobre páginas processadas

```json
{
  "status": "PAGINACAO_EXECUTADA",
  "total_results": 1283,
  "items_returned": 1283,
  "total_pages": 3,
  "has_more": false,
  "note": "Paginação automática processou 3 página(s)"
}
```

### 3. `DADOS_PARCIAIS`
- **Quando**: `returnAll=false` e API retornou total_results
- **Características**:
  - `items_returned` < `total_results`
  - `has_more` = `true` (se houver next_page_token)
  - Inclui `warning` sobre dados parciais

```json
{
  "status": "DADOS_PARCIAIS",
  "total_results": 1283,
  "items_returned": 100,
  "has_more": true,
  "warning": "Mostrando apenas 100 de 1283 registros. Use \"Retornar Todos os Resultados\" = true para obter todos."
}
```

### 4. `TOTAL_ESTIMADO`
- **Quando**: API não retorna `total_results`
- **Características**:
  - `total_results` = número de itens retornados
  - Inclui `warning` específico

```json
{
  "status": "TOTAL_ESTIMADO",
  "total_results": 50,
  "items_returned": 50,
  "warning": "API não retornou total_results. Mostrando 50 registros desta página."
}
```

### 5. `TOTAL_DESCONHECIDO`
- **Quando**: Não há informação suficiente sobre o total
- **Características**:
  - Usado em casos edge
  - Pode incluir `note` explicativa

```json
{
  "status": "TOTAL_DESCONHECIDO",
  "total_results": 0,
  "items_returned": 0
}
```

### 6. `ERRO_PAGINACAO`
- **Quando**: Erro durante o processo de paginação
- **Características**:
  - Inclui campo `error`
  - Pode ter dados parciais

```json
{
  "status": "ERRO_PAGINACAO",
  "items_returned": 25,
  "error": "Timeout ao processar página 2",
  "warning": "❌ Erro ao processar paginação. Dados podem estar incompletos."
}
```

## 💡 Casos de Uso

### 1. AI Agent Verificando se Há Mais Dados
```javascript
// Verificar se precisa buscar mais dados
if (metadata.pagination.has_more) {
  console.log(`Existem mais ${metadata.pagination.total_results - metadata.pagination.items_returned} registros disponíveis`);
}
```

### 2. Interface Mostrando Progresso
```javascript
// Calcular porcentagem de dados retornados
const percentage = (metadata.pagination.items_returned / metadata.pagination.total_results) * 100;
console.log(`Mostrando ${percentage.toFixed(1)}% dos dados`);
```

### 3. Decisão Automática sobre Paginação
```javascript
// Decidir se deve ativar returnAll
if (metadata.pagination.status === 'DADOS_PARCIAIS' && metadata.pagination.total_results > 1000) {
  console.log('Considere usar returnAll=true para obter todos os dados');
}
```

## 🔍 Exemplos Reais

### Exemplo 1: Busca com Limite Pequeno
```json
{
  "_metadata": {
    "type": "api_info",
    "pagination": {
      "results_per_page": 10,
      "total_results": 1283,
      "items_returned": 10,
      "total_pages": 129,
      "has_more": true,
      "next_page_token": "eyJwYWdlIjoyLCJyb3dzIjoxMH0=",
      "status": "DADOS_PARCIAIS",
      "warning": "Mostrando apenas 10 de 1283 registros. Use \"Retornar Todos os Resultados\" = true para obter todos."
    }
  }
}
```

### Exemplo 2: Todos os Dados Retornados
```json
{
  "_metadata": {
    "type": "api_info",
    "pagination": {
      "results_per_page": 500,
      "total_results": 1283,
      "items_returned": 1283,
      "total_pages": 3,
      "has_more": false,
      "status": "PAGINACAO_EXECUTADA",
      "note": "Paginação automática processou 3 página(s)"
    }
  }
}
```

### Exemplo 3: API Sem Total
```json
{
  "_metadata": {
    "type": "api_info",
    "pagination": {
      "results_per_page": 50,
      "total_results": 50,
      "items_returned": 50,
      "total_pages": 1,
      "has_more": false,
      "status": "TOTAL_ESTIMADO",
      "warning": "API não retornou total_results. Mostrando 50 registros desta página."
    }
  }
}
```

## 🛠️ Implementação Técnica

### Arquivo Principal
- **Local**: `/nodes/Hotmart/v1/helpers/paginationMetadata.ts`
- **Função**: `processPaginatedResults()`

### Como Usar
```typescript
import { processPaginatedResults } from '../../helpers/paginationMetadata';

// Em cada endpoint paginado
const executionData = processPaginatedResults({
  executeFn: this,
  items: responseItems,
  itemIndex: i,
  returnAll: false,
  apiResponse: response,
  requestedLimit: limit
});
```

## 📋 Endpoints que Usam Esta Estrutura

Todos os 11 endpoints paginados do n8n-hotmart:

1. `product/getAll`
2. `subscription/getAll`
3. `subscription/getSummary`
4. `subscription/getTransactions`
5. `sales/getHistoricoVendas`
6. `sales/getComissoesVendas`
7. `sales/getDetalhamentoPrecos`
8. `sales/getParticipantesVendas`
9. `sales/getResumoVendas`
10. `club/getAll`
11. `tickets/getAll`

## 🚀 Benefícios

1. **Para AI Agents**: Informações estruturadas sobre disponibilidade de dados
2. **Para Usuários**: Warnings claros em português sobre o estado dos dados
3. **Para Desenvolvedores**: Debugging facilitado com status detalhados
4. **Para Automações**: Decisões programáticas baseadas em metadados

---

**Última atualização**: Janeiro 2025
**Versão**: 1.0.0