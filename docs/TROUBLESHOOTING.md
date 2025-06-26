# 🚨 Troubleshooting - n8n-nodes-hotmart

Soluções para problemas comuns e dicas de diagnóstico.

## 🔍 Diagnóstico Rápido

### ✅ Checklist Básico
Antes de investigar problemas específicos:

- [ ] Nó instalado corretamente no n8n
- [ ] Credenciais configuradas e testadas
- [ ] n8n atualizado para versão compatível (0.214.0+)
- [ ] Conexão com internet estável
- [ ] API Hotmart operacional

## 🚫 Problemas de Instalação

### ❌ "Node not found" ou "Package not installed"

**Sintomas:**
- Nó Hotmart não aparece na lista
- Erro ao tentar adicionar o nó

**Soluções:**
1. **Via Interface n8n:**
   ```
   Settings → Community Nodes → Install
   Digite: n8n-nodes-hotmart
   ```

2. **Via npm (avançado):**
   ```bash
   npm install -g n8n-nodes-hotmart
   # Reinicie o n8n
   ```

3. **Verificar instalação:**
   ```bash
   npm list -g | grep n8n-nodes-hotmart
   ```

### ❌ "Failed to install package"

**Causas possíveis:**
- Problema de conectividade
- Falta de permissões
- Versão do Node.js incompatível

**Soluções:**
1. **Verificar Node.js:**
   ```bash
   node --version  # Deve ser 16+ ou 18+
   ```

2. **Reinstalar com cache limpo:**
   ```bash
   npm cache clean --force
   npm install -g n8n-nodes-hotmart
   ```

3. **Permissões (Linux/Mac):**
   ```bash
   sudo npm install -g n8n-nodes-hotmart
   ```

## 🔑 Problemas de Credenciais

### ❌ "Credential authorization failed"

**Sintomas:**
- Erro ao conectar conta Hotmart
- "Invalid client credentials"

**Soluções:**

