# n8n-nodes-hotmart

Integração oficial entre n8n e Hotmart API com suporte completo para vendas, assinaturas, produtos e webhooks.

[![npm version](https://img.shields.io/npm/v/n8n-nodes-hotmart?style=flat-square)](https://www.npmjs.com/package/n8n-nodes-hotmart)
[![License](https://img.shields.io/github/license/thaleslaray/n8n-nodes-hotmart?style=flat-square)](LICENSE)

## 🚀 Instalação

### Via npm (Recomendado)
```bash
npm install -g n8n-nodes-hotmart
```

### Via código fonte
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

## 🔑 Configuração

1. Acesse [Hotmart Developers](https://developers.hotmart.com/)
2. Crie uma nova aplicação
3. Copie `Client ID` e `Client Secret`
4. No n8n: Credentials → New → Hotmart OAuth2 API
5. Cole as credenciais e conecte

## ⚡ Recursos Principais

### 💰 Vendas (6 operações)
- Histórico completo com filtros avançados
- Comissões detalhadas (produtor/afiliado)
- Detalhamento de preços e taxas
- Participantes de cada venda
- Sumário com métricas automáticas
- Processamento de reembolsos

### 📋 Assinaturas (10 operações)
- Listagem com filtros inteligentes
- Cancelamento individual ou em lote
- Reativação com cobrança automática
- Alteração de data de cobrança
- Transações detalhadas
- Análise de churn completa

### 🎯 Outros Recursos
- **Produtos**: Catálogo completo
- **Cupons**: Criar, validar, excluir
- **Área de Membros**: Alunos, módulos, progresso
- **Eventos**: Ingressos e participantes
- **Negociação**: Parcelamentos personalizados

### 📡 Webhooks Inteligentes
3 modos de operação:
- **Standard**: Todos eventos em uma saída
- **Smart**: Separação automática por tipo de evento
- **Super Smart**: Separação ultra-granular

## 🧪 Qualidade

- ✅ **100% testado** com 1300+ testes automatizados
- ✅ **100% da API** Hotmart implementada
- ✅ **Zero bugs críticos** em produção
- 🇧🇷 **Localização completa** para Brasil

## 🤝 Contribuindo

Contribuições são bem-vindas! Por favor, abra uma issue primeiro para discutir mudanças.

## 📄 Licença

Este projeto está sob a licença MIT - veja [LICENSE](LICENSE) para detalhes.

---

Feito com ❤️ por [Thales Laray](https://github.com/thaleslaray)