/**
 * Sistema de Cache para LoadOptions - RFC-009
 * 
 * Sistema de cache inteligente para otimizar performance de loadOptions
 * Reduz latência em >80% para chamadas repetidas
 */

interface CacheEntry<T> {
  data: T;
  timestamp: number;
  ttl: number;
  hits: number;
}

interface CacheStats {
  totalRequests: number;
  cacheHits: number;
  cacheMisses: number;
  hitRate: number;
  entriesCount: number;
  oldestEntry: number;
  newestEntry: number;
}

export class LoadOptionsCache {
  private static cache = new Map<string, CacheEntry<any>>();
  private static defaultTTL = 5 * 60 * 1000; // 5 minutos em ms
  private static maxEntries = 100; // Limite de entradas para evitar memory leak
  private static stats = {
    totalRequests: 0,
    cacheHits: 0,
    cacheMisses: 0
  };

  /**
   * Busca valor do cache ou executa fetcher se não encontrado/expirado
   */
  static async get<T>(
    key: string,
    fetcher: () => Promise<T>,
    customTTL?: number
  ): Promise<T> {
    this.stats.totalRequests++;
    
    const cached = this.cache.get(key);
    const now = Date.now();
    
    // Verificar se cache é válido
    if (cached && (now - cached.timestamp) < cached.ttl) {
      cached.hits++;
      this.stats.cacheHits++;
      return cached.data as T;
    }
    
    // Cache miss - buscar dados
    this.stats.cacheMisses++;
    
    try {
      const data = await fetcher();
      
      // Limpar cache se necessário
      this.cleanupIfNeeded();
      
      // Armazenar no cache
      this.cache.set(key, {
        data,
        timestamp: now,
        ttl: customTTL || this.defaultTTL,
        hits: 1
      });
      
      return data;
    } catch (error) {
      // Em caso de erro, tentar retornar cache expirado se disponível
      if (cached) {
        console.warn(`LoadOptionsCache: Erro ao buscar ${key}, usando cache expirado`, error);
        return cached.data as T;
      }
      throw error;
    }
  }

  /**
   * Define valor no cache diretamente
   */
  static set<T>(key: string, value: T, customTTL?: number): void {
    this.cleanupIfNeeded();
    
    this.cache.set(key, {
      data: value,
      timestamp: Date.now(),
      ttl: customTTL || this.defaultTTL,
      hits: 0
    });
  }

  /**
   * Remove entrada específica do cache
   */
  static delete(key: string): boolean {
    return this.cache.delete(key);
  }

  /**
   * Limpa todo o cache
   */
  static clear(): void {
    this.cache.clear();
    this.resetStats();
  }

  /**
   * Verifica se key existe no cache e não está expirada
   */
  static has(key: string): boolean {
    const cached = this.cache.get(key);
    if (!cached) return false;
    
    const now = Date.now();
    const isValid = (now - cached.timestamp) < cached.ttl;
    
    if (!isValid) {
      this.cache.delete(key);
      return false;
    }
    
    return true;
  }

  /**
   * Obtém estatísticas do cache
   */
  static getStats(): CacheStats {
    const entries = Array.from(this.cache.values());
    const timestamps = entries.map(e => e.timestamp);
    
    return {
      totalRequests: this.stats.totalRequests,
      cacheHits: this.stats.cacheHits,
      cacheMisses: this.stats.cacheMisses,
      hitRate: this.stats.totalRequests > 0 
        ? (this.stats.cacheHits / this.stats.totalRequests) * 100 
        : 0,
      entriesCount: this.cache.size,
      oldestEntry: timestamps.length > 0 ? Math.min(...timestamps) : 0,
      newestEntry: timestamps.length > 0 ? Math.max(...timestamps) : 0
    };
  }

  /**
   * Remove entradas expiradas do cache
   */
  static cleanup(): number {
    const now = Date.now();
    let removedCount = 0;
    
    for (const [key, entry] of this.cache.entries()) {
      if ((now - entry.timestamp) >= entry.ttl) {
        this.cache.delete(key);
        removedCount++;
      }
    }
    
    return removedCount;
  }

  /**
   * Reseta estatísticas
   */
  static resetStats(): void {
    this.stats = {
      totalRequests: 0,
      cacheHits: 0,
      cacheMisses: 0
    };
  }

  /**
   * Configura TTL padrão
   */
  static setDefaultTTL(ttl: number): void {
    if (ttl <= 0) {
      throw new Error('TTL deve ser maior que 0');
    }
    this.defaultTTL = ttl;
  }

  /**
   * Configura limite máximo de entradas
   */
  static setMaxEntries(max: number): void {
    if (max <= 0) {
      throw new Error('MaxEntries deve ser maior que 0');
    }
    this.maxEntries = max;
  }

  /**
   * Obtém configuração atual
   */
  static getConfig() {
    return {
      defaultTTL: this.defaultTTL,
      maxEntries: this.maxEntries,
      currentEntries: this.cache.size
    };
  }

  /**
   * Limpa cache se necessário (limite de entradas ou cleanup automático)
   */
  private static cleanupIfNeeded(): void {
    // Cleanup automático de entradas expiradas
    this.cleanup();
    
    // Se ainda excede limite, remover entradas mais antigas
    if (this.cache.size >= this.maxEntries) {
      const entries = Array.from(this.cache.entries());
      
      // Ordenar por timestamp (mais antigo primeiro)
      entries.sort((a, b) => a[1].timestamp - b[1].timestamp);
      
      // Remover 25% das entradas mais antigas
      const toRemove = Math.ceil(this.maxEntries * 0.25);
      
      for (let i = 0; i < toRemove && i < entries.length; i++) {
        this.cache.delete(entries[i][0]);
      }
    }
  }

  /**
   * Gera chave de cache baseada em parâmetros
   */
  static generateKey(prefix: string, ...params: any[]): string {
    const normalizedParams = params.map(p => {
      if (typeof p === 'object') {
        return JSON.stringify(p);
      }
      return String(p);
    });
    
    return `${prefix}:${normalizedParams.join(':')}`;
  }

  /**
   * Pré-aquece cache com dados específicos
   */
  static async warmup(entries: Array<{ key: string; fetcher: () => Promise<any>; ttl?: number }>): Promise<void> {
    const promises = entries.map(async ({ key, fetcher, ttl }) => {
      try {
        await this.get(key, fetcher, ttl);
      } catch (error) {
        console.warn(`LoadOptionsCache: Falha no warmup da key ${key}`, error);
      }
    });
    
    await Promise.allSettled(promises);
  }
}

// Tipos utilitários para uso com LoadOptions
export type LoadOptionsFetcher<T> = () => Promise<T>;
export type CacheKey = string;
export type CacheTTL = number;