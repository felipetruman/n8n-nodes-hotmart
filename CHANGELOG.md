# Changelog

Todas as mudanças notáveis deste projeto serão documentadas neste arquivo.

## [0.9.9] - 2025-07-04

### Testando
- Versão de teste para simulação de update em ambiente Docker
- Nenhuma mudança funcional, apenas teste de atualização
- Verificando comportamento de community nodes em containers

## [0.9.8] - 2025-07-03

### Corrigido
- Correções menores de estabilidade
- Ajustes internos para melhor compatibilidade

## [0.9.7] - 2025-07-03

### Melhorado
- README atualizado com informações de autoria mais visíveis
- Reconhecimento explícito do colaborador Anderson Ferreira no topo
- Links diretos para perfis profissionais de autor e colaborador

## [0.9.6] - 2025-07-03

### Adicionado
- Documentação completa em 5 novos arquivos markdown
  - `API-REFERENCE.md`: Referência completa da API (321 linhas)
  - `EXAMPLES.md`: Exemplos práticos de uso (432 linhas)
  - `INSTALLATION.md`: Guia detalhado de instalação (120 linhas)
  - `TROUBLESHOOTING.md`: Guia de solução de problemas (392 linhas)
  - `WEBHOOKS.md`: Documentação específica de webhooks (357 linhas)
- `pnpm-lock.yaml` para garantir reprodutibilidade de builds
- Script `check-readme-links.sh` para validação automática de links

### Melhorado
- README simplificado com foco em instalação via Community Nodes
- Script de instalação (`install.sh`) com debug ultra ativado automaticamente
- Estrutura do projeto otimizada (remoção de 47k+ linhas de arquivos de teste)
- Organização de documentação em pasta dedicada `docs/`

### Corrigido
- Links quebrados na documentação
- Clareza sobre uso de pnpm (desenvolvimento) vs npm (instalação)
- Referências de documentação apontando para locais corretos

## [0.9.5] - 2025-06-27

### Adicionado
- Suporte completo para AI Agents (node marcado como `usableAsTool`)
- 100% de cobertura de testes
- Documentação completa

### Melhorado
- Performance de paginação otimizada
- UX dos filtros de data com opções contextuais
- Estrutura do projeto reorganizada

### Corrigido
- Bug crítico em club/getPages com subdomain
- Imports de testes ajustados para nova estrutura

## [0.9.4] - 2025-06-26

### Corrigido
- Bug do subdomain em club/getPages que causava erro crítico

## [0.9.3] - 2025-06-25

### Adicionado
- Opções contextuais nos filtros de data
- Melhorias gerais de UX

## [0.9.0] - 2025-06-24

### Adicionado
- Implementação inicial completa da API Hotmart
- Suporte para webhooks com 3 modos de operação
- 40+ operações disponíveis
- Autenticação OAuth2

---

Para histórico completo, veja [releases no GitHub](https://github.com/thaleslaray/n8n-nodes-hotmart/releases).