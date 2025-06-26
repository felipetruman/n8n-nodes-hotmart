<div align="center">

<img src="https://upload.wikimedia.org/wikipedia/commons/thumb/f/fd/Hotmart_logo.svg/1599px-Hotmart_logo.svg.png" width="150" alt="Hotmart Logo">

# 📚 Documentação Oficial - n8n-nodes-hotmart

### 🌟 Hub central para instalação, configuração, uso e desenvolvimento

[![Documentation Status](https://img.shields.io/badge/docs-up%20to%20date-brightgreen?style=for-the-badge)](README.md)
[![Version](https://img.shields.io/badge/version-0.9.5-blue?style=for-the-badge)](../CHANGELOG.md)
[![Language](https://img.shields.io/badge/language-pt--BR-green?style=for-the-badge)](README.md)

</div>

---

> [!TIP]
> Use `Ctrl+F` (ou `Cmd+F` no Mac) para buscar rapidamente qualquer termo nesta documentação!

## 🎯 Navegação Rápida

<div align="center">

| Eu quero... | Vá direto para... |
|-------------|-------------------|
| 🚀 **Instalar rapidamente** | [Instalação em 5 minutos](INSTALLATION.md) |
| ⚡ **Primeiro workflow** | [Guia de Início Rápido](QUICK-START.md) |
| 🤖 **Usar IA conversacional** | [IA Conversacional](AI-INTEGRATION.md) |
| 📊 **Ver exemplos prontos** | [12 Workflows Prontos](EXAMPLES.md) |
| 🚨 **Resolver um problema** | [Troubleshooting](TROUBLESHOOTING.md) |
| 📖 **Ver todas operações** | [API Reference](API-REFERENCE.md) |
| ❓ **Tirar dúvidas** | [FAQ](FAQ.md) |

</div>

## 🚀 Primeiros Passos

<details open>
<summary><b>📦 Instalação e Configuração</b></summary>

<table>
<tr>
<td width="33%" align="center">
<a href="INSTALLATION.md">
<img src="https://img.icons8.com/color/96/000000/installing-updates.png" width="64">
<br><br>
<b>⚡ Instalação Rápida</b>
<br>5 minutos para instalar
</a>
</td>
<td width="33%" align="center">
<a href="CREDENTIALS.md">
<img src="https://img.icons8.com/color/96/000000/key.png" width="64">
<br><br>
<b>🔑 Configurar Credenciais</b>
<br>OAuth2 e autenticação
</a>
</td>
<td width="33%" align="center">
<a href="QUICK-START.md">
<img src="https://img.icons8.com/color/96/000000/rocket.png" width="64">
<br><br>
<b>🎯 Primeiro Workflow</b>
<br>Do zero ao funcionando
</a>
</td>
</tr>
</table>

</details>

<details>
<summary><b>🤖 Recursos Principais</b></summary>

<table>
<tr>
<td width="33%" align="center">
<a href="AI-INTEGRATION.md">
<img src="https://img.icons8.com/color/96/000000/artificial-intelligence.png" width="64">
<br><br>
<b>🤖 IA Conversacional</b>
<br>Comandos em português
</a>
</td>
<td width="33%" align="center">
<a href="EXAMPLES.md">
<img src="https://img.icons8.com/color/96/000000/code.png" width="64">
<br><br>
<b>📊 Exemplos Práticos</b>
<br>12 workflows prontos
</a>
</td>
<td width="33%" align="center">
<a href="WEBHOOKS.md">
<img src="https://img.icons8.com/color/96/000000/webhook.png" width="64">
<br><br>
<b>📡 Webhooks</b>
<br>Eventos em tempo real
</a>
</td>
</tr>
</table>

</details>

## 📖 Referência Completa

### 🔌 API e Operações

<details>
<summary><b>Ver todas as operações disponíveis</b></summary>

```mermaid
graph TD
    A[API Hotmart] --> B[Vendas]
    A --> C[Assinaturas]
    A --> D[Produtos]
    A --> E[Cupons]
    A --> F[Área de Membros]
    A --> G[Eventos]
    A --> H[Negociação]
    
    B --> B1[6 operações]
    C --> C1[10 operações]
    D --> D1[1 operação]
    E --> E1[3 operações]
    F --> F1[4 operações]
    G --> G1[2 operações]
    H --> H1[1 operação]
    
    style A fill:#ff6b6b,stroke:#333,stroke-width:2px
    style B fill:#4ecdc4,stroke:#333,stroke-width:2px
    style C fill:#4ecdc4,stroke:#333,stroke-width:2px
```

- **[🔌 Referência Completa da API](API-REFERENCE.md)** - Todas as 27 operações documentadas
- **[💰 Vendas](operations/SALES.md)** - Histórico, comissões, detalhamento, participantes
- **[📋 Assinaturas](operations/SUBSCRIPTIONS.md)** - Gestão completa de recorrência
- **[🎫 Cupons](operations/COUPONS.md)** - Criar e gerenciar descontos
- **[👥 Área de Membros](operations/CLUB.md)** - Alunos, módulos e progresso
- **[🎟️ Eventos](operations/TICKETS.md)** - Ingressos e participantes

</details>

### ⚙️ Configuração Avançada

<details>
<summary><b>Recursos avançados e otimizações</b></summary>

- **[⚙️ Configuração Avançada](ADVANCED-CONFIG.md)** - Paginação, filtros e otimizações
- **[🔄 Integração MCP](MCP-INTEGRATION.md)** - Usar com ferramentas de IA externas
- **[🧪 Testes](TESTING.md)** - Como testar seus workflows
- **[🔒 Segurança](SECURITY.md)** - Boas práticas de segurança

</details>

## 🆘 Suporte e Solução de Problemas

> [!IMPORTANT]
> 90% dos problemas são resolvidos verificando credenciais e conectividade primeiro!

<table>
<tr>
<td width="25%" align="center">
<a href="FAQ.md">
<img src="https://img.icons8.com/color/96/000000/questions.png" width="48">
<br><b>❓ FAQ</b>
<br>Perguntas frequentes
</a>
</td>
<td width="25%" align="center">
<a href="TROUBLESHOOTING.md">
<img src="https://img.icons8.com/color/96/000000/maintenance.png" width="48">
<br><b>🚨 Troubleshooting</b>
<br>Resolver problemas
</a>
</td>
<td width="25%" align="center">
<a href="REPORTING-BUGS.md">
<img src="https://img.icons8.com/color/96/000000/bug.png" width="48">
<br><b>🐛 Reportar Bugs</b>
<br>Como reportar
</a>
</td>
<td width="25%" align="center">
<a href="FEATURE-REQUESTS.md">
<img src="https://img.icons8.com/color/96/000000/idea.png" width="48">
<br><b>💡 Solicitar Features</b>
<br>Sugerir melhorias
</a>
</td>
</tr>
</table>

## 👥 Comunidade e Contribuição

### 🌟 Para Usuários

<details>
<summary><b>Participe da comunidade</b></summary>

- **[💬 Discord](https://discord.gg/hotmart-n8n)** - Chat em tempo real com a comunidade
- **[📝 Fórum](https://forum.n8n.io/c/nodes/hotmart)** - Discussões e dúvidas aprofundadas  
- **[⭐ Showcase](SHOWCASE.md)** - Compartilhe seus projetos incríveis
- **[🎓 Tutoriais](TUTORIALS.md)** - Aprenda com cases reais

</details>

### 🛠️ Para Desenvolvedores

<details>
<summary><b>Contribua com o projeto</b></summary>

```mermaid
graph LR
    A[Fork] --> B[Clone]
    B --> C[Branch]
    C --> D[Develop]
    D --> E[Test]
    E --> F[PR]
    F --> G[Review]
    G --> H[Merge]
    
    style A fill:#ff6b6b,stroke:#333,stroke-width:2px
    style H fill:#96ceb4,stroke:#333,stroke-width:2px
```

- **[🛠️ Guia de Desenvolvimento](DEVELOPMENT-STANDARD.md)** - Padrões e boas práticas
- **[🧪 Cultura de Testes](TESTING-CULTURE.md)** - Como mantemos 100% de qualidade
- **[📋 Template para Novos Nós](TEMPLATE-NEW-NODE.md)** - Criar novos nós n8n
- **[🔄 Como Contribuir](../CONTRIBUTING.md)** - Processo completo de contribuição
- **[🏗️ Arquitetura](ARCHITECTURE.md)** - Estrutura técnica do projeto

</details>

## 📋 Documentos de Referência

### 📊 Status e Histórico

<table>
<tr>
<td>

**Especificações Técnicas**
- 📄 [Changelog](../CHANGELOG.md)
- 🗺️ [Roadmap](../ROADMAP.md)
- 📜 [Licença MIT](../LICENSE.md)
- 🔒 [Código de Conduta](../CODE_OF_CONDUCT.md)

</td>
<td>

**Documentos de Planejamento**
- 📋 [PRDs Ativos](PRDs/)
- 🔬 [RFCs Ativos](RFCs/)
- 📊 [Changelog PRDs](PRD-CHANGELOG.md)
- 📈 [Changelog RFCs](RFC-CHANGELOG.md)

</td>
</tr>
</table>

### ✅ Requisitos e Compatibilidade

> [!NOTE]
> Compatível com n8n **0.214.0** até **1.94.0+**

- **[✅ Checklist da Comunidade](COMMUNITY-PACKAGE-CHECKLIST.md)** - Padrões n8n community
- **[📦 Requisitos Técnicos](N8N-COMMUNITY-PACKAGE-REQUIREMENTS.md)** - Especificações detalhadas
- **[🔧 Compatibilidade](COMPATIBILITY.md)** - Versões suportadas

## 📈 Métricas e Estatísticas

<div align="center">

| Métrica | Valor | Status |
|---------|-------|--------|
| **Cobertura de Testes** | 100% | ✅ Excelente |
| **Testes Automatizados** | 1321 | ✅ Robusto |
| **Operações da API** | 27 | ✅ Completo |
| **Tipos de Webhooks** | 18 | ✅ Todos suportados |
| **Tempo de Instalação** | ~5 min | ⚡ Rápido |
| **Documentação** | 100% | 📚 Completa |

</div>

## 🚀 Comece Agora!

<div align="center">

### **Escolha seu caminho:**

<table>
<tr>
<td align="center" width="33%">
<h3>🎯 Usuário Novo</h3>
<a href="INSTALLATION.md">
<img src="https://img.icons8.com/color/96/000000/new.png" width="64">
<br><br>
<b>Começar do Zero</b>
</a>
<br><br>
Instalação → Credenciais → Primeiro Workflow
</td>
<td align="center" width="33%">
<h3>🚀 Usuário Avançado</h3>
<a href="AI-INTEGRATION.md">
<img src="https://img.icons8.com/color/96/000000/brain.png" width="64">
<br><br>
<b>Explorar IA</b>
</a>
<br><br>
IA Conversacional → MCP → Automações
</td>
<td align="center" width="33%">
<h3>🛠️ Desenvolvedor</h3>
<a href="DEVELOPMENT-STANDARD.md">
<img src="https://img.icons8.com/color/96/000000/developer.png" width="64">
<br><br>
<b>Contribuir</b>
</a>
<br><br>
Fork → Develop → Test → PR
</td>
</tr>
</table>

</div>

---

<div align="center">

**💫 Última atualização:** v0.9.5 | **📅 Data:** 26/06/2025

[⬆️ Voltar ao Topo](#-documentação-oficial---n8n-nodes-hotmart) • 
[🏠 Ir para README Principal](../README.md) • 
[⭐ Dar uma Estrela](https://github.com/thaleslaray/n8n-nodes-hotmart)

</div>