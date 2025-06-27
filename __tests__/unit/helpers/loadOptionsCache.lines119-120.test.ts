// Teste específico para cobrir linhas 119-120 do loadOptionsCache.ts

import { LoadOptionsCache } from '../../../n8n-hotmart/nodes/Hotmart/v1/helpers/loadOptionsCache';

describe('LoadOptionsCache - Linhas 119-120', () => {
  beforeEach(() => {
    LoadOptionsCache.clear();
    LoadOptionsCache.setDefaultTTL(300000); // 5 minutos
  });

  it('deve deletar cache expirado e retornar false para cobrir linhas 119-120', async () => {
    const mockFetcher = jest.fn().mockResolvedValue(['test_data']);
    const shortTTL = 50; // 50ms

    // Adicionar item ao cache com TTL curto
    await LoadOptionsCache.get('expire_test_key', mockFetcher, shortTTL);
    
    // Verificar que está no cache inicialmente
    expect(LoadOptionsCache.has('expire_test_key')).toBe(true);
    
    // Aguardar expiração do TTL
    await new Promise(resolve => setTimeout(resolve, 60)); // 60ms > 50ms
    
    // Chamar has() para trigger das linhas 119-120
    const hasExpiredItem = LoadOptionsCache.has('expire_test_key');
    
    // Linha 119: this.cache.delete(key);
    // Linha 120: return false;
    expect(hasExpiredItem).toBe(false);
    
    // Verificar que o item foi realmente removido do cache
    expect(LoadOptionsCache.has('expire_test_key')).toBe(false);
  });

  it('deve manter cache válido quando TTL não expirou', async () => {
    const mockFetcher = jest.fn().mockResolvedValue(['valid_data']);
    const longTTL = 300000; // 5 minutos

    // Adicionar item ao cache com TTL longo
    await LoadOptionsCache.get('valid_test_key', mockFetcher, longTTL);
    
    // Verificar que está no cache e ainda é válido
    expect(LoadOptionsCache.has('valid_test_key')).toBe(true);
    
    // Aguardar um pouco, mas menos que o TTL
    await new Promise(resolve => setTimeout(resolve, 10)); // 10ms << 300000ms
    
    // Verificar que ainda está válido
    expect(LoadOptionsCache.has('valid_test_key')).toBe(true);
  });
});