1. **Verificar dados da aplicação:**
   - Acesse [Hotmart Developers](https://developers.hotmart.com/)
   - Confirme Client ID e Client Secret
   - Verifique se a aplicação está ativa

2. **Redirect URI correto:**
   ```
   Hotmart App: https://seu-n8n.com/rest/oauth2-credential/callback
   ```

3. **Recriar credencial:**
   - Delete a credencial atual no n8n
   - Crie nova credencial do zero
   - Teste a conexão

### ❌ "Access token expired"

**Sintomas:**
- Funcionava antes, agora dá erro 401
- "Token has expired"

**Soluções:**
1. **Reconectar automaticamente:**
   - Abra a credencial no n8n
   - Clique em "Reconnect"

2. **Recriar se necessário:**
   - Delete a credencial
   - Crie nova credencial

## 📡 Problemas de API

### ❌ "Rate limit exceeded" (Erro 429)

**Sintomas:**
- "Too many requests"
- Erro após várias execuções

**Soluções:**

1. **Aguardar reset:**
   ```
   Rate limit da Hotmart: 1000 req/hora
   Aguarde 1 hora ou reduza frequência
   ```

2. **Implementar retry:**
   ```javascript
   // No seu workflow, adicione Wait node
   Wait: 60 seconds
   Retry: 3 times
   ```

3. **Otimizar consultas:**
   - Use paginação menor
   - Evite consultas muito amplas
   - Combine múltiplas consultas quando possível

### ❌ "No data returned" ou dados vazios

**Sintomas:**
- API retorna sucesso mas sem dados
- Array vazio ou null

**Diagnósticos:**

1. **Verificar período:**
   ```
   Período muito restrito? → Ampliar datas
   Timezone incorreto? → Usar UTC
   ```

2. **Verificar filtros:**
   ```
   Filtros muito específicos? → Remover gradualmente
   Status incorreto? → Testar com "all"
   ```

3. **Testar na API direta:**
   ```bash
   curl -H "Authorization: Bearer TOKEN" \
        "https://developers.hotmart.com/payments/api/v1/sales/history"
   ```

### ❌ "Internal server error" (Erro 500)

**Sintomas:**
- Erro inesperado da API
- "Server temporarily unavailable"

**Soluções:**
1. **Retry automático:**
   - Aguarde 5-10 minutos
   - Tente novamente

2. **Verificar status da API:**
   - [Status Page Hotmart](https://status.hotmart.com/)
   - Reportar se problema persistir

## 🤖 Problemas de IA Conversacional

### ❌ IA não entende comando

**Sintomas:**
- "Command not recognized"
- Resultado inesperado

**Soluções:**

1. **Comandos mais específicos:**
   ```
   ❌ "vendas"
   ✅ "vendas de hoje"
   ✅ "vendas dos últimos 30 dias"
   ```

2. **Usar períodos claros:**
   ```
   ❌ "vendas recentes"
   ✅ "vendas da última semana"
   ✅ "vendas desde 01/01/2024"
   ```

3. **Fallback para manual:**
   - Desative IA temporariamente
   - Configure operação manualmente

### ❌ Insights incorretos ou incompletos

**Sintomas:**
- Análises não fazem sentido
- Recomendações irrelevantes

**Soluções:**
1. **Verificar qualidade dos dados:**
   - Dados suficientes para análise?
   - Período adequado?

2. **Contexto mais específico:**
   ```
   "Análise como CEO: foque em rentabilidade"
   "Análise como CMO: foque em conversão"
   ```

## 📡 Problemas de Webhooks

### ❌ Webhook não recebe eventos

**Sintomas:**
- Nó Trigger não executa
- Eventos perdidos

**Diagnósticos:**

1. **Verificar URL do webhook:**
   ```
   No n8n: Copiar URL do webhook
   Na Hotmart: Configurar exatamente a mesma URL
   ```

2. **Testar conectividade:**
   ```bash
   curl -X POST https://seu-n8n.com/webhook/path \
        -H "Content-Type: application/json" \
        -d '{"test": "data"}'
   ```

3. **Verificar SSL:**
   - Webhook deve usar HTTPS
   - Certificado deve ser válido

### ❌ Webhook recebe mas não processa

**Sintomas:**
- Webhook executa mas dados estranhos
- Outputs errados

**Soluções:**
1. **Verificar modo do trigger:**
   ```
   Padrão: Um output único
   Smart: Outputs separados por evento
   Super Smart: Outputs granulares
   ```

2. **Debug do payload:**
   - Adicione um nó "Set" após o trigger
   - Configure para mostrar `$json`
   - Execute para ver estrutura real

## 🔧 Problemas de Performance

### ❌ Execução muito lenta

**Sintomas:**
- Timeout em consultas
- Workflow trava

**Otimizações:**

1. **Paginação eficiente:**
   ```
   ❌ Return All: true (para muitos dados)
   ✅ Limit: 100 (processar em lotes)
   ```

2. **Filtros específicos:**
   ```
   ❌ Período: último ano inteiro
   ✅ Período: últimos 30 dias
   ```

3. **Consultas paralelas:**
   ```
   Split In Batches → Multiple Hotmart nodes → Merge
   ```

### ❌ Consumo excessivo de memória

**Sintomas:**
- n8n trava com grandes volumes
- "Out of memory"

**Soluções:**
1. **Processar em streaming:**
   ```javascript
   // Use Split In Batches node
   Batch Size: 100
   ```

2. **Limpar dados não usados:**
   ```javascript
   // No Set node, manter apenas dados necessários
   return items.map(item => ({
     json: {
       id: item.json.id,
       value: item.json.purchase.price.value
       // Remover campos desnecessários
     }
   }));
   ```

## 🔍 Ferramentas de Diagnóstico

### Debug Logs
```javascript
// Adicione em um Function node para debug
console.log('Dados recebidos:', JSON.stringify($input.all(), null, 2));
return $input.all();
```

### Teste de Conectividade
```bash
# Teste direto da API
curl -H "Authorization: Bearer YOUR_TOKEN" \
     -H "Content-Type: application/json" \
     "https://developers.hotmart.com/payments/api/v1/sales/history?start_date=2024-01-01&end_date=2024-01-31"
```

### Validação de Credenciais
```bash
# Teste OAuth token
curl -H "Authorization: Bearer YOUR_TOKEN" \
     "https://developers.hotmart.com/payments/api/v1/sales/users/current"
```

## 📞 Quando Buscar Ajuda

### 🆘 Problemas que Requerem Suporte

1. **API Hotmart fora do ar**
2. **Bugs no código do nó**
3. **Comportamento inconsistente**
4. **Problemas de compatibilidade n8n**

### 📋 Informações para Suporte

Ao reportar problemas, inclua:

```
- Versão n8n: [versão]
- Versão n8n-nodes-hotmart: [versão]
- Sistema operacional: [OS]
- Tipo de instalação: [cloud/self-hosted]
- Erro exato: [mensagem completa]
- Steps to reproduce: [passos detalhados]
- Screenshots: [se aplicável]
```

### 💬 Canais de Suporte

- **[🐛 Issues GitHub](https://github.com/thaleslaray/n8n-nodes-hotmart/issues)** - Bugs e problemas técnicos
- **[💬 Comunidade](COMMUNITY.md)** - Dúvidas e discussões
- **[📝 Documentação](README.md)** - Consulte primeiro

## ⚡ Dicas de Prevenção

### 🛡️ Boas Práticas

1. **Monitoramento:**
   - Use Error Trigger para capturar falhas
   - Implemente logs estruturados
   - Configure alertas para problemas críticos

2. **Resiliência:**
   - Sempre use retry em operações críticas
   - Implemente fallbacks para APIs
   - Mantenha dados locais quando possível

3. **Performance:**
   - Cache dados estáticos
   - Use paginação apropriada
   - Monitore uso de memória

---

**💡 Lembre-se:** 90% dos problemas são resolvidos verificando credenciais e conectividade primeiro!