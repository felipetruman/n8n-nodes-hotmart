# ⚡ Instalação Rápida - n8n-nodes-hotmart

Instale e configure o n8n-nodes-hotmart em **menos de 5 minutos**.

## 🚀 Método 1: Via n8n Interface (Recomendado)

### Passo 1: Acessar Community Nodes
1. Abra seu n8n
2. Vá em **Settings** (⚙️)
3. Clique em **Community Nodes**
4. Clique em **Install**

### Passo 2: Instalar o Pacote
1. No campo **Package Name**, digite: `n8n-nodes-hotmart`
2. Clique em **Install**
3. Aguarde a instalação (~30 segundos)

### Passo 3: Verificar Instalação
1. Vá para um workflow
2. Clique em **Add Node** (+)
3. Procure por **"Hotmart"**
4. Você deve ver: **Hotmart** e **Hotmart Trigger**

✅ **Pronto!** Os nós já estão disponíveis.

## 🛠️ Método 2: Via npm (Avançado)

```bash
# Para instalação global
npm install -g n8n-nodes-hotmart

# Para instalação local (se você executa n8n localmente)
npm install n8n-nodes-hotmart
```

## 🔑 Configurar Credenciais

### Passo 1: Criar Credenciais Hotmart
1. Acesse [Hotmart Developers](https://developers.hotmart.com/)
2. Faça login com sua conta Hotmart
3. Vá em **Aplicações** > **Nova Aplicação**
4. Preencha:
   - **Nome**: "Minha Automação n8n"
   - **Redirect URI**: `https://seu-n8n.com/rest/oauth2-credential/callback`
5. Anote o **Client ID** e **Client Secret**

### Passo 2: Configurar no n8n
1. No n8n, vá em **Credentials**
2. Clique em **Create New**
3. Procure por **"Hotmart OAuth2 API"**
4. Preencha:
   - **Client ID**: (do passo anterior)
   - **Client Secret**: (do passo anterior)
5. Clique em **Connect my account**
6. Autorize no popup da Hotmart

✅ **Credenciais configuradas!**

## 🎯 Primeiro Teste

### Teste Rápido de Funcionamento

1. Crie um novo workflow
2. Adicione o nó **Hotmart**
3. Configure:
   - **Credential**: Selecione a credencial criada
   - **Resource**: Products
   - **Operation**: Get All
4. Execute o nó

**Resultado esperado:** Lista dos seus produtos Hotmart.

## 🚨 Resolução de Problemas

### ❌ "Node not found"
**Causa:** Instalação não concluída ou n8n não reiniciado.
**Solução:**
1. Reinicie o n8n
2. Verifique se a instalação foi bem-sucedida
3. Tente instalar novamente

### ❌ "Credential authorization failed"
**Causa:** Client ID/Secret incorretos ou redirect URI errado.
**Solução:**
1. Verifique os dados na aplicação Hotmart
2. Certifique-se que o redirect URI está correto
3. Tente recriar a credencial

### ❌ "API rate limit exceeded"
**Causa:** Muitas requisições à API Hotmart.
**Solução:**
1. Aguarde alguns minutos
2. Use paginação em requisições grandes
3. Implemente delays entre requisições

## 📋 Checklist Final

- [ ] ✅ Nó Hotmart aparece na lista de nós
- [ ] ✅ Nó Hotmart Trigger aparece na lista de nós  
- [ ] ✅ Credenciais foram configuradas com sucesso
- [ ] ✅ Teste de operação básica funcionou
- [ ] ✅ Conectividade com API Hotmart confirmada

## 🎉 Próximos Passos

Instalação concluída! Agora você pode:

- **[🎯 Seguir o Guia Rápido](QUICK-START.md)** - Criar seu primeiro workflow
- **[🤖 Usar IA Conversacional](AI-INTEGRATION.md)** - Comandos em português natural
- **[📊 Ver Exemplos](EXAMPLES.md)** - Workflows prontos para usar

## 💬 Precisa de Ajuda?

- **[❓ FAQ](FAQ.md)** - Perguntas frequentes
- **[🚨 Troubleshooting](TROUBLESHOOTING.md)** - Problemas comuns
- **[💬 Comunidade](COMMUNITY.md)** - Discord e fóruns

---

**⏱️ Tempo médio de instalação:** 3-5 minutos