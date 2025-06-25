# Custom Response - Guia de Troubleshooting

## 🚨 Problemas Comuns e Soluções

### 1. **"Custom Response não funciona" - Campos não estão sendo filtrados**

**Sintoma**: Você adiciona campos no Custom Response mas a API retorna todos os campos.

**Causas possíveis**:
- O endpoint específico pode não suportar o parâmetro `select`
- Você está usando campos incorretos

**Solução**:
1. Verifique se o endpoint suporta Custom Response consultando a documentação da API Hotmart
2. Use os nomes exatos dos campos como retornados pela API (case-sensitive)
3. Para campos aninhados, use notação de ponto: `product.name`, `buyer.email`

**Exemplo correto**:
```
Custom Response: transaction,buyer.email,purchase.price
```

### 2. **"Não aparece nada quando adiciono status"**

**Sintoma**: Ao usar Custom Response com status, os dados desaparecem.

**Causa**: O campo `status` pode não existir na resposta ou ter outro nome.

**Solução**:
1. Primeiro, faça uma requisição SEM Custom Response para ver os campos disponíveis
2. Verifique o nome exato do campo de status:
   - Para vendas: pode ser `purchase.status` ou `transaction_status`
   - Para assinaturas: pode ser `subscription.status` ou apenas `status`
3. Use o nome correto no Custom Response

**Exemplos por endpoint**:
- **sales/getHistoricoVendas**: `transaction,purchase.status,buyer.email`
- **subscription/getAll**: `subscriber_code,status,plan.name`
- **subscription/getTransactions**: `transaction,status,value`

### 3. **"Erro no node Transações de Assinatura"**

**Sintoma**: Erro ao executar com Custom Response em getTransactions.

**Causa**: Bug na implementação inicial (já corrigido).

**Solução**: 
- Certifique-se de estar usando a versão mais recente (0.9.4+)
- O campo deve estar dentro de "Filtros Adicionais"

### 4. **Campos comuns por endpoint**

#### subscription/getAll
```
subscriber_code         # Código do assinante
status                  # Status da assinatura
plan.name              # Nome do plano
product.name           # Nome do produto
accession_date         # Data de criação
date_next_charge       # Próxima cobrança
```

#### sales/getHistoricoVendas  
```
transaction            # Código da transação
purchase.status        # Status da compra
purchase.price         # Valor
buyer.email           # Email do comprador
buyer.name            # Nome do comprador
purchase_date         # Data da compra
product.name          # Nome do produto
```

#### subscription/getTransactions
```
transaction           # Código da transação
status               # Status
value                # Valor
recurrency_number    # Número da recorrência
purchase_date        # Data
subscriber.email     # Email do assinante
```

### 5. **Dicas para AI Agents**

Para otimizar o uso com AI Agents:

1. **Para contagem simples**:
   - Use apenas o campo identificador: `subscriber_code` ou `transaction`
   - Isso reduz drasticamente o tamanho da resposta

2. **Para análise de status**:
   - Use campos mínimos: `subscriber_code,status` 
   - Evite trazer dados desnecessários

3. **Para relatórios**:
   - Selecione apenas os campos que serão usados no cálculo
   - Exemplo: `transaction,purchase.price,purchase_date`

### 6. **Debug - Como identificar campos disponíveis**

1. Execute uma vez SEM Custom Response
2. Analise a estrutura JSON retornada
3. Identifique os nomes exatos dos campos
4. Use esses nomes no Custom Response

### 7. **Limitações conhecidas**

- Nem todos os endpoints da API Hotmart suportam o parâmetro `select`
- Alguns campos podem ter nomes diferentes entre endpoints
- Campos calculados ou virtuais podem não ser filtráveis

## 📝 Exemplo de uso correto

```javascript
// Configuração no n8n
{
  "resource": "sales",
  "operation": "getHistoricoVendas",
  "filters": {
    "customResponse": "transaction,purchase.status,buyer.email,purchase.price"
  }
}
```

## 🔍 Verificação rápida

Se o Custom Response não está funcionando:
1. ✅ Verifique se está usando a versão 0.9.4 ou superior
2. ✅ Confirme que o campo está dentro da collection de filtros
3. ✅ Use nomes de campos exatos (case-sensitive)
4. ✅ Para campos aninhados, use notação de ponto
5. ✅ Teste primeiro sem Custom Response para ver campos disponíveis