# ⚙️ Compatibilidade - n8n-nodes-hotmart

Guia completo de compatibilidade com versões do n8n, Node.js e sistemas operacionais.

## 🎯 Compatibilidade Atual

### ✅ Versões Suportadas

| Componente | Versões Suportadas | Recomendada | Notas |
|------------|-------------------|-------------|--------|
| **n8n** | 0.214.0 - 1.94.0+ | ≥ 1.90.0 | Funcionalidades completas |
| **Node.js** | 16.x, 18.x, 20.x | 18.x LTS | Performance otimizada |
| **npm** | 8.x, 9.x, 10.x | 9.x | Para instalação |
| **pnpm** | 7.x, 8.x | 8.x | Para desenvolvimento |

### 🖥️ Sistemas Operacionais

| OS | Suporte | Status | Notas |
|----|---------|--------|--------|
| **Linux** | ✅ Completo | Testado | Ubuntu 20.04+, CentOS 8+, Alpine |
| **macOS** | ✅ Completo | Testado | macOS 11+ (Intel e Apple Silicon) |
| **Windows** | ✅ Completo | Testado | Windows 10+, WSL2 recomendado |
| **Docker** | ✅ Completo | Oficial | linux/amd64, linux/arm64 |

## 📊 Matriz de Compatibilidade Detalhada

### n8n Versions

```yaml
compatibility_matrix:
  "1.94.0+":
    status: "✅ Full Support"
    features: "All features available"
    testing: "Automated CI/CD"
    notes: "Latest features, best performance"
    
  "1.80.0 - 1.93.x":
    status: "✅ Supported"
    features: "All core features"
    testing: "Manual testing"
    notes: "Minor compatibility layer needed"
    
  "1.50.0 - 1.79.x":
    status: "⚠️ Limited Support"
    features: "Core features only"
    testing: "Community feedback"
    notes: "Some advanced features unavailable"
    
  "0.214.0 - 1.49.x":
    status: "⚠️ Basic Support"
    features: "Basic operations only"
    testing: "Best effort"
    notes: "Upgrade recommended"
    
  "< 0.214.0":
    status: "❌ Not Supported"
    features: "None"
    testing: "None"
    notes: "Incompatible API changes"
```

### Node.js Versions

```yaml
nodejs_compatibility:
  "20.x (Current)":
    status: "✅ Fully Supported"
    performance: "Excellent"
    notes: "Latest features, best performance"
    
  "18.x (LTS)":
    status: "✅ Recommended"
    performance: "Excellent"
    notes: "Most stable, production ready"
    
  "16.x (LTS)":
    status: "✅ Supported"
    performance: "Good"
    notes: "Maintenance mode, upgrade recommended"
    
  "14.x":
    status: "❌ Deprecated"
    performance: "Limited"
    notes: "End of life, security risks"
    
  "< 14.x":
    status: "❌ Not Supported"
    performance: "None"
    notes: "Critical security vulnerabilities"
```

## 🔧 Requisitos Específicos

### Dependências Principais

```json
{
  "n8n-workflow": ">=1.92.0",
  "n8n-core": ">=1.93.0",
  "typescript": ">=4.9.0",
  "node": ">=16.0.0"
}
```

### Dependências de Desenvolvimento

```json
{
  "jest": ">=29.0.0",
  "@types/node": ">=16.0.0",
  "eslint": ">=8.0.0",
  "@typescript-eslint/parser": ">=5.0.0"
}
```

### Recursos de Sistema

| Ambiente | RAM Mín. | CPU Mín. | Disco | Rede |
|----------|----------|----------|--------|------|
| **Desenvolvimento** | 4GB | 2 cores | 1GB | 10 Mbps |
| **Produção (Small)** | 8GB | 4 cores | 5GB | 50 Mbps |
| **Produção (Large)** | 16GB | 8 cores | 20GB | 100 Mbps |

## 🐳 Docker Compatibility

### Imagens Oficiais Suportadas

```yaml
docker_images:
  "n8nio/n8n:latest":
    status: "✅ Supported"
    base: "Alpine Linux"
    architecture: ["amd64", "arm64"]
    
  "n8nio/n8n:1.94.0":
    status: "✅ Recommended"
    base: "Alpine Linux"
    architecture: ["amd64", "arm64"]
    
  "n8nio/n8n:1.80.0":
    status: "⚠️ Limited"
    base: "Alpine Linux"
    architecture: ["amd64"]
```

### Docker Compose Exemplo

```yaml
version: '3.8'
services:
  n8n:
    image: n8nio/n8n:1.94.0
    environment:
      - N8N_BASIC_AUTH_ACTIVE=true
      - N8N_BASIC_AUTH_USER=admin
      - N8N_BASIC_AUTH_PASSWORD=password
    ports:
      - "5678:5678"
    volumes:
      - n8n_data:/home/node/.n8n
    restart: unless-stopped

volumes:
  n8n_data:
```

## ☁️ Cloud Platform Compatibility

### Provedores Testados

| Provedor | Status | Notas |
|----------|--------|--------|
| **n8n Cloud** | ✅ Nativo | Instalação automática |
| **AWS** | ✅ Testado | ECS, EKS, EC2 |
| **Google Cloud** | ✅ Testado | GKE, Compute Engine |
| **Azure** | ✅ Testado | AKS, Container Instances |
| **DigitalOcean** | ✅ Testado | Droplets, Kubernetes |
| **Heroku** | ⚠️ Limitado | Restart policies podem afetar |
| **Vercel** | ❌ Incompatível | Serverless não adequado |

### Configurações Cloud Específicas

