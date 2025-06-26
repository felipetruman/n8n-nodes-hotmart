# 🔒 Segurança - n8n-nodes-hotmart

Guia completo de boas práticas de segurança para uso em produção.

## 🎯 Princípios de Segurança

### 1. **Princípio do Menor Privilégio**
- Use apenas os scopes OAuth2 necessários
- Separe credenciais por funcionalidade
- Revogue acesso quando não precisar mais

### 2. **Defesa em Profundidade**
- Múltiplas camadas de proteção
- Validação em diferentes níveis
- Monitoramento contínuo

### 3. **Zero Trust**
- Nunca confie, sempre verifique
- Autenticação e autorização obrigatórias
- Logs de auditoria completos

## 🔐 Gestão de Credenciais

### OAuth2 Seguro

```yaml
# ✅ RECOMENDADO
client_id: "app-production-2024"
client_secret: "***" # Armazenado seguramente
scopes: ["read"] # Apenas o necessário
environment: "production"

# ❌ EVITAR
client_secret: "123456" # Senha fraca
scopes: ["admin"] # Privilégios excessivos
environment: "mixed" # Ambientes misturados
```

### Rotação de Credenciais

```bash
# Cronograma recomendado
90 dias: Rotação automática de tokens
180 dias: Renovação de credenciais OAuth2
365 dias: Auditoria completa de acesso
```

### Armazenamento Seguro

```javascript
// ✅ BOM: Variáveis de ambiente
process.env.HOTMART_CLIENT_SECRET

// ✅ BOM: Sistemas de secrets (HashiCorp Vault, AWS Secrets)
await vault.read('secret/hotmart/credentials')

// ❌ RUIM: Hardcoded no código
const secret = "abc123"

// ❌ RUIM: Arquivos de configuração commitados
// config.json com secrets
```

## 🛡️ Segurança de Webhooks

### Validação de Origem

```javascript
// Validar IP de origem
const hotmartIPs = [
  '189.8.7.0/24',
  '177.54.145.0/24'
];

function isValidHotmartIP(ip) {
  return hotmartIPs.some(range => ipInRange(ip, range));
}

// Verificar User-Agent
function validateUserAgent(userAgent) {
  return userAgent === 'Hotmart Webhook';
}
```

### Assinatura de Webhook

```javascript
const crypto = require('crypto');

function validateWebhookSignature(payload, signature, secret) {
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(payload, 'utf8')
    .digest('hex');
    
  // Comparação segura para evitar timing attacks
  return crypto.timingSafeEqual(
    Buffer.from(signature, 'hex'),
    Buffer.from(expectedSignature, 'hex')
  );
}
```

### Rate Limiting

```javascript
// Implementar rate limiting rigoroso
const rateLimiter = {
  windowMs: 1 * 60 * 1000, // 1 minuto
  max: 100, // máximo 100 requests por IP
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Too many requests',
    retryAfter: '60 seconds'
  }
};
```

## 🔍 Monitoramento e Auditoria

### Logs de Segurança

```javascript
// Estrutura de log de segurança
const securityLog = {
  timestamp: new Date().toISOString(),
  level: 'SECURITY',
  event: 'webhook_received',
  source_ip: req.ip,
  user_agent: req.headers['user-agent'],
  payload_hash: crypto.createHash('sha256').update(payload).digest('hex'),
  validation_result: 'success|failed',
  risk_score: calculateRiskScore(req)
};
```

### Alertas de Segurança

```yaml
# Configurações de alerta
alertas_seguranca:
  
  webhook_suspeito:
    condicao: "IP não autorizado ou User-Agent inválido"
    prioridade: "ALTA"
    acao: "Bloquear + Notificar DevSecOps"
  
  tentativas_forca_bruta:
    condicao: ">50 tentativas falhadas em 5 minutos"
    prioridade: "CRÍTICA"
    acao: "Ban IP + Escalar para SOC"
  
  uso_anomalo:
    condicao: "Padrão de uso 3x acima da média"
    prioridade: "MÉDIA"
    acao: "Investigar + Log detalhado"
```

### Métricas de Segurança

```javascript
// Métricas para monitorar
const securityMetrics = {
  failed_auth_attempts: 0,
  invalid_webhook_sources: 0,
  rate_limit_violations: 0,
  suspicious_payload_patterns: 0,
  credential_rotation_overdue: false
};
```

## 🚨 Proteção Contra Ameaças

### 1. **Injection Attacks**

```javascript
// ✅ Sanitização de inputs
function sanitizeInput(input) {
  if (typeof input !== 'string') return '';
  
  return input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/[<>\"']/g, '')
    .trim();
}

// ✅ Validação rigorosa
function validateProductId(id) {
  const pattern = /^[a-zA-Z0-9-_]{1,50}$/;
  return pattern.test(id);
}
```

### 2. **Data Exfiltration**

```javascript
// ✅ Limitação de dados sensíveis
function sanitizeApiResponse(data) {
  const { 
    customer_document, 
    customer_phone, 
    payment_details,
    ...publicData 
  } = data;
  
  return publicData; // Remove dados sensíveis
}

// ✅ Logs sem dados sensíveis
function createAuditLog(event, data) {
  return {
    timestamp: Date.now(),
    event,
    user_id: data.user_id, // ✅ ID, não dados pessoais
    transaction_id: data.transaction_id,
    // ❌ Não incluir: email, CPF, telefone, etc.
  };
}
```

### 3. **Man-in-the-Middle**

