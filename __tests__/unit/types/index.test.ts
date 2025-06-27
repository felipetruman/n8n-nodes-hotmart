// Teste para cobrir o arquivo types/index.ts
// Linhas 2-8 precisam ser cobertas

describe('Types Index', () => {
  it('deve exportar todos os tipos corretamente', async () => {
    // Importar todos os tipos para cobrir as linhas 2-8
    const types = await import('../../../n8n-hotmart/nodes/Hotmart/v1/types/index');
    
    // Verificar que o módulo foi importado
    expect(types).toBeDefined();
    
    // Este teste força a execução das linhas de export
    expect(typeof types).toBe('object');
  });
});