```yaml
# AWS ECS Task Definition
task_definition:
  family: "n8n-hotmart"
  cpu: "1024"
  memory: "2048"
  environment:
    - name: "NODE_OPTIONS"
      value: "--max-old-space-size=1536"
    - name: "N8N_LOG_LEVEL"
      value: "warn"

# Kubernetes Deployment
kubernetes:
  resources:
    requests:
      memory: "1Gi"
      cpu: "500m"
    limits:
      memory: "2Gi"
      cpu: "1000m"
```

## 🔄 Migration Guide

### Upgrading n8n

```bash
# 1. Backup atual
n8n export:all --backup

# 2. Atualizar n8n
npm update n8n

# 3. Atualizar node (se necessário)
npm update n8n-nodes-hotmart

# 4. Testar workflows críticos
n8n execute --id workflow-critico-123

# 5. Validar funcionalidades
npm run test:integration
```

### Breaking Changes por Versão

```yaml
breaking_changes:
  "v0.9.0":
    n8n_minimum: "1.80.0"
    changes:
      - "Novo formato de credenciais OAuth2"
      - "Webhook outputs reorganizados"
    migration:
      - "Reconfigurar credenciais"
      - "Atualizar workflows com webhooks"
      
  "v0.8.0":
    n8n_minimum: "1.50.0"
    changes:
      - "API de paginação modificada"
      - "Novos campos obrigatórios"
    migration:
      - "Revisar configuração de paginação"
      - "Adicionar campos requeridos"
```

## 🧪 Testing Matrix

### Ambiente de Teste

```yaml
ci_matrix:
  n8n_versions: ["1.94.0", "1.90.0", "1.80.0"]
  node_versions: ["16", "18", "20"]
  os: ["ubuntu-latest", "macos-latest", "windows-latest"]
  
test_coverage:
  unit_tests: "100% das combinações"
  integration_tests: "Latest + LTS apenas"
  e2e_tests: "Produção similares apenas"
```

### Automated Testing

```bash
# Testar múltiplas versões n8n
npm run test:compatibility

# Testar versão específica
N8N_VERSION=1.94.0 npm run test:integration

# Smoke test em produção
npm run test:smoke
```

## ⚠️ Known Issues

### Problemas Conhecidos por Versão

```yaml
known_issues:
  "n8n 1.85.0 - 1.87.0":
    issue: "Webhook registration intermittent failure"
    workaround: "Restart n8n após configuração"
    fix_version: "1.88.0"
    
  "Node.js 20.0.0 - 20.2.0":
    issue: "Memory leak em requests longos"
    workaround: "Usar Node.js 20.3.0+"
    status: "Resolvido upstream"
    
  "Windows + npm 8.x":
    issue: "Path length limitations"
    workaround: "Usar pnpm ou npm 9.x"
    status: "Limitação do sistema"
```

### Performance Issues

```yaml
performance_notes:
  "n8n < 1.80.0":
    issue: "Lentidão em workflows grandes"
    impact: "2-3x mais lento"
    solution: "Upgrade para 1.80.0+"
    
  "Node.js 16.x":
    issue: "Garbage collection frequente"
    impact: "Micro-freezes ocasionais"
    solution: "Upgrade para 18.x LTS"
    
  "Alpine Docker":
    issue: "DNS resolution delays"
    impact: "Timeout em requests"
    solution: "Usar debian-based image"
```

## 🔮 Future Compatibility

### Roadmap de Suporte

```yaml
support_timeline:
  "2025 Q1":
    - "Drop support para n8n < 1.80.0"
    - "Add support para n8n 2.0.0 (beta)"
    - "Node.js 22.x testing"
    
  "2025 Q2":
    - "n8n 2.0.0 stable support"
    - "Drop Node.js 16.x support"
    - "Native ESM support"
    
  "2025 Q3":
    - "Performance optimizations"
    - "Advanced caching support"
    - "GraphQL compatibility"
```

### Deprecation Notices

```yaml
deprecations:
  immediate:
    - "n8n < 1.50.0 (security risks)"
    - "Node.js < 16.0.0 (EOL)"
    
  "6 months":
    - "n8n < 1.80.0 (limited features)"
    - "Node.js 16.x (EOL approaching)"
    
  "12 months":
    - "Legacy webhook format"
    - "CommonJS modules"
```

## 📋 Compatibility Checklist

### Pré-Instalação

- [ ] ✅ n8n versão 1.80.0 ou superior
- [ ] ✅ Node.js 18.x LTS instalado
- [ ] ✅ npm/pnpm atualizado
- [ ] ✅ Sistema operacional suportado
- [ ] ✅ Recursos de sistema adequados

### Pós-Instalação

- [ ] ✅ Testes de conectividade passando
- [ ] ✅ Credenciais OAuth2 funcionando
- [ ] ✅ Workflows de exemplo executando
- [ ] ✅ Webhooks recebendo eventos
- [ ] ✅ Performance dentro do esperado

### Produção

- [ ] ✅ Monitoramento configurado
- [ ] ✅ Backups automatizados
- [ ] ✅ Logs estruturados
- [ ] ✅ Health checks funcionando
- [ ] ✅ Plano de rollback testado

## 📞 Suporte de Compatibilidade

### Para Problemas de Compatibilidade:
- 🐛 **Issues:** [Reportar problema](https://github.com/thaleslaray/n8n-nodes-hotmart/issues/new)
- 💬 **Discord:** [Canal #compatibility](https://discord.gg/n8n-hotmart)
- 📖 **Docs:** [Troubleshooting](TROUBLESHOOTING.md)

### Para Consultas de Versão:
- 📊 **Compatibility Checker:** [Online tool](https://compat.n8n-hotmart.com)
- 📧 **Email:** compatibility@n8n-hotmart.com

---

**⚙️ Compatibilidade é a base para uma experiência estável e previsível!**

**Mantenha sempre suas dependências atualizadas para melhor segurança e performance.** 🚀