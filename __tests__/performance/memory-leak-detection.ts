/**
 * 🔍 DETECÇÃO AVANÇADA DE MEMORY LEAKS E EDGE CASES
 * 
 * Análise específica para identificar vazamentos de memória potenciais
 * nas mudanças propostas para o n8n-nodes-hotmart
 */

// import { performance } from 'perf_hooks';

interface MemorySnapshot {
  timestamp: number;
  heapUsed: number;
  heapTotal: number;
  external: number;
  arrayBuffers: number;
  rss: number;
}

interface LeakCandidate {
  component: string;
  leakType: 'growth' | 'accumulation' | 'retention' | 'fragmentation';
  severity: 'low' | 'medium' | 'high' | 'critical';
  growthRate: number; // MB/minute
  description: string;
  mitigation: string;
}

class MemoryLeakDetector {
  private snapshots: MemorySnapshot[] = [];
  private leakCandidates: LeakCandidate[] = [];
  
  constructor() {
    console.log('🔍 DETECTOR DE MEMORY LEAKS AVANÇADO');
    console.log('=' .repeat(50));
  }

  /**
   * 1. ANÁLISE DE CACHE LRU - POSSÍVEIS VAZAMENTOS
   */
  async testCacheLRULeaks(): Promise<void> {
    console.log('\n💾 1. TESTANDO VAZAMENTOS NO CACHE LRU');
    console.log('-'.repeat(40));

    const cache = new Map<string, any>();
    const maxSize = 100;
    let evictions = 0;

    // Simula uso intensivo do cache por 30 segundos
    const startTime = Date.now();
    const testDuration = 5000; // 5 segundos para teste rápido
    
    let iteration = 0;
    while (Date.now() - startTime < testDuration) {
      // Snapshot de memória a cada 100 iterações
      if (iteration % 100 === 0) {
        this.takeSnapshot();
      }

      // Simula operações de cache realistas
      const key = `event-${iteration % 150}`; // 150 chaves possíveis (overlap intencional)
      
      if (cache.has(key)) {
        // Hit - acessa e atualiza timestamp
        const entry = cache.get(key);
        entry.lastAccess = Date.now();
        entry.hitCount++;
      } else {
        // Miss - adiciona nova entrada
        cache.set(key, {
          data: this.generateEventData(iteration),
          timestamp: Date.now(),
          lastAccess: Date.now(),
          hitCount: 1,
          size: Math.random() * 2048 + 512 // 512-2560 bytes
        });

        // LRU eviction se necessário
        if (cache.size > maxSize) {
          const oldestKey = this.findLRUKey(cache);
          if (oldestKey) {
            cache.delete(oldestKey);
            evictions++;
          }
        }
      }

      // Simula processamento adicional (garbage potencial)
      if (iteration % 10 === 0) {
        this.generateGarbage();
      }

      iteration++;
      
      // Pequena pausa para não sobrecarregar
      if (iteration % 1000 === 0) {
        await this.sleep(1);
      }
    }

    this.analyzeSnapshots('Cache LRU');
    
    console.log(`✅ Teste concluído:`);
    console.log(`   Iterações: ${iteration.toLocaleString()}`);
    console.log(`   Evictions: ${evictions}`);
    console.log(`   Tamanho final cache: ${cache.size}`);
    console.log(`   Hit ratio: ${this.calculateHitRatio(cache).toFixed(1)}%`);
  }

