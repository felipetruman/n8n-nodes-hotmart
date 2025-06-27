# n8n-nodes-hotmart

Integração completa da API Hotmart com n8n, incluindo suporte para webhooks e AI Agents.

## 🚀 Instalação

```bash
# Clone o repositório
git clone https://github.com/thaleslaray/n8n-nodes-hotmart.git
cd n8n-nodes-hotmart

# Instale e compile
npm install
npm run build
npm pack

# Instale no n8n
npm install --prefix ~/.n8n/nodes n8n-nodes-hotmart-*.tgz
```

## 📦 Recursos Disponíveis

### Operações
- **Assinaturas**: Gerenciamento completo (listar, cancelar, reativar, etc)
- **Vendas**: Histórico, comissões, detalhamento de preços
- **Produtos**: Listagem de produtos
- **Cupons**: Criar, listar e remover cupons
- **Área de Membros**: Dados de alunos, módulos, progresso
- **Ingressos**: Informações de eventos
- **Negociações**: Geração de links de pagamento

### Webhook Trigger
- Recebe eventos em tempo real da Hotmart
- Suporte para todos os tipos de eventos
- Modo Smart com roteamento automático

## 🔑 Configuração

1. Obtenha suas credenciais em [Hotmart Developers](https://developers.hotmart.com)
2. No n8n, adicione as credenciais Hotmart OAuth2
3. Configure com seu Client ID e Client Secret

## 📚 Documentação

Para documentação completa, visite: [n8n Community Nodes](https://docs.n8n.io/integrations/community-nodes/)

## 📄 Licença

MIT License - veja LICENSE para detalhes.

## 🤝 Contribuições

Contribuições são bem-vindas! Por favor, abra uma issue primeiro para discutir mudanças.

---

Desenvolvido por [@thaleslaray](https://github.com/thaleslaray)