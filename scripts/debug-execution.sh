#!/bin/bash

# 🔍 Debug de execuções do n8n com detalhes HTTP

echo "🔥 Debug de Execuções n8n - Mostrando detalhes HTTP"
echo "=================================================="
echo ""

# Ativar logs de execução detalhados
export N8N_LOG_LEVEL=debug
export N8N_LOG_OUTPUT=console
export EXECUTIONS_DATA_SAVE_ON_ERROR=all
export EXECUTIONS_DATA_SAVE_ON_SUCCESS=all
export EXECUTIONS_DATA_SAVE_MANUAL_EXECUTIONS=true

# Logs específicos de requisições
export N8N_DIAGNOSTICS_ENABLED=true
export N8N_METRICS=true

echo "✅ Logs de execução ativados!"
echo "📍 Veja as execuções em: http://localhost:5678/executions"
echo ""
echo "💡 DICA: Após executar um workflow:"
echo "   1. Vá em Executions (menu lateral)"
echo "   2. Clique na execução"
echo "   3. Clique no nó"
echo "   4. Veja Input/Output com todos os detalhes HTTP"
echo ""

n8n start