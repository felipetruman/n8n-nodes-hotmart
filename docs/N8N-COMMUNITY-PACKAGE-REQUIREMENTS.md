# 📋 n8n Community Package Requirements - Checklist Completo

Este documento detalha **todos os requisitos obrigatórios** para que um pacote seja aceito na comunidade n8n, baseado na análise do scanner oficial `@n8n/scan-community-package` e documentação oficial.

## 🎯 Objetivo

Este checklist substitui o scanner oficial quando ele falha (Node.js 22+, bugs de URL, etc.) e serve como **validação definitiva** para nossos testes automatizados.

---

## 📦 1. ESTRUTURA DO PACKAGE.JSON

### 1.1 Campos Obrigatórios
```json
{
  "name": "n8n-nodes-*",              // ✅ DEVE começar com "n8n-nodes-"
  "version": "x.y.z",                 // ✅ Semantic versioning
  "description": "string",            // ✅ Descrição clara
  "keywords": [
    "n8n-community-node-package"     // ✅ OBRIGATÓRIO - keyword específica
  ],
  "license": "MIT",                   // ✅ Licença MIT (recomendada)
  "author": {                         // ✅ Informações completas do autor
    "name": "string",
    "email": "email@domain.com",
    "url": "https://..."
  },
  "repository": {                     // ✅ Repository GitHub
    "type": "git",
    "url": "git+https://github.com/..."
  },
  "homepage": "https://github.com/...", // ✅ Homepage
  "engines": {
    "node": ">=18.0.0"                // ✅ Node.js >= 18
  }
}
```

### 1.2 Seção n8n (Crítica)
```json
{
  "n8n": {
    "n8nNodesApiVersion": 1,          // ✅ DEVE ser 1
    "credentials": [                   // ✅ Array de credenciais
      "dist/credentials/File.credentials.js"
    ],
    "nodes": [                        // ✅ Array de nós
      "dist/nodes/MyNode/MyNode.node.js"
    ]
  }
}
```

### 1.3 Arquivos de Distribuição
```json
{
  "files": [                          // ✅ Arquivos incluídos no pacote
    "dist",
    "package.json"
  ],
  "main": "index.js"                  // ✅ Ponto de entrada (opcional)
}
```

---

## 🏗️ 2. ESTRUTURA DE ARQUIVOS

### 2.1 Diretório dist/ (Obrigatório)
```
dist/
├── credentials/                      // ✅ Se houver credenciais
│   └── *.credentials.js
├── nodes/                           // ✅ Nós compilados
│   └── NodeName/
│       ├── NodeName.node.js         // ✅ Arquivo principal
│       ├── NodeName.node.json       // ✅ Definição do nó
│       └── icon.svg                 // ✅ Ícone (opcional)
└── package.json                     // ✅ Copiado automaticamente
```

### 2.2 Arquivos na Raiz
```
├── package.json                     // ✅ OBRIGATÓRIO
├── LICENSE                          // ✅ Arquivo de licença
├── README.md                        // ✅ Documentação
└── dist/                           // ✅ Arquivos compilados
```

---

## 🔧 3. CONFIGURAÇÃO DOS NÓS

### 3.1 Arquivo .node.json
```json
{
  "name": "myNode",                   // ✅ Nome único
  "displayName": "My Node",           // ✅ Nome amigável
  "description": "Description",       // ✅ Descrição
  "version": 1,                       // ✅ Versão do nó
  "defaults": {
    "name": "My Node"
  },
  "inputs": ["main"],                 // ✅ Entradas
  "outputs": ["main"],                // ✅ Saídas
  "credentials": [                    // ✅ Se usar credenciais
    {
      "name": "myApi",
      "required": true
    }
  ],
  "properties": [],                   // ✅ Propriedades do nó
  "icon": "icon.svg"                  // ✅ Ícone (opcional)
}
```

### 3.2 Arquivo .node.ts/.js
```typescript
import { IExecuteFunctions } from 'n8n-workflow';

export class MyNode implements INodeType {
  description: INodeTypeDescription = {
    // ✅ Implementação completa
  };

  async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
    // ✅ Método execute obrigatório
  }
}
```

---

## 🔐 4. CREDENCIAIS (Se Aplicável)

### 4.1 Arquivo .credentials.json
```json
{
  "name": "myApi",                    // ✅ Nome único
  "displayName": "My API",            // ✅ Nome amigável  
  "documentationUrl": "https://...",  // ✅ Documentação
  "properties": [                     // ✅ Propriedades de auth
    {
      "displayName": "API Key",
      "name": "apiKey",
      "type": "string",
      "typeOptions": {
        "password": true
      },
      "default": ""
    }
  ],
  "authenticate": {                   // ✅ Configuração de auth
    "type": "generic",
    "properties": {
      "headers": {
        "Authorization": "Bearer {{$credentials.apiKey}}"
      }
    }
  },
  "test": {                          // ✅ Teste de conectividade
    "request": {
      "baseURL": "https://api.example.com",
      "url": "/test"
    }
  }
}
```

---

## 📚 5. DOCUMENTAÇÃO

### 5.1 README.md Mínimo
```markdown
# n8n-nodes-mypackage

Description of your package.

## Installation

```bash
npm install n8n-nodes-mypackage
```

## Configuration

How to configure credentials and use the nodes.

## Nodes

List of nodes included in the package.
```

### 5.2 Documentação de Credenciais
- ✅ URLs de documentação da API
- ✅ Instruções de configuração
- ✅ Exemplos de uso

---

## ⚡ 6. QUALIDADE E BUILD

