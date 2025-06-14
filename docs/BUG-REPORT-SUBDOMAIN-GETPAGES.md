# 🐛 BUG REPORT: Subdomain incorreto em club/getPages

## Problema Identificado

A operação `club/getPages` está enviando `subdomain` como query parameter, mas a API da Hotmart **não aceita** esse parâmetro.

### Código Atual (INCORRETO):
```typescript
const qs: { subdomain: string; product_id?: string } = {
  subdomain: subdomain,  // ❌ ERRO!
};
```

### Documentação da API:
```bash
curl --location --request GET 'https://developers.hotmart.com/club/api/v2/modules/{module_id}/pages?product_id={product_id}'
```

**Apenas `product_id` é aceito como query parameter!**

## Solução Proposta

### Opção 1: Remover subdomain do query string
```typescript
const qs: { product_id?: string } = {};

if (productFilterMode !== 'all') {
  qs.product_id = productId;
}
```

### Opção 2: Investigar se subdomain é usado em outro lugar
- Verificar se subdomain deveria ser parte do header
- Verificar se há outro endpoint que aceite subdomain
- Verificar documentação oficial mais recente

## Impacto

- **Severidade**: ALTA
- **Afeta**: Todas as chamadas para getPages
- **Sintoma**: API pode retornar erro ou ignorar o parâmetro subdomain

## Arquivos Afetados

- `/nodes/Hotmart/v1/actions/club/getPages.operation.ts`

## Próximos Passos

1. Testar com a API real para confirmar o comportamento
2. Corrigir o código removendo subdomain do query string
3. Verificar se outras operações de Club têm o mesmo problema
4. Atualizar testes