#!/bin/bash

# Script para criar releases incrementais 0.7.x
# Distribuindo 68 commits em várias versões

echo "🚀 Iniciando criação de releases incrementais..."

# Cores para output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Verificar se estamos no main
CURRENT_BRANCH=$(git branch --show-current)
if [ "$CURRENT_BRANCH" != "main" ]; then
    echo -e "${YELLOW}⚠️  Você precisa estar no branch main para executar este script${NC}"
    echo "Branch atual: $CURRENT_BRANCH"
    exit 1
fi

# Função para criar release
create_release() {
    VERSION=$1
    COMMIT=$2
    DATE=$3
    TITLE=$4
    
    echo -e "\n${BLUE}📦 Criando Release $VERSION - $TITLE${NC}"
    
    # Checkout no commit específico
    git checkout $COMMIT --quiet
    
    # Atualizar version no package.json
    npm version $VERSION --no-git-tag-version --allow-same-version
    
    # Gerar CHANGELOG para esta versão
    echo -e "${GREEN}📝 Gerando CHANGELOG...${NC}"
    npx standard-version --release-as $VERSION --skip.commit --skip.tag
    
    # Criar commit do CHANGELOG
    git add CHANGELOG.md package.json package-lock.json
    GIT_COMMITTER_DATE="$DATE" git commit -m "chore(release): $VERSION - $TITLE" --date="$DATE"
    
    # Criar tag com data específica
    GIT_COMMITTER_DATE="$DATE" git tag -a v$VERSION -m "Release $VERSION - $TITLE" --date="$DATE"
    
    echo -e "${GREEN}✅ Release $VERSION criada com sucesso!${NC}"
}

# Confirmar com usuário
echo -e "${YELLOW}Este script irá criar 6 releases (0.7.0 até 0.7.5)${NC}"
echo "Certifique-se de que:"
echo "1. Você está no branch main atualizado"
echo "2. Não há mudanças não commitadas"
echo ""
read -p "Deseja continuar? (y/n) " -n 1 -r
echo ""
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "Operação cancelada"
    exit 1
fi

# Salvar estado atual
ORIGINAL_COMMIT=$(git rev-parse HEAD)

# Release 0.7.0 - AI Compatibility (12 commits)
create_release "0.7.0" "3ea7cdc" "2025-06-01 10:00:00" "Compatibilidade com AI Agents"

# Release 0.7.1 - Padrão 3 Níveis Parte 1 (10 commits)
create_release "0.7.1" "47edb10" "2025-06-05 14:00:00" "Padrão 3 Níveis - Assinaturas e Vendas"

# Release 0.7.2 - Padrão 3 Níveis Parte 2 (8 commits)
create_release "0.7.2" "2902254" "2025-06-08 11:00:00" "Padrão 3 Níveis - Club, Tickets e Produtos"

# Release 0.7.3 - Períodos Inteligentes (10 commits)
create_release "0.7.3" "ece6a63" "2025-06-10 15:00:00" "Sistema de Períodos Inteligentes"

# Release 0.7.4 - Correções UX (20 commits)
create_release "0.7.4" "78e6908" "2025-06-11 09:00:00" "Correções e Melhorias de UX"

# Release 0.7.5 - Testes e Docs (8 commits)
create_release "0.7.5" "2c15070" "2025-06-12 16:00:00" "Testes, Documentação e Checklist"

# Voltar para o commit original
git checkout $ORIGINAL_COMMIT --quiet

echo -e "\n${GREEN}🎉 Todas as releases foram criadas com sucesso!${NC}"
echo -e "${BLUE}📋 Releases criadas:${NC}"
echo "  - v0.7.0: AI Compatibility"
echo "  - v0.7.1: Padrão 3 Níveis (Parte 1)"
echo "  - v0.7.2: Padrão 3 Níveis (Parte 2)"
echo "  - v0.7.3: Períodos Inteligentes"
echo "  - v0.7.4: Correções UX"
echo "  - v0.7.5: Testes e Documentação"

echo -e "\n${YELLOW}🚀 Próximos passos:${NC}"
echo "1. Revisar o CHANGELOG.md gerado"
echo "2. Fazer push das tags: git push origin --tags"
echo "3. Criar release 0.8.0 final"
echo "4. Publicar no NPM com a versão 0.8.0"

echo -e "\n${BLUE}📦 Para criar a release final 0.8.0:${NC}"
echo "npm version 0.8.0"
echo "npm publish"
echo "git push origin main --tags"