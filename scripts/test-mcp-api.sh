#\!/bin/bash
echo "🧪 Testando nó Hotmart via API..."

# Fazer chamada para listar nós disponíveis como tools
curl -X GET http://localhost:5678/rest/nodes \
  -H "Accept: application/json" \
  | jq '.[] | select(.usableAsTool == true) | {name: .name, displayName: .displayName}'
EOF < /dev/null