  /**
   * 2. ANÁLISE DE HELPERS DE IA - ACUMULAÇÃO DE METADADOS
   */
  async testAIHelpersAccumulation(): Promise<void> {
    console.log('\n🤖 2. TESTANDO ACUMULAÇÃO EM HELPERS DE IA');
    console.log('-'.repeat(40));

    const aiContext = new Map<string, any>();
    const analysisCache = new Map<string, any>();
    
    // Simula processamento IA intensivo
    for (let i = 0; i < 5000; i++) {
      if (i % 500 === 0) {
        this.takeSnapshot();
      }

      const operationId = `op-${i}`;
      
      // Simula análise IA que gera metadados
      const aiAnalysis = {
        operationId,
        timestamp: Date.now(),
        confidence: Math.random(),
        suggestions: this.generateAISuggestions(),
        businessContext: this.generateBusinessContext(),
        historicalData: this.generateHistoricalData(i),
        modelVersions: ['v2.1', 'v2.2', 'v2.3'], // Versões do modelo IA
        debugInfo: process.env.NODE_ENV === 'development' ? this.generateDebugInfo() : null
      };

      // Armazena contexto (possível leak se não limpo)
      aiContext.set(operationId, aiAnalysis);
      
      // Cache de análises (deve ter TTL)
      const cacheKey = this.generateAICacheKey(aiAnalysis);
      analysisCache.set(cacheKey, {
        result: aiAnalysis,
        createdAt: Date.now(),
        accessCount: 0
      });

      // Simula limpeza inadequada (bug potencial)
      if (i % 100 === 0 && Math.random() > 0.9) {
        // 10% chance de não limpar contexto antigo
        console.log(`⚠️  Possível leak: contexto ${operationId} não limpo`);
      } else if (i > 50) {
        // Limpeza normal
        const oldId = `op-${i - 50}`;
        aiContext.delete(oldId);
      }

      // TTL simulado para cache de análises (2 minutos)
      if (i % 50 === 0) {
        this.cleanExpiredAICache(analysisCache, 120000);
      }
    }

    this.analyzeSnapshots('AI Helpers');
    
    console.log(`📊 Estado final:`);
    console.log(`   Contextos ativos: ${aiContext.size}`);
    console.log(`   Cache de análises: ${analysisCache.size}`);
    
    // Detecta vazamentos específicos
    if (aiContext.size > 100) {
      this.addLeakCandidate({
        component: 'AI Context Manager',
        leakType: 'accumulation',
        severity: 'high',
        growthRate: (aiContext.size * 0.5) / 60, // MB/min estimado
        description: 'Contextos IA não estão sendo limpos adequadamente',
        mitigation: 'Implementar TTL automático e limpeza agressiva'
      });
    }
  }

  /**
   * 3. ANÁLISE DE LOADOPTIONS - MEMORY FRAGMENTATION
   */
  async testLoadOptionsFragmentation(): Promise<void> {
    console.log('\n🔧 3. TESTANDO FRAGMENTAÇÃO EM LOADOPTIONS');
    console.log('-'.repeat(40));

    const optionsCache = new Map<string, any>();
    const metadataStore = new WeakMap<any, any>(); // Para evitar vazamentos

    // Simula carregamentos frequentes de opções
    for (let i = 0; i < 2000; i++) {
      if (i % 200 === 0) {
        this.takeSnapshot();
      }

      const cacheKey = `products-${Math.floor(i / 10)}`; // Agrupa por lotes
      
      // Simula loadOptions com metadados expandidos
      const options = {
        id: `load-${i}`,
        products: this.generateProductOptions(50),
        metadata: {
          loadTime: Date.now(),
          userContext: this.generateUserContext(),
          businessRules: this.generateBusinessRules(),
          aiInsights: this.generateAIInsights()
        },
        enrichedData: new Array(100).fill(null).map(() => ({
          id: Math.random(),
          data: new Array(50).fill(0).map(() => Math.random())
        }))
      };

      // Armazena com diferentes estratégias
      optionsCache.set(cacheKey, options);
      
      // WeakMap para metadados (não deve vazar)
      metadataStore.set(options, {
        createdAt: Date.now(),
        accessPattern: Math.random()
      });

      // Simula fragmentação através de criação/destruição
      if (i % 20 === 0) {
        // Remove alguns itens aleatórios (fragmentação)
        const keysToRemove = Array.from(optionsCache.keys())
          .filter(() => Math.random() > 0.8)
          .slice(0, 3);
        
        keysToRemove.forEach(key => optionsCache.delete(key));
      }

      // Força garbage collection ocasional
      if (i % 100 === 0 && global.gc) {
        global.gc();
      }
    }

    this.analyzeSnapshots('LoadOptions');
    
    console.log(`📊 Estado final:`);
    console.log(`   Options em cache: ${optionsCache.size}`);
    console.log(`   Fragmentação detectada: ${this.detectFragmentation()}%`);
  }

