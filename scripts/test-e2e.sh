#!/bin/bash

# 🧪 Script de Testes E2E - Completo
# 
# Este script configura e executa todos os testes E2E automaticamente

set -e

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configurações
E2E_PORT=${E2E_N8N_PORT:-5678}
E2E_TIMEOUT=${E2E_TIMEOUT:-60}
N8N_PID_FILE="/tmp/n8n-e2e.pid"

# Funções auxiliares
log_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

log_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

log_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

log_error() {
    echo -e "${RED}❌ $1${NC}"
}

# Função de cleanup
cleanup() {
    log_info "Fazendo cleanup..."
    
    if [ -f "$N8N_PID_FILE" ]; then
        local pid=$(cat "$N8N_PID_FILE")
        if kill -0 "$pid" 2>/dev/null; then
            kill "$pid"
            log_success "n8n parado (PID: $pid)"
        fi
        rm -f "$N8N_PID_FILE"
    fi
    
    # Garantir que n8n está parado
    pkill -f "n8n start" || true
    
    log_success "Cleanup concluído"
}

# Trap para cleanup automático
trap cleanup EXIT

# Verificar dependências
check_dependencies() {
    log_info "Verificando dependências..."
    
    # Verificar se n8n está instalado
    if ! command -v n8n &> /dev/null; then
        log_warning "n8n não encontrado globalmente. Instalando..."
        npm install -g n8n@latest
    fi
    
    # Verificar se projeto está compilado
    if [ ! -d "dist" ]; then
        log_warning "Projeto não compilado. Executando build..."
        pnpm build
    fi
    
    log_success "Dependências verificadas"
}

# Configurar ambiente de teste
setup_test_environment() {
    log_info "Configurando ambiente de teste..."
    
    # Criar diretório n8n temporário
    mkdir -p ~/.n8n-e2e
    export N8N_USER_FOLDER=~/.n8n-e2e
    
    # Configurar variáveis de ambiente
    export N8N_SKIP_WEBHOOK_DEREGISTRATION_SHUTDOWN=true
    export N8N_LOG_LEVEL=silent
    export N8N_DISABLE_UI=false
    export N8N_PORT=$E2E_PORT
    
    # Instalar nosso pacote no n8n de teste
    log_info "Instalando pacote no n8n de teste..."
    pnpm pack
    mkdir -p ~/.n8n-e2e/nodes
    npm install --prefix ~/.n8n-e2e/nodes ./n8n-nodes-hotmart-*.tgz
    
    log_success "Ambiente configurado"
}

# Iniciar n8n
start_n8n() {
    log_info "Iniciando n8n na porta $E2E_PORT..."
    
    # Iniciar n8n em background
    nohup n8n start > /tmp/n8n-e2e.log 2>&1 &
    echo $! > "$N8N_PID_FILE"
    
    # Aguardar n8n inicializar
    log_info "Aguardando n8n inicializar..."
    
    for i in $(seq 1 $E2E_TIMEOUT); do
        if curl -s "http://localhost:$E2E_PORT/healthz" >/dev/null 2>&1; then
            log_success "n8n iniciado com sucesso na porta $E2E_PORT!"
            return 0
        fi
        
        if [ $((i % 10)) -eq 0 ]; then
            log_info "Tentativa $i/$E2E_TIMEOUT..."
        fi
        
        sleep 1
    done
    
    log_error "n8n não iniciou em $E2E_TIMEOUT segundos"
    log_error "Logs do n8n:"
    cat /tmp/n8n-e2e.log || true
    return 1
}

# Verificar credenciais
check_credentials() {
    if [ -z "$E2E_HOTMART_CLIENT_ID" ] || [ -z "$E2E_HOTMART_CLIENT_SECRET" ]; then
        log_warning "Credenciais E2E não configuradas!"
        log_warning "Configure as variáveis:"
        log_warning "  export E2E_HOTMART_CLIENT_ID='seu-client-id'"
        log_warning "  export E2E_HOTMART_CLIENT_SECRET='seu-client-secret'"
        log_warning ""
        log_warning "Testes de API serão SKIPPED"
        export SKIP_E2E=true
    else
        log_success "Credenciais E2E configuradas"
        export SKIP_E2E=false
    fi
}

# Executar testes
run_tests() {
    log_info "Executando testes E2E..."
    
    local test_type=${1:-all}
    local exit_code=0
    
    case $test_type in
        "api")
            log_info "🧪 Executando testes de API..."
            pnpm test:e2e:api || exit_code=$?
            ;;
        "integration")
            log_info "🔗 Executando testes de integração..."
            pnpm test:e2e:integration || exit_code=$?
            ;;
        "ui")
            log_info "🎨 Executando testes de UI..."
            pnpm test:e2e:ui || exit_code=$?
            ;;
        "all"|*)
            log_info "🧪 Executando TODOS os testes E2E..."
            
            log_info "1/3 - Testes de API..."
            pnpm test:e2e:api || exit_code=$?
            
            log_info "2/3 - Testes de integração..."
            pnpm test:e2e:integration || ((exit_code+=$?))
            
            log_info "3/3 - Testes de UI..."
            pnpm test:e2e:ui || ((exit_code+=$?))
            ;;
    esac
    
    return $exit_code
}

# Mostrar resultados
show_results() {
    local exit_code=$1
    
    echo ""
    echo "📊 RESULTADOS DOS TESTES E2E:"
    echo "================================"
    
    if [ $exit_code -eq 0 ]; then
        log_success "Todos os testes E2E passaram! 🎉"
        log_success "Seu código está pronto para produção!"
    else
        log_error "Alguns testes E2E falharam!"
        log_error "Verifique os logs acima para detalhes."
    fi
    
    # Mostrar screenshots se existirem
    if [ -d "__tests__/e2e/screenshots" ] && [ "$(ls -A __tests__/e2e/screenshots 2>/dev/null)" ]; then
        echo ""
        log_info "📸 Screenshots disponíveis em:"
        ls -la __tests__/e2e/screenshots/
    fi
    
    echo ""
    return $exit_code
}

# Função principal
main() {
    echo "🧪 SISTEMA DE TESTES E2E - N8N HOTMART"
    echo "======================================="
    echo ""
    
    # Processar argumentos
    local test_type=${1:-all}
    
    if [ "$test_type" = "--help" ] || [ "$test_type" = "-h" ]; then
        echo "Uso: $0 [tipo_teste]"
        echo ""
        echo "Tipos de teste disponíveis:"
        echo "  all         - Todos os testes (padrão)"
        echo "  api         - Apenas testes de API"
        echo "  integration - Apenas testes de integração"
        echo "  ui          - Apenas testes de UI"
        echo ""
        echo "Variáveis de ambiente:"
        echo "  E2E_HOTMART_CLIENT_ID     - Client ID do sandbox Hotmart"
        echo "  E2E_HOTMART_CLIENT_SECRET - Client Secret do sandbox Hotmart"
        echo "  E2E_N8N_PORT             - Porta do n8n (padrão: 5678)"
        echo "  E2E_TIMEOUT              - Timeout de inicialização (padrão: 60s)"
        echo "  E2E_HEADLESS             - Rodar UI tests headless (padrão: true)"
        echo ""
        exit 0
    fi
    
    # Executar pipeline
    check_dependencies
    check_credentials
    setup_test_environment
    start_n8n
    
    local exit_code=0
    run_tests "$test_type" || exit_code=$?
    
    show_results $exit_code
    exit $exit_code
}

# Executar se chamado diretamente
if [ "${BASH_SOURCE[0]}" = "${0}" ]; then
    main "$@"
fi