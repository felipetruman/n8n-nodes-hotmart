#!/bin/bash

# Limpar instalações anteriores do n8n-nodes-hotmart
echo "🧹 Limpando instalações anteriores..."
rm -rf ~/.n8n/nodes/node_modules/n8n-nodes-hotmart 2>/dev/null || true
echo "✅ Limpeza concluída"