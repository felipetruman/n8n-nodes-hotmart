# 🚀 START - Sistema AI do n8n-hotmart

## 📋 Contexto do Projeto

Este é o projeto n8n-nodes-hotmart, uma integração completa entre n8n e a API da Hotmart.

### 🎯 Objetivo Principal
Fornecer um node n8n profissional e completo para integração com a Hotmart, permitindo automação de:
- Vendas e comissões
- Assinaturas e renovações
- Produtos e cupons
- Webhooks inteligentes
- Área de membros

### 📁 Estrutura do Projeto

```
n8n-hotmart/
├── ai/                    # Sistema AI (você está aqui)
├── n8n-hotmart/          # Código do node
│   ├── nodes/            # Implementação do node
│   ├── credentials/      # Autenticação OAuth2
│   ├── __tests__/        # 1300+ testes
│   └── dist/             # Build compilado
├── docs/                 # Documentação
├── scripts/              # Scripts globais
└── template-system/      # Templates e sistemas
```

### 🔑 Princípios Fundamentais

1. **Qualidade Total**: 100% testado, 100% da API implementada
2. **Zero Bugs**: Tolerância zero para bugs em produção
3. **UX Perfeita**: Interface intuitiva e localizada
4. **Documentação Completa**: Tudo documentado e exemplificado

### 🛠️ Stack Tecnológica

- **Runtime**: Node.js 18+
- **Language**: TypeScript (strict mode)
- **Build**: Gulp + TypeScript Compiler
- **Tests**: Jest (100% coverage)
- **Lint**: ESLint + Prettier
- **Package Manager**: pnpm

### 📚 Documentos Importantes

1. **NOW.md** - Estado atual e o que está em progresso
2. **NEXT.md** - Próximos passos e roadmap
3. **MEMORY.md** - Histórico e decisões importantes
4. **../CLAUDE.md** - Diretrizes gerais do projeto

### 🚦 Como Começar

1. Leia este arquivo completamente
2. Consulte NOW.md para entender o estado atual
3. Verifique NEXT.md para próximas tarefas
4. Use MEMORY.md para contexto histórico

### ⚡ Comandos Essenciais

```bash
# Na raiz do projeto
./start.sh              # Inicia o sistema
npm run build           # Compila o node
npm run test            # Executa testes
npm run install-node    # Instala no n8n

# Sistema AI
npm run ai:init         # Inicializa AI
npm run ai:snapshot     # Salva estado
```

### 🎨 Filosofia de Desenvolvimento

- **Menos é Mais**: Código simples e direto
- **Test-First**: Escrever testes antes do código
- **User-Centric**: Pensar sempre no usuário final
- **Continuous Improvement**: Melhorar constantemente

---

**Lembre-se**: Este é um projeto de alta qualidade. Mantenha os padrões!