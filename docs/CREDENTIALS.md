# 🔑 Configuração de Credenciais - Hotmart OAuth2

Guia completo para configurar autenticação OAuth2 com a API Hotmart.

## 🚀 Configuração Rápida (5 minutos)

### Passo 1: Criar Aplicação na Hotmart

1. **Acesse o Developer Portal:**
   ```
   https://developers.hotmart.com/
   ```

2. **Faça login** com sua conta Hotmart

3. **Crie uma Nova Aplicação:**
   - Clique em "Criar Nova Aplicação"
   - Nome: `n8n-automation-[sua-empresa]`
   - Descrição: "Automação de dados via n8n"
   - Tipo: "Server-side Application"

4. **Configure URLs de Redirect:**
   ```
   https://seu-n8n.com/oauth2/callback
   http://localhost:5678/oauth2/callback  # Para desenvolvimento
   ```

### Passo 2: Obter Credenciais

Após criar a aplicação, você receberá:

- **Client ID**: `abcd1234-efgh-5678-ijkl-9012mnop3456`
- **Client Secret**: `xyz789_secret_key_here`

> [!WARNING]  
> **NUNCA** compartilhe o Client Secret. Trate como senha!

### Passo 3: Configurar no n8n

1. **Acesse:** n8n → Credentials → Create New

2. **Selecione:** "Hotmart OAuth2 API"

3. **Preencha os campos:**

| Campo | Valor |
|-------|--------|
| **Authorization URL** | `https://api-sec-vlc.hotmart.com/security/oauth/authorize` |
| **Access Token URL** | `https://api-sec-vlc.hotmart.com/security/oauth/token` |
| **Client ID** | `seu_client_id_aqui` |
| **Client Secret** | `seu_client_secret_aqui` |
| **Scope** | `read write` |
| **Auth URI Query Parameters** | `response_type=code` |
| **Authentication** | `Body` |

4. **Clique em "Connect my account"**

5. **Autorize** na tela da Hotmart

6. **Teste a conexão** - deve aparecer ✅ "Connected"

## 🔧 Configuração Avançada

### Scopes Disponíveis

| Scope | Permissões | Recomendado para |
|-------|------------|------------------|
| `read` | Leitura de dados | Relatórios, dashboards |
| `write` | Modificação de dados | Gestão de cupons, assinaturas |
| `admin` | Acesso administrativo | Operações avançadas |

### Ambiente de Sandbox

Para testes, use as URLs de sandbox:

```
Authorization URL: https://sandbox-sec-vlc.hotmart.com/security/oauth/authorize
Access Token URL: https://sandbox-sec-vlc.hotmart.com/security/oauth/token
```

### Configuração Multi-ambiente

Crie credenciais separadas para cada ambiente:

- **Produção**: `hotmart-prod`
- **Staging**: `hotmart-staging` 
- **Desenvolvimento**: `hotmart-dev`

## 🚨 Troubleshooting

### Erro: "Invalid Client"
```
❌ Problema: Client ID ou Secret incorretos
✅ Solução: Verifique as credenciais no Developer Portal
```

### Erro: "Redirect URI Mismatch"
```
❌ Problema: URL de redirect não autorizada
✅ Solução: Adicione a URL exata no Developer Portal
```

### Erro: "Insufficient Scope"
```
❌ Problema: Permissões insuficientes
✅ Solução: Atualize os scopes na aplicação
```

### Erro: "Token Expired"
```
❌ Problema: Token expirou
✅ Solução: n8n renova automaticamente - verifique conectividade
```

## 🔒 Melhores Práticas de Segurança

### 1. Rotação de Credenciais
```bash
# A cada 90 dias, gere novas credenciais
1. Criar nova aplicação Hotmart
2. Atualizar credenciais no n8n
3. Testar todos os workflows
4. Remover aplicação antiga
```

### 2. Monitoramento de Acesso
```
- Monitore logs de acesso no Developer Portal
- Configure alertas para atividade suspeita
- Revise periodicamente aplicações conectadas
```

### 3. Princípio do Menor Privilégio
```
- Use apenas os scopes necessários
- Separe credenciais por funcionalidade
- Revogue acesso quando não precisar
```

## 🎯 Uso com Diferentes Recursos

### Para Vendas (Read-only)
```
Scopes: read
Uso: Relatórios, dashboards, análises
```

### Para Assinaturas (Read/Write)
```
Scopes: read, write
Uso: Cancelamentos, alterações de planos
```

### Para Cupons (Write)
```
Scopes: read, write
Uso: Criar, modificar, excluir cupons
```

## 📱 Configuração via Variáveis de Ambiente

Para automação avançada, use variáveis:

```bash
# .env
HOTMART_CLIENT_ID=seu_client_id
HOTMART_CLIENT_SECRET=seu_secret
HOTMART_ENVIRONMENT=production # ou sandbox
```

No n8n, referencie:
```
Client ID: {{ $env.HOTMART_CLIENT_ID }}
Client Secret: {{ $env.HOTMART_CLIENT_SECRET }}
```

## 📊 Teste de Conectividade

Após configurar, teste com este workflow simples:

```json
{
  "nodes": [
    {
      "name": "Test Hotmart Connection",
      "type": "n8n-nodes-hotmart.hotmart",
      "parameters": {
        "resource": "products",
        "operation": "getAll",
        "limit": 1
      }
    }
  ]
}
```

Se retornar dados, sua configuração está ✅ **correta**!

## 💬 Suporte

Problemas com credenciais?

- 📖 [FAQ Completo](FAQ.md#credenciais)
- 🚨 [Troubleshooting Detalhado](TROUBLESHOOTING.md#oauth2)
- 💬 [Comunidade Discord](https://discord.gg/n8n-hotmart)

---

**🔑 Configuração correta de credenciais = Base sólida para automações poderosas!**