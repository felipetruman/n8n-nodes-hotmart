#\!/bin/bash

# 🔥 MODO FUCKING DEBUG EXTREMO DO N8N 🔥

RED='\033[0;31m'
YELLOW='\033[1;33m'
GREEN='\033[0;32m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
CYAN='\033[0;36m'
NC='\033[0m'

clear

echo -e "${RED}🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥${NC}"
echo -e "${RED}🔥     FUCKING DEBUG MODE - LEVEL: INSANE     🔥${NC}"
echo -e "${RED}🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥${NC}"
echo ""
echo -e "${YELLOW}⚠️  ATENÇÃO: Isso vai gerar TONELADAS de logs\!${NC}"
echo -e "${YELLOW}⚠️  Seu terminal vai parecer a Matrix\!${NC}"
echo ""

# TODAS as variáveis de debug possíveis
export LOG_LEVEL=trace                # Mais verboso que verbose\!
export N8N_LOG_LEVEL=trace           
export DEBUG=*                        # Debug de ABSOLUTAMENTE TUDO
export NODE_ENV=development          
export N8N_DIAGNOSTICS_ENABLED=true  
export N8N_DIAGNOSTICS_VERBOSE=true
export N8N_LOG_OUTPUT=console
export N8N_LOG_FILE_LOCATION=~/.n8n/logs/

# Debug específico de componentes
export N8N_WEBHOOK_DEBUG=true
export N8N_WORKFLOW_DEBUG=true
export N8N_EXECUTION_DEBUG=true
export N8N_BINARY_DATA_DEBUG=true
export N8N_REDIS_DEBUG=true
export N8N_DATABASE_DEBUG=true
export N8N_CREDENTIAL_DEBUG=true
export N8N_AUTH_DEBUG=true

# Debug de transporte HTTP
export NODE_DEBUG=http,https,net,tls
export NODE_TLS_REJECT_UNAUTHORIZED=0

# Debug de módulos específicos
export DEBUG_FD=1
export DEBUG_COLORS=1
export DEBUG_DEPTH=10
export DEBUG_SHOW_HIDDEN=true

# Configurações extremas
export N8N_PUSH_BACKEND=websocket
export N8N_EXECUTION_MODE=regular
export N8N_EXECUTION_PROCESS=main
export N8N_CONCURRENCY_LIMIT=1

echo -e "${PURPLE}🔧 Configurações Ativadas:${NC}"
echo -e "${CYAN}┌─────────────────────────────────────────────┐${NC}"
echo -e "${CYAN}│${NC} ${GREEN}✓${NC} LOG_LEVEL: ${RED}TRACE${NC} (máximo possível)"
echo -e "${CYAN}│${NC} ${GREEN}✓${NC} DEBUG: ${RED}*${NC} (debug de TUDO)"
echo -e "${CYAN}│${NC} ${GREEN}✓${NC} NODE_DEBUG: ${RED}http,https,net,tls${NC}"
echo -e "${CYAN}│${NC} ${GREEN}✓${NC} Webhook Debug: ${RED}ENABLED${NC}"
echo -e "${CYAN}│${NC} ${GREEN}✓${NC} Workflow Debug: ${RED}ENABLED${NC}"
echo -e "${CYAN}│${NC} ${GREEN}✓${NC} Execution Debug: ${RED}ENABLED${NC}"
echo -e "${CYAN}│${NC} ${GREEN}✓${NC} Database Debug: ${RED}ENABLED${NC}"
echo -e "${CYAN}│${NC} ${GREEN}✓${NC} HTTP Debug: ${RED}ENABLED${NC}"
echo -e "${CYAN}└─────────────────────────────────────────────┘${NC}"
echo ""

echo -e "${BLUE}📊 Logs serão salvos em:${NC}"
echo -e "   • Console: ${GREEN}Tempo real aqui${NC}"
echo -e "   • Arquivo: ${GREEN}~/.n8n/logs/n8n.log${NC}"
echo -e "   • Debug: ${GREEN}~/.n8n/logs/debug.log${NC}"
echo ""

echo -e "${YELLOW}🎯 Comandos úteis:${NC}"
echo -e "   • Filtrar webhooks: ${GREEN}| grep -i webhook${NC}"
echo -e "   • Filtrar erros: ${GREEN}| grep -i error${NC}"
echo -e "   • Salvar tudo: ${GREEN}> fucking-debug.log 2>&1${NC}"
echo ""

# Criar diretórios necessários
mkdir -p ~/.n8n/logs

echo -e "${RED}🚀 INICIANDO N8N EM MODO FUCKING DEBUG...${NC}"
echo -e "${RED}🛑 Para parar: CTRL+C${NC}"
echo ""
sleep 2

# Iniciar com timestamps coloridos
n8n start 2>&1 | while IFS= read -r line; do
    timestamp=$(date '+%H:%M:%S.%3N')
    
    # Colorir baseado no conteúdo
    if [[ "$line" =~ error|ERROR|Error ]]; then
        echo -e "${RED}[$timestamp]${NC} ${RED}$line${NC}"
    elif [[ "$line" =~ warn|WARN|Warning ]]; then
        echo -e "${YELLOW}[$timestamp]${NC} ${YELLOW}$line${NC}"
    elif [[ "$line" =~ debug|DEBUG|Debug ]]; then
        echo -e "${PURPLE}[$timestamp]${NC} ${PURPLE}$line${NC}"
    elif [[ "$line" =~ webhook|WEBHOOK|Webhook ]]; then
        echo -e "${CYAN}[$timestamp]${NC} ${CYAN}$line${NC}"
    elif [[ "$line" =~ info|INFO|Info ]]; then
        echo -e "${GREEN}[$timestamp]${NC} $line"
    else
        echo -e "${BLUE}[$timestamp]${NC} $line"
    fi
done
