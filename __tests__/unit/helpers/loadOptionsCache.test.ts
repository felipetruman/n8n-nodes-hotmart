/**
 * Testes do Sistema LoadOptionsCache - RFC-009
 * 
 * OBJETIVO: Validar sistema de cache com performance <500ms e redução >80% latência
 */

import { LoadOptionsCache } from '../../../n8n-hotmart/nodes/Hotmart/v1/helpers/loadOptionsCache';

describe('LoadOptionsCache System', () => {
  
  beforeEach(() => {
    // Limpar cache e stats antes de cada teste
    LoadOptionsCache.clear();
    LoadOptionsCache.setDefaultTTL(300000); // 5 minutos
    LoadOptionsCache.setMaxEntries(100);
  });

  describe('Funcionalidade Básica', () => {
    test('deve buscar dados na primeira chamada', async () => {
      const mockFetcher = jest.fn().mockResolvedValue(['option1', 'option2']);
      
      const result = await LoadOptionsCache.get('test_key', mockFetcher);
      
      expect(result).toEqual(['option1', 'option2']);
      expect(mockFetcher).toHaveBeenCalledTimes(1);
    });

    test('deve usar cache na segunda chamada', async () => {
      const mockFetcher = jest.fn().mockResolvedValue(['option1', 'option2']);
      
      // Primeira chamada
      const result1 = await LoadOptionsCache.get('test_key', mockFetcher);
      
      // Segunda chamada - deve usar cache
      const result2 = await LoadOptionsCache.get('test_key', mockFetcher);
      
      expect(result1).toEqual(result2);
      expect(mockFetcher).toHaveBeenCalledTimes(1); // Fetcher chamado apenas uma vez
    });

    test('deve respeitar TTL e buscar novos dados após expiração', async () => {
      const mockFetcher = jest.fn()
        .mockResolvedValueOnce(['old_data'])
        .mockResolvedValueOnce(['new_data']);
      
      const shortTTL = 50; // 50ms
      
      // Primeira chamada
      const result1 = await LoadOptionsCache.get('test_key', mockFetcher, shortTTL);
      expect(result1).toEqual(['old_data']);
      
      // Aguardar expiração
      await new Promise(resolve => setTimeout(resolve, 60));
      
      // Segunda chamada após expiração
      const result2 = await LoadOptionsCache.get('test_key', mockFetcher, shortTTL);
      expect(result2).toEqual(['new_data']);
      expect(mockFetcher).toHaveBeenCalledTimes(2);
    });
  });

  describe('Performance Requirements', () => {
    test('cache deve responder em <10ms (muito mais rápido que <500ms)', async () => {
      const mockFetcher = jest.fn().mockResolvedValue(['cached_data']);
      
      // Pré-carregar cache
      await LoadOptionsCache.get('performance_test', mockFetcher);
      
      // Medir tempo de resposta do cache
      const startTime = performance.now();
      const result = await LoadOptionsCache.get('performance_test', mockFetcher);
      const endTime = performance.now();
      
      const responseTime = endTime - startTime;
      
      expect(responseTime).toBeLessThan(10); // Muito mais rápido que o requisito de 500ms
      expect(result).toEqual(['cached_data']);
    });

    test('primeira chamada deve ser <500ms mesmo com delay simulado', async () => {
      const mockFetcher = jest.fn().mockImplementation(async () => {
        // Simular API call de 200ms
        await new Promise(resolve => setTimeout(resolve, 200));
        return ['fresh_data'];
      });
      
      const startTime = performance.now();
      const result = await LoadOptionsCache.get('slow_api_test', mockFetcher);
      const endTime = performance.now();
      
      const responseTime = endTime - startTime;
      
      expect(responseTime).toBeLessThan(500); // Dentro do requisito
      expect(responseTime).toBeGreaterThan(190); // Confirma que esperou pelo delay
      expect(result).toEqual(['fresh_data']);
    });

    test('deve atingir >80% de redução de latência com cache', async () => {
      const apiDelay = 100; // 100ms simulando API
      const mockFetcher = jest.fn().mockImplementation(async () => {
        await new Promise(resolve => setTimeout(resolve, apiDelay));
        return ['performance_data'];
      });
      
      // Primeira chamada (sem cache)
      const start1 = performance.now();
      await LoadOptionsCache.get('latency_test', mockFetcher);
      const end1 = performance.now();
      const firstCallTime = end1 - start1;
      
      // Segunda chamada (com cache)
      const start2 = performance.now();
      await LoadOptionsCache.get('latency_test', mockFetcher);
      const end2 = performance.now();
      const secondCallTime = end2 - start2;
      
      const reduction = ((firstCallTime - secondCallTime) / firstCallTime) * 100;
      
      expect(reduction).toBeGreaterThan(80); // >80% de redução
      expect(secondCallTime).toBeLessThan(firstCallTime * 0.2); // <20% do tempo original
    });
  });

  describe('Estatísticas e Monitoramento', () => {
    test('deve rastrear estatísticas corretamente', async () => {
      const mockFetcher = jest.fn().mockResolvedValue(['stats_data']);
      
      // Realizar várias operações
      await LoadOptionsCache.get('stats1', mockFetcher); // Miss
      await LoadOptionsCache.get('stats1', mockFetcher); // Hit
      await LoadOptionsCache.get('stats2', mockFetcher); // Miss
      await LoadOptionsCache.get('stats1', mockFetcher); // Hit
      
      const stats = LoadOptionsCache.getStats();
      
      expect(stats.totalRequests).toBe(4);
      expect(stats.cacheHits).toBe(2);
      expect(stats.cacheMisses).toBe(2);
      expect(stats.hitRate).toBe(50);
      expect(stats.entriesCount).toBe(2);
    });

    test('deve calcular hit rate corretamente', async () => {
      const mockFetcher = jest.fn().mockResolvedValue(['hit_rate_data']);
      
      // 1 miss + 4 hits = 80% hit rate
      await LoadOptionsCache.get('hit_test', mockFetcher); // Miss
      await LoadOptionsCache.get('hit_test', mockFetcher); // Hit
      await LoadOptionsCache.get('hit_test', mockFetcher); // Hit
      await LoadOptionsCache.get('hit_test', mockFetcher); // Hit
      await LoadOptionsCache.get('hit_test', mockFetcher); // Hit
      
      const stats = LoadOptionsCache.getStats();
      
      expect(stats.hitRate).toBe(80);
    });
  });

  describe('Configuração e Gerenciamento', () => {
    test('deve permitir configurar TTL padrão', () => {
      const newTTL = 600000; // 10 minutos
      
      LoadOptionsCache.setDefaultTTL(newTTL);
      
      const config = LoadOptionsCache.getConfig();
      expect(config.defaultTTL).toBe(newTTL);
    });

    test('deve rejeitar TTL inválido', () => {
      expect(() => {
        LoadOptionsCache.setDefaultTTL(0);
      }).toThrow('TTL deve ser maior que 0');
      
      expect(() => {
        LoadOptionsCache.setDefaultTTL(-100);
      }).toThrow('TTL deve ser maior que 0');
    });

    test('deve permitir configurar limite de entradas', () => {
      const newLimit = 50;
      
      LoadOptionsCache.setMaxEntries(newLimit);
      
      const config = LoadOptionsCache.getConfig();
      expect(config.maxEntries).toBe(newLimit);
    });

    test('deve rejeitar limite inválido', () => {
      expect(() => {
        LoadOptionsCache.setMaxEntries(0);
      }).toThrow('MaxEntries deve ser maior que 0');
    });
  });

  describe('Funcionalidades Avançadas', () => {
    test('deve permitir definir valor diretamente', () => {
      const testData = ['direct_set_data'];
      
      LoadOptionsCache.set('direct_key', testData);
      
      expect(LoadOptionsCache.has('direct_key')).toBe(true);
    });

    test('deve permitir deletar entrada específica', async () => {
      const mockFetcher = jest.fn().mockResolvedValue(['delete_test']);
      
      await LoadOptionsCache.get('delete_key', mockFetcher);
      expect(LoadOptionsCache.has('delete_key')).toBe(true);
      
      const deleted = LoadOptionsCache.delete('delete_key');
      expect(deleted).toBe(true);
      expect(LoadOptionsCache.has('delete_key')).toBe(false);
    });

    test('deve gerar chaves de cache consistentes', () => {
      const key1 = LoadOptionsCache.generateKey('prefix', 'param1', 123);
      const key2 = LoadOptionsCache.generateKey('prefix', 'param1', 123);
      const key3 = LoadOptionsCache.generateKey('prefix', 'param1', 456);
      
      expect(key1).toBe(key2); // Mesmos parâmetros = mesma chave
      expect(key1).not.toBe(key3); // Parâmetros diferentes = chaves diferentes
    });

    test('deve lidar com objetos como parâmetros de chave', () => {
      const obj1 = { id: 123, name: 'test' };
      const obj2 = { id: 123, name: 'test' };
      const obj3 = { id: 456, name: 'other' };
      
      const key1 = LoadOptionsCache.generateKey('object', obj1);
      const key2 = LoadOptionsCache.generateKey('object', obj2);
      const key3 = LoadOptionsCache.generateKey('object', obj3);
      
      expect(key1).toBe(key2); // Objetos equivalentes = mesma chave
      expect(key1).not.toBe(key3); // Objetos diferentes = chaves diferentes
    });
  });

  describe('Limpeza e Memory Management', () => {
    test('deve limpar entradas expiradas automaticamente', async () => {
      const mockFetcher = jest.fn().mockResolvedValue(['cleanup_data']);
      const shortTTL = 50;
      
      // Adicionar entrada com TTL curto
      await LoadOptionsCache.get('expire_test', mockFetcher, shortTTL);
      expect(LoadOptionsCache.has('expire_test')).toBe(true);
      
      // Aguardar expiração
      await new Promise(resolve => setTimeout(resolve, 60));
      
      // Cleanup manual
      const removedCount = LoadOptionsCache.cleanup();
      
      expect(removedCount).toBe(1);
      expect(LoadOptionsCache.has('expire_test')).toBe(false);
    });

    test('deve limitar número de entradas para evitar memory leak', async () => {
      LoadOptionsCache.setMaxEntries(5); // Limite pequeno para teste
      
      const mockFetcher = jest.fn().mockResolvedValue(['limit_data']);
      
      // Adicionar mais entradas que o limite
      for (let i = 0; i < 10; i++) {
        await LoadOptionsCache.get(`limit_key_${i}`, mockFetcher);
        // Pequeno delay para diferenciar timestamps
        await new Promise(resolve => setTimeout(resolve, 1));
      }
      
      const config = LoadOptionsCache.getConfig();
      expect(config.currentEntries).toBeLessThanOrEqual(5);
    });
  });

  describe('Tratamento de Erros', () => {
    test('deve propagar erro se fetcher falhar e não há cache', async () => {
      const errorFetcher = jest.fn().mockRejectedValue(new Error('API Error'));
      
      await expect(
        LoadOptionsCache.get('error_key', errorFetcher)
      ).rejects.toThrow('API Error');
    });

    test('deve retornar cache expirado se fetcher falhar', async () => {
      const workingFetcher = jest.fn().mockResolvedValue(['cached_data']);
      const errorFetcher = jest.fn().mockRejectedValue(new Error('API Error'));
      
      const shortTTL = 50;
      
      // Adicionar ao cache
      await LoadOptionsCache.get('fallback_key', workingFetcher, shortTTL);
      
      // Aguardar expiração
      await new Promise(resolve => setTimeout(resolve, 60));
      
      // Tentar buscar com fetcher que falha - deve retornar cache expirado
      const result = await LoadOptionsCache.get('fallback_key', errorFetcher, shortTTL);
      
      expect(result).toEqual(['cached_data']);
    });
  });

  describe('Warmup e Pre-loading', () => {
    test('deve permitir pré-aquecer cache', async () => {
      const fetchers = [
        {
          key: 'warmup1',
          fetcher: jest.fn().mockResolvedValue(['data1'])
        },
        {
          key: 'warmup2', 
          fetcher: jest.fn().mockResolvedValue(['data2'])
        }
      ];
      
      await LoadOptionsCache.warmup(fetchers);
      
      // Verificar que dados estão em cache
      expect(LoadOptionsCache.has('warmup1')).toBe(true);
      expect(LoadOptionsCache.has('warmup2')).toBe(true);
    });

    test('warmup deve continuar mesmo se alguns fetchers falharem', async () => {
      const fetchers = [
        {
          key: 'warmup_success',
          fetcher: jest.fn().mockResolvedValue(['success_data'])
        },
        {
          key: 'warmup_error',
          fetcher: jest.fn().mockRejectedValue(new Error('Warmup Error'))
        }
      ];
      
      // Não deve lançar erro
      await expect(LoadOptionsCache.warmup(fetchers)).resolves.toBeUndefined();
      
      // Entrada bem-sucedida deve estar em cache
      expect(LoadOptionsCache.has('warmup_success')).toBe(true);
      expect(LoadOptionsCache.has('warmup_error')).toBe(false);
    });
  });
});