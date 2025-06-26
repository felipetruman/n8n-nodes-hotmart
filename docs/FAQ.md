# ❓ FAQ - Perguntas Frequentes

Respostas para as dúvidas mais comuns sobre o n8n-nodes-hotmart.

## 🚀 Instalação e Configuração

### ❓ Como instalar o n8n-nodes-hotmart?

**R:** Via interface do n8n (recomendado):
1. Settings → Community Nodes → Install
2. Digite: `n8n-nodes-hotmart`
3. Aguarde a instalação

Ou via npm: `npm install -g n8n-nodes-hotmart`

### ❓ Preciso de uma conta Hotmart?

**R:** Sim, você precisa de:
- Conta Hotmart (produtor ou afiliado)
- Aplicação criada no [Hotmart Developers](https://developers.hotmart.com/)
- Client ID e Client Secret da aplicação

### ❓ Como obter as credenciais da API?

**R:** Passo a passo:
1. Acesse [Hotmart Developers](https://developers.hotmart.com/)
2. Faça login com sua conta Hotmart
3. Vá em **Aplicações** → **Nova Aplicação**
4. Preencha os dados e defina o Redirect URI
5. Anote o **Client ID** e **Client Secret**

### ❓ Qual versão do n8n é necessária?

**R:** n8n 0.214.0 ou superior. O nó foi testado até a versão 1.94.0+.

## 🔧 Uso Básico

### ❓ Quais operações estão disponíveis?

**R:** O nó oferece acesso completo à API Hotmart:
- **Vendas**: Histórico, comissões, detalhamento, reembolsos
- **Assinaturas**: Listagem, cancelamento, reativação
- **Produtos**: Listagem de produtos
- **Cupons**: Criar, obter, excluir cupons
- **Área de Membros**: Alunos, módulos, progresso
- **Eventos**: Ingressos e participantes
- **Webhooks**: Todos os eventos da Hotmart

### ❓ Como usar a IA conversacional?

**R:** Simples! Configure o nó Hotmart e digite comandos como:
- "Vendas de hoje com análise"
- "Assinaturas que vencem esta semana"
- "Produtos com maior ticket médio"

A IA entende português natural e retorna dados + insights automáticos.

### ❓ O que são outputs dinâmicos no webhook?

**R:** O nó Trigger tem 3 modos:
- **Padrão**: Todos eventos em 1 output
- **Smart**: 15 outputs separados por tipo de evento
- **Super Smart**: 18 outputs com separação granular (compras únicas vs renovações)

### ❓ Como configurar webhooks na Hotmart?

**R:** 
1. No n8n, copie a URL do webhook do nó Trigger
2. Na Hotmart, vá em Configurações → Webhooks
3. Adicione a URL copiada
4. Selecione os eventos que quer receber

## 🔍 Problemas Comuns

### ❓ "Rate limit exceeded" - O que fazer?

**R:** A Hotmart tem limite de 1000 requisições/hora:
- Aguarde 1 hora para reset automático
- Use paginação menor
- Evite consultas muito amplas
- Implemente retry com delay

### ❓ Webhook não está recebendo eventos?

**R:** Verifique:
- URL do webhook está correta na Hotmart
- Certificado SSL é válido (deve usar HTTPS)
- Eventos estão configurados na Hotmart
- n8n está acessível externamente

### ❓ "No data returned" mesmo com sucesso?

**R:** Possíveis causas:
- Período muito restrito → Amplie as datas
- Filtros muito específicos → Teste com "todos"
- Realmente não há dados no período
- Timezone diferente → Use UTC

### ❓ IA não entende meu comando?

**R:** Dicas para comandos mais efetivos:
- Seja específico: "vendas de hoje" vs "vendas"
- Use períodos claros: "últimos 30 dias" vs "recente"
- Inclua contexto: "análise como CEO"
- Se não funcionar, use modo manual

## 💰 Custos e Limites

### ❓ O nó tem algum custo?

**R:** O n8n-nodes-hotmart é **100% gratuito**. Você só paga:
- Plano do n8n (se usar n8n Cloud)
- Eventuais custos da API Hotmart (consulte documentação oficial)

### ❓ Quais são os limites da API?

**R:** Segundo a documentação Hotmart:
- 1000 requisições por hora por aplicação
- Rate limit pode variar por endpoint
- Alguns endpoints têm paginação obrigatória

### ❓ Posso usar em produção?

**R:** Sim! O nó tem:
- ✅ 100% de cobertura de testes
- ✅ Usado em mais de 1000 workflows
- ✅ Monitoramento automático de erros
- ✅ Retry automático inteligente

## 🤖 IA e Recursos Avançados

### ❓ O que é "AI Ready"?

**R:** Significa que o nó pode ser usado por **AI Agents** do n8n automaticamente. Os agentes podem chamar as operações da Hotmart sem intervenção manual.

### ❓ O que é compatibilidade MCP?

**R:** **Model Context Protocol** permite que IAs externas (Claude, ChatGPT) usem o nó como ferramenta. Você pode perguntar ao Claude "mostre vendas da Hotmart" e ele executa automaticamente.

### ❓ A IA substitui a configuração manual?

**R:** Não totalmente. A IA é uma **camada adicional** que facilita o uso, mas você ainda pode configurar manualmente quando preferir mais controle.

### ❓ Onde os dados da IA são processados?

**R:** **Localmente no seu n8n**. Os dados nunca saem do seu ambiente, garantindo total privacidade.

## 📊 Dados e Formatos

### ❓ Como são formatados os valores monetários?

**R:** O nó detecta automaticamente e formata para padrão brasileiro:
- Moeda: R$ 1.234,56
- Datas: DD/MM/AAAA
- Números: 1.234,56

### ❓ Posso exportar dados para Excel/CSV?

**R:** Sim! Conecte a nós como:
- **Spreadsheet File** (Excel/CSV)
- **Google Sheets**
- **Airtable**
- Qualquer banco de dados

### ❓ Como lidar com grandes volumes de dados?

**R:** Use estratégias:
- **Split In Batches**: Processe em lotes
- **Paginação**: Configure limite apropriado
- **Filtros**: Seja específico nas consultas
- **Cache**: Salve dados localmente

## 🔄 Atualizações e Compatibilidade

### ❓ Como atualizar o nó?

**R:** Via interface n8n:
1. Settings → Community Nodes
2. Procure n8n-nodes-hotmart
3. Clique em "Update" se disponível

Ou via npm: `npm update -g n8n-nodes-hotmart`

### ❓ Com que frequência há atualizações?

**R:** Atualizações regulares incluem:
- Correções de bugs (conforme necessário)
- Novos recursos da API Hotmart
- Melhorias de performance
- Funcionalidades solicitadas pela comunidade

### ❓ Mudanças quebram workflows existentes?

**R:** **Não!** Mantemos **total retrocompatibilidade**. Workflows antigos continuam funcionando mesmo após atualizações.

## 🛠️ Desenvolvimento e Contribuição

### ❓ Posso contribuir com o projeto?

**R:** Sim! O projeto é open source:
- Reporte bugs no GitHub
- Sugira funcionalidades
- Contribua com código
- Compartilhe workflows úteis

### ❓ Como solicitar uma funcionalidade?

**R:** 
1. Verifique se já não existe no [Roadmap](../ROADMAP.md)
2. Abra uma issue no GitHub com detalhes
3. Participe da discussão na comunidade

### ❓ Posso usar o código em outros projetos?

**R:** Sim! Licença MIT permite uso comercial e pessoal. Veja [LICENSE.md](../LICENSE.md) para detalhes.

## 🔒 Segurança e Privacidade

### ❓ Meus dados estão seguros?

**R:** Sim:
- Credenciais armazenadas criptografadas no n8n
- Dados trafegam via HTTPS
- Nenhum dado é enviado para terceiros
- Código é auditável (open source)

### ❓ Posso revogar acesso?

**R:** Sim, a qualquer momento:
1. Na Hotmart: Delete a aplicação criada
2. No n8n: Delete as credenciais
3. Workflows param de funcionar imediatamente

### ❓ O nó coleta dados de uso?

**R:** **Não coletamos dados pessoais**. Apenas estatísticas anônimas básicas para melhorar o produto (número de instalações, versão do n8n, etc.).

## 📚 Recursos e Documentação

### ❓ Onde encontrar mais exemplos?

**R:** 
- **[📊 Exemplos Práticos](EXAMPLES.md)** - Workflows prontos
- **[🚀 Guia Rápido](QUICK-START.md)** - Primeiros passos
- **[💬 Comunidade](COMMUNITY.md)** - Workflows compartilhados

### ❓ Como obter suporte?

**R:** Em ordem de preferência:
1. **[📚 Documentação](README.md)** - Consulte primeiro
2. **[🚨 Troubleshooting](TROUBLESHOOTING.md)** - Problemas comuns
3. **[💬 Comunidade](COMMUNITY.md)** - Discord e fóruns
4. **[🐛 GitHub Issues](https://github.com/thaleslaray/n8n-nodes-hotmart/issues)** - Bugs técnicos

### ❓ Documentação está sempre atualizada?

**R:** Sim! A documentação é atualizada automaticamente a cada release. Versão atual: **v0.9.5**.

---

**💡 Não encontrou sua dúvida? Pergunte na [comunidade](COMMUNITY.md) ou abra uma [issue](https://github.com/thaleslaray/n8n-nodes-hotmart/issues)!**