### 6.1 Compilação
- ✅ **TypeScript**: Compila sem erros
- ✅ **ESLint**: 0 warnings, 0 erros
- ✅ **Build**: Gera arquivos dist/ corretos
- ✅ **Verificação**: Todos os arquivos esperados presentes

### 6.2 Testes (Recomendado)
- ✅ **Testes unitários**: Para lógica principal
- ✅ **Testes de integração**: Para APIs
- ✅ **Cobertura**: >= 80% (recomendado)

### 6.3 Dependências
- ✅ **Produção**: Apenas n8n-core e n8n-workflow
- ✅ **DevDependencies**: Ferramentas de build e teste
- ✅ **Vulnerabilidades**: Zero vulnerabilidades conhecidas

---

## 🚀 7. FUNCIONALIDADES

### 7.1 Nós (Nodes)
- ✅ **Implementação completa**: Método execute funcionando
- ✅ **Tratamento de erros**: Erros apropriados para n8n
- ✅ **Validação**: Parâmetros validados
- ✅ **Documentação**: Descriptions e hints claros

### 7.2 Triggers (Se Aplicável)
- ✅ **Polling**: Implementação correta de polling
- ✅ **Webhooks**: Configuração adequada
- ✅ **Manual**: Triggers manuais funcionando

### 7.3 Credenciais
- ✅ **Autenticação**: Funcionando corretamente
- ✅ **Teste**: Conectividade testável
- ✅ **Segurança**: Dados sensíveis protegidos

---

## 🧪 8. CHECKLIST DE VALIDAÇÃO

### 8.1 Pré-Publicação
```bash
# ✅ Build limpo
npm run build

# ✅ Testes passando
npm test

# ✅ Lint sem erros
npm run lint

# ✅ TypeCheck sem erros
npm run typecheck

# ✅ Empacotamento
npm pack
```

### 8.2 Pós-Build
```bash
# ✅ Arquivos dist/ presentes
ls -la dist/

# ✅ package.json correto
cat package.json | jq '.n8n'

# ✅ Tamanho razoável (< 50MB)
ls -lh *.tgz
```

### 8.3 Instalação Local
```bash
# ✅ Instala sem erros
npm install ./package-name-version.tgz

# ✅ Nós aparecem no n8n
# Verificar manualmente na interface
```

---

## ❌ 9. PROBLEMAS COMUNS

### 9.1 Erros de Estrutura
- ❌ **Keyword ausente**: `n8n-community-node-package` não presente
- ❌ **API Version errada**: Não é 1
- ❌ **Arquivos dist/ ausentes**: Build não executado
- ❌ **Caminhos incorretos**: Arquivos não encontrados

### 9.2 Erros de Implementação
- ❌ **Execute não implementado**: Método obrigatório ausente
- ❌ **Erros de tipo**: TypeScript com erros
- ❌ **Dependências incorretas**: Versões incompatíveis
- ❌ **Credenciais malformadas**: JSON inválido

### 9.3 Erros de Publicação
- ❌ **Nome duplicado**: Pacote já existe no npm
- ❌ **Versão incorreta**: Semantic versioning violado
- ❌ **Arquivos sensíveis**: .env ou chaves incluídas

---

## 🔍 10. FERRAMENTAS DE VALIDAÇÃO

### 10.1 Scanner Oficial (Quando Funciona)
```bash
npx @n8n/scan-community-package package-name
```

### 10.2 Validação Manual
```bash
# Estrutura de arquivos
find dist/ -name "*.js" -o -name "*.json"

# package.json válido
node -e "console.log(JSON.parse(require('fs').readFileSync('package.json')).n8n)"

# Tamanho do pacote
npm pack --dry-run
```

### 10.3 Testes Automatizados
```javascript
// Teste de estrutura de pacote
describe('Package Structure', () => {
  it('deve ter keyword obrigatória', () => {
    const pkg = require('../package.json');
    expect(pkg.keywords).toContain('n8n-community-node-package');
  });

  it('deve ter n8nNodesApiVersion = 1', () => {
    const pkg = require('../package.json');
    expect(pkg.n8n.n8nNodesApiVersion).toBe(1);
  });
});
```

---

## 📊 11. MÉTRICAS DE QUALIDADE

### 11.1 Tamanho
- ✅ **Pacote compilado**: < 10MB (recomendado)
- ✅ **Dependências**: Mínimas necessárias
- ✅ **Arquivos**: Apenas essenciais incluídos

### 11.2 Performance
- ✅ **Tempo de instalação**: < 30s
- ✅ **Tempo de load**: < 5s no n8n
- ✅ **Memória**: Uso razoável

### 11.3 Compatibilidade
- ✅ **n8n Cloud**: Funciona na nuvem
- ✅ **n8n Self-hosted**: Funciona em instalações locais
- ✅ **Node.js**: >= 18.0.0
- ✅ **Sistemas**: Linux, macOS, Windows

---

## 🎯 12. STATUS FINAL

Para um pacote ser **APROVADO** para a comunidade n8n, deve atender:

- ✅ **100% dos requisitos obrigatórios** (seções 1-5)
- ✅ **Build e qualidade** sem erros (seção 6)
- ✅ **Funcionalidades** implementadas corretamente (seção 7)
- ✅ **Validação** passando em todos os testes (seção 8)

---

## 📞 Suporte

- **Documentação oficial**: https://docs.n8n.io/integrations/community-nodes/
- **Community**: https://community.n8n.io/
- **GitHub**: https://github.com/n8n-io/n8n

---

**Versão do documento**: 1.0  
**Última atualização**: 08/06/2025  
**Baseado em**: @n8n/scan-community-package v0.1.1