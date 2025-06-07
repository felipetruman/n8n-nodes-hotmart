# 📋 DEVELOPMENT CHECKLIST - SEMPRE VERIFICAR!

## 🔴 ANTES DE QUALQUER MUDANÇA

### 1. Para Nova Função/Método
- [ ] Onde será criada?
- [ ] Onde será usada?
- [ ] Onde precisa ser importada?
- [ ] Onde precisa ser exportada?
- [ ] Onde precisa ser registrada?

### 2. Para Mudança em Campo/UI
- [ ] Rodar testes de estrutura ANTES
- [ ] Fazer a mudança
- [ ] Verificar se não quebrou outros lugares
- [ ] Rodar testes de estrutura DEPOIS

### 3. Para LoadOptions (Lista Dinâmica)
- [ ] Criar função em `methods/loadOptions.ts`
- [ ] Importar em `HotmartV1.node.ts`
- [ ] Registrar em `methods.loadOptions`
- [ ] Usar `loadOptionsMethod: 'nomeDaFuncao'`
- [ ] Testar se a lista carrega

## 🟡 DURANTE A IMPLEMENTAÇÃO

### Padrão 3 Níveis (all/list/manual)
```typescript
// 1. Campo de modo
{
  displayName: 'Filtrar por X',
  name: 'xMode',
  type: 'options',
  options: [
    { name: 'Todos', value: 'all' },
    { name: 'Selecionar da Lista', value: 'list' },
    { name: 'Inserir Manualmente', value: 'manual' },
  ],
}

// 2. Campo de lista (se mode === 'list')
{
  displayName: 'X',
  name: 'x',
  type: 'options',
  typeOptions: {
    loadOptionsMethod: 'getX',
  },
  displayOptions: {
    show: { xMode: ['list'] },
  },
}

// 3. Campo manual (se mode === 'manual')
{
  displayName: 'X Manual',
  name: 'xManual',
  type: 'string',
  displayOptions: {
    show: { xMode: ['manual'] },
  },
}

// 4. No execute, processar os 3 casos
if (xMode === 'list') {
  value = this.getNodeParameter('x', i) as string;
} else if (xMode === 'manual') {
  value = this.getNodeParameter('xManual', i) as string;
}
// Se xMode === 'all', não filtrar
```

### Conversão de Valores de Lista
```typescript
// SEMPRE usar String() para valores que vêm de loadOptions
if (productId) {
  queryParams.product_id = String(productId).trim();
}
```

## 🟢 DEPOIS DA IMPLEMENTAÇÃO

### Checklist Final
- [ ] `git status` - verificar todos os arquivos modificados
- [ ] Revisar cada arquivo modificado
- [ ] Procurar por TODOs ou FIXMEs
- [ ] Testar manualmente no n8n
- [ ] Fazer commit com mensagem descritiva

### Comando de Verificação
```bash
# Verificar se não esqueci de importar/exportar
grep -r "getSubscriptionProducts" nodes/

# Verificar se não deixei console.log
grep -r "console.log" nodes/

# Verificar testes quebrados
npm test
```

## 🚨 ERROS COMUNS - EVITAR!

1. **Criar função mas esquecer de exportar/importar**
   - Sempre seguir: Criar → Exportar → Importar → Registrar

2. **Mudar UI sem atualizar testes**
   - Sempre rodar: `npm run test:structure`

3. **Assumir que valor é string**
   - Sempre usar: `String(value).trim()`

4. **Esquecer displayOptions**
   - Sempre verificar quando campo deve aparecer

5. **Não testar o fluxo completo**
   - Sempre testar: Criar → Editar → Executar

## 🎯 REGRA DE OURO

**"Se eu criar algo novo, onde mais preciso tocar?"**

1. Criei função? → Import/Export/Register
2. Mudei campo? → Testes/Documentação
3. Alterei lógica? → Verificar todos os usos

## 📝 TEMPLATE DE COMMIT

```bash
# Para cada mudança significativa
git add -A
git commit -m "tipo: descrição clara do que foi feito"

# Tipos:
# feat: nova funcionalidade
# fix: correção de bug
# refactor: refatoração
# test: adição/correção de testes
# docs: documentação
```

---

**LEMBRE-SE**: É melhor gastar 2 minutos verificando do que 20 minutos corrigindo depois!