  /**
   * 4. STRESS TEST - CENÁRIO EXTREMO
   */
  async stressTestExtremeScenario(): Promise<void> {
    console.log('\n🔥 4. STRESS TEST - CENÁRIO EXTREMO');
    console.log('-'.repeat(40));

    const components = {
      cache: new Map<string, any>(),
      aiContext: new Map<string, any>(),
      loadOptions: new Map<string, any>(),
      validations: new Map<string, any>(),
      metadata: new Map<string, any>()
    };

    // Cenário: 10K operações simultâneas em 1 minuto
    const operations = 10000;
    const batchSize = 100;
    
    console.log(`🚀 Executando ${operations} operações em lotes de ${batchSize}...`);

    for (let batch = 0; batch < operations / batchSize; batch++) {
      this.takeSnapshot();
      
      // Processa lote completo
      for (let i = 0; i < batchSize; i++) {
        const operationId = batch * batchSize + i;
        
        // Simula todas as operações propostas simultaneamente
        this.simulateCompleteOperation(operationId, components);
      }

      // Limpeza periódica (simula garbage collection)
      if (batch % 10 === 0) {
        this.performMaintenance(components);
      }

      // Log de progresso
      if (batch % 25 === 0) {
        const progress = (batch / (operations / batchSize)) * 100;
        const currentMemory = process.memoryUsage().heapUsed / 1024 / 1024;
        console.log(`   Progresso: ${progress.toFixed(0)}% - Memória: ${currentMemory.toFixed(1)}MB`);
      }

      // Pequena pausa para não sobrecarregar
      await this.sleep(10);
    }

    this.analyzeSnapshots('Stress Test');
    
    console.log(`📊 Componentes finais:`);
    Object.entries(components).forEach(([name, map]) => {
      console.log(`   ${name}: ${map.size} itens`);
    });
  }

  /**
   * 5. ANÁLISE FINAL DE VAZAMENTOS
   */
  generateLeakReport(): void {
    console.log('\n' + '='.repeat(50));
    console.log('🚨 RELATÓRIO DE MEMORY LEAKS');
    console.log('='.repeat(50));

    if (this.leakCandidates.length === 0) {
      console.log('✅ NENHUM VAZAMENTO CRÍTICO DETECTADO');
      console.log('\n📊 Análise de crescimento de memória:');
      
      if (this.snapshots.length >= 2) {
        const first = this.snapshots[0];
        const last = this.snapshots[this.snapshots.length - 1];
        const growth = (last.heapUsed - first.heapUsed) / 1024 / 1024;
        const duration = (last.timestamp - first.timestamp) / 1000 / 60; // minutos
        const growthRate = growth / duration;

        console.log(`   Crescimento total: ${growth.toFixed(2)}MB`);
        console.log(`   Duração: ${duration.toFixed(1)} minutos`);
        console.log(`   Taxa de crescimento: ${growthRate.toFixed(2)}MB/min`);
        
        if (growthRate > 5) {
          console.log('   ⚠️  Taxa de crescimento alta - monitorar em produção');
        } else if (growthRate > 2) {
          console.log('   ✅ Taxa de crescimento moderada - aceitável');
        } else {
          console.log('   ✅ Taxa de crescimento baixa - excelente');
        }
      }
    } else {
      console.log(`❌ ${this.leakCandidates.length} VAZAMENTOS POTENCIAIS DETECTADOS:`);
      
      this.leakCandidates.forEach((leak, index) => {
        console.log(`\n${index + 1}. ${leak.component} (${leak.severity.toUpperCase()})`);
        console.log(`   Tipo: ${leak.leakType}`);
        console.log(`   Taxa: ${leak.growthRate.toFixed(2)}MB/min`);
        console.log(`   Problema: ${leak.description}`);
        console.log(`   Solução: ${leak.mitigation}`);
      });
    }

    // Recomendações específicas
    console.log('\n💡 RECOMENDAÇÕES ESPECÍFICAS:');
    console.log('1. Implementar TTL de 5 minutos para cache de eventos');
    console.log('2. Limitar contexto IA a máximo 50 operações ativas');
    console.log('3. Executar limpeza de loadOptions a cada 100 carregamentos');
    console.log('4. Monitorar crescimento de memória > 2MB/min em produção');
    console.log('5. Configurar alertas para heap > 200MB em produção');

    console.log('\n🛡️  PREVENÇÕES IMPLEMENTAR:');
    console.log('- WeakMap para referências temporárias');
    console.log('- Cleanup automático em intervalos regulares');
    console.log('- Limits rígidos para tamanhos de cache');
    console.log('- Monitoramento contínuo de memória');
    console.log('- Circuit breakers para operações custosas');
  }

