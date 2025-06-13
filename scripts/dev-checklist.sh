#!/bin/bash

# Script de verificação para evitar erros comuns no desenvolvimento

echo "🔍 Executando checklist de desenvolvimento..."
echo ""

# 1. Verificar imports/exports órfãos
echo "📦 Verificando funções não exportadas/importadas..."
echo "---"

# Buscar funções export que não estão sendo importadas
for func in $(grep -h "export.*function" nodes/Hotmart/v1/methods/*.ts | sed -n 's/export.*function \([a-zA-Z0-9]*\).*/\1/p'); do
    count=$(grep -r "$func" nodes/Hotmart/v1 --include="*.ts" | grep -v "export.*function $func" | wc -l)
    if [ $count -eq 0 ]; then
        echo "⚠️  Função '$func' exportada mas não está sendo usada!"
    fi
done

echo ""
echo "🔗 Verificando loadOptions registradas..."
echo "---"

# Verificar se loadOptionsMethod tem função correspondente
for method in $(grep -r "loadOptionsMethod:" nodes/Hotmart/v1 --include="*.ts" | sed -n "s/.*loadOptionsMethod: '\([^']*\)'.*/\1/p" | sort | uniq); do
    if ! grep -q "$method" nodes/Hotmart/v1/HotmartV1.node.ts; then
        echo "❌ loadOptionsMethod '$method' não está registrado em HotmartV1.node.ts!"
    else
        echo "✅ '$method' está registrado"
    fi
done

echo ""
echo "🎯 Verificando padrão 3 níveis..."
echo "---"

# Verificar se campos Mode têm os 3 campos correspondentes
for mode in $(grep -r "name: '[a-zA-Z]*Mode'" nodes/Hotmart/v1/actions --include="*.ts" | sed -n "s/.*name: '\([^']*\)'.*/\1/p" | sort | uniq); do
    base=$(echo $mode | sed 's/Mode$//')
    file=$(grep -l "name: '$mode'" nodes/Hotmart/v1/actions --include="*.ts" | head -1)
    
    if [ -f "$file" ]; then
        # Verificar se tem campo list
        if ! grep -q "name: '$base'" "$file"; then
            echo "⚠️  Falta campo lista para '$mode' em $file"
        fi
        
        # Verificar se tem campo manual
        if ! grep -q "name: '${base}Manual'" "$file"; then
            echo "⚠️  Falta campo manual para '$mode' em $file"
        fi
    fi
done

echo ""
echo "🐛 Verificando problemas comuns..."
echo "---"

# Console.log esquecidos
if grep -r "console\.log" nodes/ --include="*.ts" | grep -v "// console.log"; then
    echo "❌ console.log encontrados (remover antes do commit):"
    grep -r "console\.log" nodes/ --include="*.ts" | grep -v "// console.log"
fi

# TODOs
if grep -r "TODO\|FIXME" nodes/ --include="*.ts"; then
    echo "📝 TODOs/FIXMEs encontrados:"
fi

# Verificar .trim() sem String()
if grep -r "\.trim()" nodes/Hotmart/v1/actions --include="*.ts" | grep -v "String(" | grep -v "\.toString()"; then
    echo "⚠️  Possível .trim() sem String() (pode causar erro com loadOptions):"
fi

echo ""
echo "✨ Checklist concluído!"
echo ""
echo "💡 Dica: Sempre rode './scripts/dev-checklist.sh' antes de commitar!"