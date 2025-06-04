#!/bin/bash

# Test script for Hotmart Tool AI pattern
# Verifies the AI Tool naming convention is correctly implemented

echo "🤖 Testing Hotmart Tool AI Pattern..."
echo "======================================"

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if files were renamed correctly
echo -e "\n📁 Checking file names..."
if [ -f "nodes/Hotmart/HotmartTool.node.ts" ]; then
    echo -e "${GREEN}✅ HotmartTool.node.ts exists${NC}"
else
    echo -e "${RED}❌ HotmartTool.node.ts not found${NC}"
    exit 1
fi

if [ -f "nodes/Hotmart/HotmartTool.node.json" ]; then
    echo -e "${GREEN}✅ HotmartTool.node.json exists${NC}"
else
    echo -e "${RED}❌ HotmartTool.node.json not found${NC}"
    exit 1
fi

# Check internal naming
echo -e "\n🔍 Checking internal naming..."
if grep -q '"node": "hotmartTool"' nodes/Hotmart/HotmartTool.node.json; then
    echo -e "${GREEN}✅ JSON node name is 'hotmartTool'${NC}"
else
    echo -e "${RED}❌ JSON node name is not 'hotmartTool'${NC}"
    exit 1
fi

if grep -q "name: 'hotmartTool'" nodes/Hotmart/HotmartTool.node.ts; then
    echo -e "${GREEN}✅ TypeScript name is 'hotmartTool'${NC}"
else
    echo -e "${RED}❌ TypeScript name is not 'hotmartTool'${NC}"
    exit 1
fi

# Check AI Tool specific features
echo -e "\n🎯 Checking AI Tool features..."
if grep -q "outputs: \['ai_tool'\]" nodes/Hotmart/v1/HotmartToolV1.node.ts; then
    echo -e "${GREEN}✅ Has 'ai_tool' output${NC}"
else
    echo -e "${RED}❌ Missing 'ai_tool' output${NC}"
    exit 1
fi

if grep -q '"AI"' nodes/Hotmart/HotmartTool.node.json && grep -q "categories" nodes/Hotmart/HotmartTool.node.json; then
    echo -e "${GREEN}✅ Categorized under 'AI'${NC}"
else
    echo -e "${RED}❌ Not categorized under 'AI'${NC}"
    exit 1
fi

# Check package.json
echo -e "\n📦 Checking package.json..."
if grep -q "HotmartTool.node.js" package.json; then
    echo -e "${GREEN}✅ HotmartTool registered in package.json${NC}"
else
    echo -e "${RED}❌ HotmartTool not registered in package.json${NC}"
    exit 1
fi

# Build the project
echo -e "\n🔨 Building project..."
pnpm build

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Build successful${NC}"
else
    echo -e "${RED}❌ Build failed${NC}"
    exit 1
fi

# Check if built files exist
echo -e "\n📂 Checking built files..."
if [ -f "dist/nodes/Hotmart/HotmartTool.node.js" ]; then
    echo -e "${GREEN}✅ Built JavaScript file exists${NC}"
else
    echo -e "${RED}❌ Built JavaScript file not found${NC}"
    exit 1
fi

echo -e "\n${GREEN}🎉 All tests passed! HotmartTool follows the AI Tool pattern correctly.${NC}"
echo -e "\nNext steps:"
echo -e "1. Run: ${YELLOW}./install${NC} to install in n8n"
echo -e "2. Test with an AI Agent workflow"
echo -e "3. Look for 'Hotmart Tool' in the AI > Tools category"