#!/bin/bash

echo "🔍 Starting n8n with AI Tool debugging enabled..."
echo "================================================"
echo ""

# Export debug environment
export LOG_LEVEL=debug
export N8N_LOG_LEVEL=debug
export DEBUG=n8n:*
export N8N_COMMUNITY_PACKAGES_ALLOW_TOOL_USAGE=true

# Create debug log file
DEBUG_LOG="debug-ai-$(date +%Y%m%d-%H%M%S).log"

echo "📝 Logging to: $DEBUG_LOG"
echo "📌 Watch for:"
echo "   - 'Loading nodes' messages"
echo "   - 'usableAsTool' references"
echo "   - 'hotmart' node loading"
echo "   - LangChain tool registration"
echo ""
echo "🚀 Starting n8n..."
echo "================================================"

# Start n8n with debug output
n8n start 2>&1 | tee "$DEBUG_LOG" | grep -E "(tool|Tool|agent|Agent|langchain|LangChain|hotmart|Hotmart|usableAsTool|Loading nodes|registerTool)"