```javascript
// ✅ HTTPS obrigatório
const httpsOnly = {
  requireHTTPS: true,
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  }
};

// ✅ Certificate pinning
const expectedCertificates = [
  'sha256/hotmart-cert-hash-here',
  'sha256/backup-cert-hash-here'
];
```

## 🛠️ Configuração Segura de Produção

### Ambiente n8n Hardening

```yaml
# docker-compose.yml - Configuração segura
version: '3.8'
services:
  n8n:
    image: n8nio/n8n:latest
    environment:
      - NODE_ENV=production
      - WEBHOOK_URL=https://seu-dominio.com
      - N8N_PROTOCOL=https
      - N8N_HOST=seu-dominio.com
      - N8N_PORT=443
      - N8N_LOG_LEVEL=warn # Reduzir logs em produção
      - N8N_SECURE_COOKIE=true
      - N8N_ENCRYPTION_KEY=${N8N_ENCRYPTION_KEY} # Chave forte
    
    # Limitar recursos
    deploy:
      resources:
        limits:
          cpus: '2'
          memory: 4G
    
    # Usuário não-root
    user: "1000:1000"
    
    # Read-only filesystem
    read_only: true
    tmpfs:
      - /tmp
      - /var/run
```

### Proxy Reverso Seguro

```nginx
# nginx.conf - Configuração segura
server {
    listen 443 ssl http2;
    server_name seu-dominio.com;
    
    # SSL/TLS Seguro
    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512;
    
    # Headers de segurança
    add_header Strict-Transport-Security "max-age=63072000; includeSubDomains; preload";
    add_header X-Content-Type-Options nosniff;
    add_header X-Frame-Options DENY;
    add_header X-XSS-Protection "1; mode=block";
    add_header Referrer-Policy "strict-origin-when-cross-origin";
    
    # Rate limiting
    limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;
    limit_req zone=api burst=20 nodelay;
    
    location / {
        proxy_pass http://n8n:5678;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

## 🔄 Compliance e Regulamentações

### LGPD (Lei Geral de Proteção de Dados)

```javascript
// ✅ Minimização de dados
const minimizedData = {
  user_id: data.buyer.id, // ✅ Identifier necessário
  purchase_value: data.purchase.price.value, // ✅ Necessário para análise
  product_id: data.product.id, // ✅ Necessário para operação
  // ❌ Não coletamos: CPF, endereço completo, telefone
};

// ✅ Anonimização
function anonymizeData(data) {
  return {
    ...data,
    buyer: {
      id: hashUserId(data.buyer.id), // Hash irreversível
      // Remove dados pessoais
    }
  };
}

// ✅ Retenção de dados
const dataRetentionPolicy = {
  transactional_logs: '7 anos', // Obrigatório fiscal
  analytics_data: '2 anos', // Finalidade específica
  debug_logs: '30 dias' // Apenas para troubleshooting
};
```

### SOC 2 Compliance

```yaml
# Controles SOC 2
controles:
  seguranca:
    - Autenticação multi-fator obrigatória
    - Logs de auditoria imutáveis
    - Criptografia em trânsito e repouso
    
  disponibilidade:
    - Monitoramento 24/7
    - SLA de 99.9% de uptime
    - Backup automatizado
    
  integridade:
    - Checksums de dados
    - Versionamento de configurações
    - Approval process para mudanças
```

## 📋 Checklist de Segurança

### Pré-Produção
- [ ] ✅ Credenciais rotacionadas e seguras
- [ ] ✅ HTTPS configurado com certificado válido
- [ ] ✅ Rate limiting implementado
- [ ] ✅ Logs de auditoria ativos
- [ ] ✅ Monitoramento de segurança configurado
- [ ] ✅ Validação de webhooks implementada
- [ ] ✅ Backup e recovery testados

### Operação
- [ ] ✅ Monitoramento 24/7 ativo
- [ ] ✅ Alertas de segurança funcionando
- [ ] ✅ Patches de segurança em dia
- [ ] ✅ Rotação de credenciais agendada
- [ ] ✅ Auditoria mensal de acessos
- [ ] ✅ Teste de disaster recovery

## 🚨 Resposta a Incidentes

### Plano de Resposta

```yaml
# Severidade 1: Crítica (Dados comprometidos)
resposta_critica:
  tempo_resposta: "15 minutos"
  acoes_imediatas:
    - Isolar sistemas afetados
    - Revogar credenciais comprometidas
    - Ativar modo de emergência
    - Notificar stakeholders
  
# Severidade 2: Alta (Tentativa de ataque)
resposta_alta:
  tempo_resposta: "1 hora"
  acoes:
    - Investigar origem
    - Implementar contramedidas
    - Documentar evidências
    - Ajustar regras de segurança
```

### Forensics

```javascript
// Coleta de evidências
function collectForensicData(incident) {
  return {
    timestamp: incident.timestamp,
    source_ips: incident.source_ips,
    affected_endpoints: incident.endpoints,
    payload_hashes: incident.payloads.map(p => hash(p)),
    system_state: captureSystemState(),
    network_logs: getNetworkLogs(incident.timeframe)
  };
}
```

## 💡 Dicas de Segurança

### 1. **Defense in Depth**
```
Internet → WAF → Load Balancer → API Gateway → n8n → Database
    ↓       ↓           ↓             ↓         ↓        ↓
  Firewall  DDoS     Rate Limit   OAuth2   Network    Encryption
```

### 2. **Security by Design**
- Considere segurança desde o design
- Implemente controles em cada camada
- Use princípio de falha segura

### 3. **Continuous Security**
- Monitore continuamente
- Mantenha sistemas atualizados
- Treine equipe regularmente

---

**🔒 Segurança não é feature opcional - é fundação essencial!**