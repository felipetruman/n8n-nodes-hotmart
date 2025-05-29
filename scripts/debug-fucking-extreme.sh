#!/bin/bash

echo "🔥 INICIANDO N8N NO MODO FUCKING DEBUG EXTREMO! 🔥"
echo "⚠️  VAI GERAR MUITOS LOGS - PREPARE-SE!"
echo ""

# Matar qualquer instância do n8n rodando
echo "🔪 Matando qualquer n8n que esteja rodando..."
pkill -f n8n 2>/dev/null || true
sleep 2

# Verificar se ainda tem algum processo teimoso
if pgrep -f n8n > /dev/null; then
    echo "⚠️  N8n ainda está rodando, forçando kill..."
    pkill -9 -f n8n 2>/dev/null || true
    sleep 1
fi

echo "✅ N8n limpo, pronto para debug extremo!"
echo ""

# Criar diretório de logs se não existir
mkdir -p ~/.n8n/logs

# Limpar logs antigos
echo "🧹 Limpando logs antigos..."
rm -f ~/.n8n/logs/*.log

# Configurar todas as variáveis de debug possíveis
export LOG_LEVEL=trace                    # Mais verboso que verbose!
export N8N_LOG_LEVEL=trace               # Redundância para garantir
export DEBUG=*                           # Debug de TUDO
export NODE_DEBUG=http,https,net,tls    # Debug de rede Node.js
export N8N_LOG_OUTPUT=console,file       # Log no console E arquivo
export N8N_LOG_FILE_LOCATION=~/.n8n/logs/n8n-fucking-debug.log
export N8N_DIAGNOSTICS_ENABLED=true      # Diagnósticos habilitados
export N8N_PUSH_BACKEND=websocket        # Debug de websocket
export DB_LOGGING_ENABLED=true           # Log de queries SQL
export N8N_METRICS=true                  # Métricas detalhadas

# Configurações específicas de debug
export N8N_DEBUG_EXECUTIONS=true         # Debug de execuções
export N8N_DEBUG_WEBHOOKS=true           # Debug de webhooks
export N8N_DEBUG_WORKFLOW=true           # Debug de workflows
export N8N_DEBUG_NODES=true              # Debug de nós
export N8N_DEBUG_CREDENTIALS=true        # Debug de credenciais
export N8N_DEBUG_DATABASE=true           # Debug de database
export N8N_DEBUG_OAUTH=true              # Debug de OAuth

# Garantir que temos permissão de leitura no arquivo de configuração
chmod 600 ~/.n8n/config 2>/dev/null || true

echo "📝 Configurações de debug:"
echo "   LOG_LEVEL: trace"
echo "   DEBUG: * (TUDO!)"
echo "   NODE_DEBUG: http,https,net,tls"
echo "   Logs salvos em: ~/.n8n/logs/n8n-fucking-debug.log"
echo ""

# Função para colorir logs
colorize_logs() {
    while IFS= read -r line; do
        # Timestamps em amarelo
        line=$(echo "$line" | sed -E 's/([0-9]{4}-[0-9]{2}-[0-9]{2} [0-9]{2}:[0-9]{2}:[0-9]{2}\.[0-9]+)/\x1b[33m\1\x1b[0m/g')
        
        # Erros em vermelho
        if echo "$line" | grep -qiE "error|erro|exception|failed|falhou"; then
            echo -e "\033[31m$line\033[0m"
        # Warnings em amarelo
        elif echo "$line" | grep -qiE "warn|warning|aviso"; then
            echo -e "\033[33m$line\033[0m"
        # Debug em azul
        elif echo "$line" | grep -qiE "debug|trace"; then
            echo -e "\033[34m$line\033[0m"
        # Info em verde
        elif echo "$line" | grep -qiE "info|success|sucesso|ok"; then
            echo -e "\033[32m$line\033[0m"
        # Webhook em ciano
        elif echo "$line" | grep -qiE "webhook|hotmart"; then
            echo -e "\033[36m$line\033[0m"
        # OAuth em magenta
        elif echo "$line" | grep -qiE "oauth|auth|token"; then
            echo -e "\033[35m$line\033[0m"
        else
            echo "$line"
        fi
    done
}

echo "🚀 Iniciando n8n com debug EXTREMO..."
echo "   Pressione Ctrl+C para parar"
echo ""
echo "=========================================="
echo ""

# Executar n8n com pipe para colorização
n8n start 2>&1 | tee ~/.n8n/logs/n8n-fucking-debug-raw.log | colorize_logs

# Se n8n parar, mostrar últimos erros
if [ $? -ne 0 ]; then
    echo ""
    echo "❌ N8N parou com erro!"
    echo "📋 Últimos 20 logs de erro:"
    grep -iE "error|erro|exception|failed" ~/.n8n/logs/n8n-fucking-debug-raw.log | tail -20
fi