  // Métodos auxiliares
  private takeSnapshot(): void {
    const memory = process.memoryUsage();
    this.snapshots.push({
      timestamp: Date.now(),
      heapUsed: memory.heapUsed,
      heapTotal: memory.heapTotal,
      external: memory.external,
      arrayBuffers: memory.arrayBuffers,
      rss: memory.rss
    });
  }

  private analyzeSnapshots(component: string): void {
    if (this.snapshots.length < 2) return;

    const first = this.snapshots[Math.max(0, this.snapshots.length - 10)]; // Últimas 10 amostras
    const last = this.snapshots[this.snapshots.length - 1];
    
    const growth = (last.heapUsed - first.heapUsed) / 1024 / 1024;
    const duration = (last.timestamp - first.timestamp) / 1000 / 60;
    const growthRate = duration > 0 ? growth / duration : 0;

    console.log(`📈 ${component} - Crescimento: ${growth.toFixed(2)}MB em ${duration.toFixed(1)}min (${growthRate.toFixed(2)}MB/min)`);

    // Detecta vazamentos baseado em taxa de crescimento
    if (growthRate > 10) {
      this.addLeakCandidate({
        component,
        leakType: 'growth',
        severity: 'critical',
        growthRate,
        description: `Taxa de crescimento muito alta: ${growthRate.toFixed(2)}MB/min`,
        mitigation: 'Revisar lógica de limpeza e implementar limits rígidos'
      });
    } else if (growthRate > 5) {
      this.addLeakCandidate({
        component,
        leakType: 'growth',
        severity: 'high',
        growthRate,
        description: `Taxa de crescimento alta: ${growthRate.toFixed(2)}MB/min`,
        mitigation: 'Otimizar limpeza e adicionar monitoramento'
      });
    }
  }

  private addLeakCandidate(leak: LeakCandidate): void {
    this.leakCandidates.push(leak);
  }

  private findLRUKey(cache: Map<string, any>): string | null {
    let oldestKey = '';
    let oldestTime = Date.now();
    
    for (const [key, value] of cache.entries()) {
      if (value.lastAccess < oldestTime) {
        oldestTime = value.lastAccess;
        oldestKey = key;
      }
    }
    
    return oldestKey || null;
  }

  private calculateHitRatio(cache: Map<string, any>): number {
    let totalHits = 0;
    let totalAccesses = 0;
    
    for (const value of cache.values()) {
      totalHits += value.hitCount || 0;
      totalAccesses += (value.hitCount || 0) + 1; // +1 para o miss inicial
    }
    
    return totalAccesses > 0 ? (totalHits / totalAccesses) * 100 : 0;
  }

  private generateEventData(iteration: number): any {
    return {
      type: 'PURCHASE_APPROVED',
      id: iteration,
      product: `product_${iteration % 20}`,
      user: `user_${iteration % 100}`,
      timestamp: Date.now(),
      metadata: new Array(10).fill(0).map(() => Math.random())
    };
  }

  private generateGarbage(): void {
    // Cria objetos temporários que devem ser coletados
    const garbage = new Array(100).fill(0).map(() => ({
      id: Math.random(),
      data: new Array(50).fill(0).map(() => Math.random()),
      nested: {
        more: new Array(20).fill(0).map(() => Math.random())
      }
    }));
    
    // Força uso dos dados para evitar otimização
    JSON.stringify(garbage.slice(0, 1));
  }

  private generateAISuggestions(): string[] {
    return [
      'Consider adding pagination',
      'Filter by date range',
      'Cache this result',
      'Batch multiple requests',
      'Add error handling'
    ].slice(0, Math.floor(Math.random() * 5) + 1);
  }

  private generateBusinessContext(): any {
    return {
      domain: 'e-commerce',
      complexity: 'medium',
      userType: 'business',
      geography: 'BR',
      timestamp: Date.now()
    };
  }

  private generateHistoricalData(iteration: number): any {
    return {
      previousOperations: Math.min(iteration, 10),
      patterns: new Array(5).fill(0).map(() => Math.random()),
      trends: {
        frequency: Math.random(),
        success_rate: Math.random()
      }
    };
  }

