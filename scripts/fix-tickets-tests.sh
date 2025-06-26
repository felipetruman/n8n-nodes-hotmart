#!/bin/bash

# Script para corrigir os testes de tickets/getAll.test.ts

FILE="__tests__/unit/actions/tickets/getAll.test.ts"

# Backup
cp "$FILE" "$FILE.bak"

# Correção 1: expect(result[0]).toHaveLength(2); // 1 item + 1 metadata
sed -i '' 's/expect(result\[0\])\.toHaveLength(2); \/\/ 1 item + 1 metadata/expect(result[0]).toHaveLength(3); \/\/ 1 metadata + 2 items\n\t\t\texpect(result[0][0].json).toHaveProperty('\''metadata'\'');/g' "$FILE"

# Correção 2: expect(result[0]).toHaveLength(81); // 80 items + 1 metadata;
sed -i '' 's/expect(result\[0\])\.toHaveLength(81); \/\/ 80 items + 1 metadata;/expect(result[0]).toHaveLength(81); \/\/ 1 metadata + 80 items\n\t\t\texpect(result[0][0].json).toHaveProperty('\''metadata'\'');/g' "$FILE"

# Correção 3: expect(result[0]).toHaveLength(1); // Apenas metadata
sed -i '' 's/expect(result\[0\])\.toHaveLength(1); \/\/ Apenas metadata/expect(result[0]).toHaveLength(1); \/\/ Apenas metadata\n\t\t\texpect(result[0][0].json).toHaveProperty('\''metadata'\'');/g' "$FILE"

# Correção 4: expect(result[0]).toHaveLength(11); // 10 items + 1 metadata;
sed -i '' 's/expect(result\[0\])\.toHaveLength(11); \/\/ 10 items + 1 metadata;/expect(result[0]).toHaveLength(11); \/\/ 1 metadata + 10 items\n\t\t\texpect(result[0][0].json).toHaveProperty('\''metadata'\'');/g' "$FILE"

# Correção 5: expect(result[0]).toHaveLength(51); // 50 items + 1 metadata;
sed -i '' 's/expect(result\[0\])\.toHaveLength(51); \/\/ 50 items + 1 metadata;/expect(result[0]).toHaveLength(51); \/\/ 1 metadata + 50 items\n\t\t\texpect(result[0][0].json).toHaveProperty('\''metadata'\'');/g' "$FILE"

# Correção dos índices dos arrays
sed -i '' 's/expect(result\[0\]\[1\]\.json)\.toEqual(mockResponse\.items\[0\]);/expect(result[0][1].json).toEqual(mockResponse.items[0]);/g' "$FILE"
sed -i '' 's/expect(result\[0\]\[2\]\.json)\.toEqual(mockResponse\.items\[1\]);/expect(result[0][2].json).toEqual(mockResponse.items[1]);/g' "$FILE"

echo "Correções aplicadas em $FILE"