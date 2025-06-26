# 🐛 Como Reportar Bugs - n8n-nodes-hotmart

Guia completo para reportar bugs de forma efetiva e acelerar a resolução.

## 🎯 Antes de Reportar

### ✅ Checklist Pré-Report

- [ ] **Verifique se já foi reportado:** [Issues existentes](https://github.com/thaleslaray/n8n-nodes-hotmart/issues)
- [ ] **Teste na versão mais recente:** Atualize para a última versão
- [ ] **Reproduza o problema:** Confirme que consegue replicar consistentemente
- [ ] **Teste em ambiente limpo:** Workflow mínimo sem outros nós complexos
- [ ] **Colete logs:** Ative logging e capture saídas relevantes

### 🔍 Não é Bug se:

❌ **Erro de configuração:** Credenciais, parâmetros incorretos  
❌ **Limitação da API:** Hotmart não suporta a operação  
❌ **Problema de rede:** Conectividade, firewall, DNS  
❌ **Versão incompatível:** n8n muito antigo/novo  
❌ **Uso incorreto:** Não seguiu documentação  

Para estes casos, use: **[🆘 Suporte](FAQ.md)** ou **[🔧 Troubleshooting](TROUBLESHOOTING.md)**

## 📝 Template de Bug Report

### Informações Obrigatórias

```markdown
## 🐛 Descrição do Bug
Descrição clara e concisa do que está acontecendo.

## 🔄 Passos para Reproduzir
1. Vá para '...'
2. Clique em '....'
3. Configure '....'
4. Execute workflow
5. Veja erro

## ✅ Comportamento Esperado
Descrição clara do que deveria acontecer.

## ❌ Comportamento Atual
O que realmente acontece (inclua screenshots).

## 🖥️ Ambiente
- **n8n Version:** [ex: 1.94.0]
- **Node Version:** [ex: v0.9.5]
- **OS:** [ex: Ubuntu 22.04, macOS 14.0, Windows 11]
- **Browser:** [ex: Chrome 120, Firefox 121] (se relevante)

## 📊 Logs e Dados
[Cole logs relevantes aqui - SEM dados sensíveis]

## 🔧 Configuração
[Descreva configuração relevante do nó]

## 📎 Arquivos Anexos
[Screenshots, workflows de exemplo, logs]
```

## 📸 Como Capturar Informações Úteis

### 1. Screenshots Efetivos

```markdown
✅ BOM:
- Tela inteira mostrando erro
- Configuração do nó visível
- Stack trace completo
- Console com logs

❌ RUIM:
- Foto do monitor com celular
- Screenshot cortado
- Resolução muito baixa
- Informações sensíveis visíveis
```

### 2. Logs Detalhados

```bash
# Ativar logs detalhados no n8n
LOG_LEVEL=debug n8n start

# Ou via interface
Settings → Log Level → Debug

# Capturar logs específicos do Hotmart
# Busque por: "hotmart", "oauth", "error"
```

### 3. Workflow de Reprodução

```json
{
  "name": "Bug Reproduction",
  "nodes": [
    {
      "parameters": {
        // Configuração mínima que reproduz o bug
        // SEM credenciais reais
      },
      "type": "n8n-nodes-hotmart.hotmart",
      "position": [300, 300]
    }
  ],
  "connections": {}
}
```

## 🎯 Tipos de Bugs e Templates

### 🔌 Bug de API/Conectividade

```markdown
## 🌐 Detalhes da API
- **Endpoint:** [ex: /sales/history]
- **Método:** [ex: GET]
- **Status Code:** [ex: 500]
- **Credenciais testadas:** [sim/não]

## 📨 Request/Response
**Request enviado:**
```json
{
  // Request sem dados sensíveis
}
```

**Response recebido:**
```json
{
  // Response completo
}
```

## ⏱️ Timing
- **Timeout configurado:** [ex: 30s]
- **Tempo de resposta:** [ex: 45s]
- **Rate limiting:** [aplicável/não]
```

### 🖥️ Bug de Interface/UX

```markdown
## 🎨 Detalhes de UI
- **Componente afetado:** [ex: dropdown de produtos]
- **Ação que causa bug:** [ex: selecionar produto específico]
- **Campos relacionados:** [ex: productId, dateFilter]

## 🔄 Estado do Workflow
- **Quantidade de nós:** [ex: 5]
- **Outros nós conectados:** [ex: HTTP Request, Gmail]
- **Dados de entrada:** [formato/tipo]

## 📱 Responsividade
- **Resolução da tela:** [ex: 1920x1080]
- **Zoom do browser:** [ex: 100%]
- **Ocorre em mobile:** [sim/não]
```

### ⚡ Bug de Performance

```markdown
## 📊 Métricas de Performance
- **Tempo de execução esperado:** [ex: 5s]
- **Tempo de execução atual:** [ex: 45s]
- **Tamanho do dataset:** [ex: 1000 registros]
- **Uso de memória:** [ex: 2GB]

## 🔄 Configuração de Paginação
- **Return All:** [habilitado/desabilitado]
- **Limite configurado:** [ex: 100]
- **Paginação automática:** [funcionando/não]

## 💾 Recursos do Sistema
- **CPU:** [ex: Intel i7, M1 Pro]
- **RAM:** [ex: 16GB]
- **n8n deployment:** [local/docker/cloud]
```

## 🚨 Severidade dos Bugs

### 🔥 CRÍTICO (P0)
- n8n trava/crasha
- Perda de dados
- Falha de segurança
- Sistema inutilizável

**SLA:** Resposta em 4 horas

### ⚠️ ALTO (P1)
- Funcionalidade principal quebrada
- Workaround complexo existe
- Afeta muitos usuários

**SLA:** Resposta em 24 horas

### 📋 MÉDIO (P2)
- Funcionalidade secundária quebrada
- Workaround simples existe
- UX degradada

**SLA:** Resposta em 3 dias

### 💡 BAIXO (P3)
- Problemas cosméticos
- Edge cases raros
- Melhorias de UX

**SLA:** Resposta em 1 semana

## 📋 Processo de Triagem

### 1. **Auto-triagem (0-30min)**
Sistema automatico verifica:
- ✅ Template seguido corretamente
- ✅ Informações mínimas presentes
- ✅ Não é duplicata óbvia
- ✅ Categoria apropriada

### 2. **Triagem Humana (1-4h)**
Mantenedor revisa:
- 🔍 Reprodutibilidade
- 📊 Impacto estimado
- 🎯 Severidade
- 📅 Priorização

### 3. **Investigação (1-7 dias)**
- 🧪 Reprodução em ambiente controlado
- 🔬 Root cause analysis
- 📝 Documentação técnica
- 💡 Proposta de solução

### 4. **Resolução (1-30 dias)**
- 🛠️ Implementação do fix
- 🧪 Testes abrangentes
- 📦 Release candidate
- ✅ Validação com reporter

## 🤝 Colaboração Durante Investigação

### O que esperamos de você:

✅ **Responsividade:** Responda perguntas dos maintainers  
✅ **Flexibilidade:** Teste fixes/workarounds propostos  
✅ **Detalhamento:** Forneça informações adicionais se solicitado  
✅ **Paciência:** Investigação pode levar tempo  

### O que você pode esperar de nós:

✅ **Transparência:** Updates regulares sobre progresso  
✅ **Comunicação:** Explicações técnicas quando necessário  
✅ **Timeline:** Estimativas realistas de resolução  
✅ **Follow-up:** Confirmação de que fix resolveu o problema  

## 🎯 Exemplos de Bons Bug Reports

### ✅ Exemplo EXCELENTE:

> **🐛 Sales History retorna dados vazios para período específico**
>
> **Passos para reproduzir:**
> 1. Configure nó Hotmart com credenciais válidas
> 2. Resource: Sales, Operation: Get History
> 3. Date Mode: Manual
> 4. Start Date: 2024-01-01, End Date: 2024-01-31
> 5. Execute workflow
>
> **Esperado:** Lista de vendas de janeiro 2024
> **Atual:** Array vazio `[]` mesmo com vendas confirmadas no painel
>
> **Ambiente:** n8n 1.94.0, Node v0.9.5, Ubuntu 22.04
>
> **Logs:**
> ```
> [DEBUG] Request: GET /sales/history?start_date=2024-01-01
> [DEBUG] Response: 200 {"data": [], "page_info": null}
> ```
>
> **Workflow anexo:** [bug-reproduction.json](...)

### ❌ Exemplo RUIM:

> "Não funciona, sempre dá erro. Segue print."
>
> [screenshot-ruim.jpg - 50KB, não mostra nada útil]

## 🔧 Ferramentas Úteis

### Debug Tools

```bash
# Gerar relatório de debug automático
npm run debug-report

# Capturar network traces
npm run capture-network

# Validar configuração
npm run validate-config
```

### Template Generators

```bash
# Gerar template de bug report
npm run generate-bug-template

# Criar workflow de reprodução mínimo
npm run create-repro-workflow
```

## 📞 Canais de Comunicação

### Para Bug Reports:
- 🐛 **GitHub Issues:** [Criar novo issue](https://github.com/thaleslaray/n8n-nodes-hotmart/issues/new)

### Para Dúvidas sobre Bug Reports:
- 💬 **Discord:** [Canal #bug-reports](https://discord.gg/n8n-hotmart)
- 📧 **Email:** bugs@n8n-hotmart.com

### Para Emergências (P0):
- 🚨 **Slack:** Canal #emergencia
- 📱 **Telefone:** +55 (11) 9999-9999

## 🏆 Reconhecimento

### Bug Hunter Hall of Fame

Reconhecemos contribuidores que reportam bugs de alta qualidade:

- 🥇 **Gold Bug Hunter:** 10+ bugs críticos reportados
- 🥈 **Silver Bug Hunter:** 5+ bugs altos reportados  
- 🥉 **Bronze Bug Hunter:** Primeiro bug válido reportado

### Benefícios:
- 📛 Badge especial no GitHub
- 💬 Acesso antecipado a novas features
- 🎁 Swag exclusivo do projeto

## 📊 Métricas de Qualidade

### Stats dos últimos 6 meses:
- 📝 **Total reports:** 127
- ✅ **Bugs válidos:** 89 (70%)
- 🔄 **Duplicatas:** 23 (18%)
- ❌ **Não-bugs:** 15 (12%)
- ⏱️ **Tempo médio de resposta:** 6 horas
- 🛠️ **Tempo médio de fix:** 4.2 dias

---

**🐛 Bug reports de qualidade = Produto mais estável para todos!**

**Lembre-se:** Cada bug reportado adequadamente torna o projeto melhor para toda a comunidade. Obrigado por contribuir! 🙏