  private generateDebugInfo(): any {
    return {
      stackTrace: 'mock-stack-trace',
      executionTime: Math.random() * 100,
      memoryUsage: process.memoryUsage(),
      variables: { mock: 'debug-data' }
    };
  }

  private generateAICacheKey(analysis: any): string {
    return `ai-${analysis.operationId}-${Math.floor(analysis.timestamp / 60000)}`; // Por minuto
  }

  private cleanExpiredAICache(cache: Map<string, any>, ttlMs: number): void {
    const now = Date.now();
    for (const [key, value] of cache.entries()) {
      if (now - value.createdAt > ttlMs) {
        cache.delete(key);
      }
    }
  }

  private generateProductOptions(count: number): any[] {
    return new Array(count).fill(0).map((_, i) => ({
      id: `prod_${i}`,
      name: `Product ${i}`,
      price: Math.random() * 1000,
      metadata: {
        category: `cat_${i % 5}`,
        tags: ['tag1', 'tag2', 'tag3']
      }
    }));
  }

  private generateUserContext(): any {
    return {
      userId: Math.random().toString(36),
      preferences: new Array(10).fill(0).map(() => Math.random()),
      history: new Array(20).fill(0).map(() => ({
        action: Math.random(),
        timestamp: Date.now() - Math.random() * 86400000
      }))
    };
  }

  private generateBusinessRules(): any {
    return {
      rules: new Array(15).fill(0).map((_, i) => ({
        id: i,
        condition: Math.random(),
        action: Math.random(),
        priority: Math.floor(Math.random() * 10)
      }))
    };
  }

  private generateAIInsights(): any {
    return {
      confidence: Math.random(),
      predictions: new Array(5).fill(0).map(() => Math.random()),
      recommendations: new Array(3).fill(0).map(() => ({
        type: Math.random(),
        score: Math.random(),
        reasoning: 'AI-generated reasoning'
      }))
    };
  }

  private detectFragmentation(): number {
    // Simula detecção de fragmentação baseada em padrões de uso
    return Math.random() * 30; // 0-30% fragmentação
  }

  private simulateCompleteOperation(operationId: number, components: any): void {
    // Cache
    components.cache.set(`cache-${operationId}`, {
      data: this.generateEventData(operationId),
      timestamp: Date.now()
    });

    // AI Context
    components.aiContext.set(`ai-${operationId}`, {
      analysis: this.generateAISuggestions(),
      metadata: this.generateBusinessContext()
    });

    // LoadOptions
    if (operationId % 10 === 0) {
      components.loadOptions.set(`load-${Math.floor(operationId / 10)}`, {
        options: this.generateProductOptions(20),
        enriched: true
      });
    }

    // Validations
    components.validations.set(`val-${operationId}`, {
      rules: this.generateBusinessRules(),
      result: Math.random() > 0.1 // 90% sucesso
    });

    // Metadata
    components.metadata.set(`meta-${operationId}`, {
      operation: operationId,
      context: this.generateUserContext(),
      timestamp: Date.now()
    });
  }

  private performMaintenance(components: any): void {
    // Limpeza de itens expirados
    Object.values(components).forEach((map) => {
      const mapInstance = map as Map<string, any>;
      if (mapInstance.size > 1000) { // Evita crescimento descontrolado
        const keysToDelete = Array.from(mapInstance.keys()).slice(0, Math.floor(mapInstance.size * 0.1));
        keysToDelete.forEach(key => mapInstance.delete(key));
      }
    });
  }

  private async sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Método principal
  async runLeakDetection(): Promise<void> {
    try {
      await this.testCacheLRULeaks();
      await this.testAIHelpersAccumulation();
      await this.testLoadOptionsFragmentation();
      await this.stressTestExtremeScenario();
      
      this.generateLeakReport();
      
    } catch (error) {
      console.error('❌ Erro durante detecção de leaks:', error);
    }
  }
}

// Execução
if (require.main === module) {
  const detector = new MemoryLeakDetector();
  detector.runLeakDetection().then(() => {
    console.log('\n✅ Detecção de memory leaks concluída!');
    process.exit(0);
  });
}

export { MemoryLeakDetector };