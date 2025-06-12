/**
 * 🚀 TESTE DE STRESS - 1000+ REQUISIÇÕES
 * Testa a capacidade do sistema de lidar com alta carga
 */

import { SANDBOX_CONFIG, sandboxRequest, getSandboxToken } from '../config/sandbox.config';

interface PerformanceMetrics {
  endpoint: string;
  method: string;
  totalRequests: number;
  successfulRequests: number;
  failedRequests: number;
  averageResponseTime: number;
  minResponseTime: number;
  maxResponseTime: number;
  percentile95: number;
  percentile99: number;
  errorsBy
: Record<string, number>;
  requestsPerSecond: number;
}

describe('🚀 Stress Test - 1000+ Requests', () => {
  
  // Configurações do teste
  const CONCURRENT_REQUESTS = 10; // Requisições simultâneas
  const TOTAL_REQUESTS = 1000;
  const ENDPOINTS_TO_TEST = [
    { method: 'GET', endpoint: '/payments/api/v1/products', params: { max_results: 1 } },
    { method: 'GET', endpoint: '/payments/api/v1/subscriptions', params: { max_results: 1 } },
    { method: 'GET', endpoint: '/payments/api/v1/sales/history', params: { max_results: 1 } },
    { method: 'GET', endpoint: '/payments/api/v1/sales/summary', params: {} },
    { method: 'GET', endpoint: '/payments/api/v1/subscriptions/summary', params: {} }
  ];
  
  /**
   * Executa uma requisição e mede o tempo
   */
  async function timedRequest(method: string, endpoint: string, params?: any): Promise<{
    success: boolean;
    responseTime: number;
    error?: string;
  }> {
    const startTime = performance.now();
    
    try {
      await sandboxRequest(method, endpoint, null, params);
      const endTime = performance.now();
      
      return {
        success: true,
        responseTime: endTime - startTime
      };
    } catch (error: any) {
      const endTime = performance.now();
      
      return {
        success: false,
        responseTime: endTime - startTime,
        error: error.message
      };
    }
  }
  
  /**
   * Executa múltiplas requisições em paralelo
   */
  async function runConcurrentRequests(
    count: number,
    method: string,
    endpoint: string,
    params?: any
  ): Promise<Array<{success: boolean; responseTime: number; error?: string}>> {
    const promises = Array(count).fill(null).map(() => 
      timedRequest(method, endpoint, params)
    );
    
    return Promise.all(promises);
  }
  
  /**
   * Calcula métricas de performance
   */
  function calculateMetrics(
    results: Array<{success: boolean; responseTime: number; error?: string}>,
    endpoint: string,
    method: string,
    totalTime: number
  ): PerformanceMetrics {
    const successfulResults = results.filter(r => r.success);
    const failedResults = results.filter(r => !r.success);
    
    // Calcular tempos de resposta
    const responseTimes = successfulResults.map(r => r.responseTime).sort((a, b) => a - b);
    
    // Calcular percentis
    const percentile95Index = Math.floor(responseTimes.length * 0.95);
    const percentile99Index = Math.floor(responseTimes.length * 0.99);
    
    // Agrupar erros
    const errorsByType: Record<string, number> = {};
    failedResults.forEach(r => {
      const errorType = r.error || 'Unknown';
      errorsByType[errorType] = (errorsByType[errorType] || 0) + 1;
    });
    
    return {
      endpoint,
      method,
      totalRequests: results.length,
      successfulRequests: successfulResults.length,
      failedRequests: failedResults.length,
      averageResponseTime: responseTimes.length > 0 
        ? responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length 
        : 0,
      minResponseTime: responseTimes[0] || 0,
      maxResponseTime: responseTimes[responseTimes.length - 1] || 0,
      percentile95: responseTimes[percentile95Index] || 0,
      percentile99: responseTimes[percentile99Index] || 0,
      errorsBy: errorsByType,
      requestsPerSecond: (results.length / totalTime) * 1000
    };
  }
  
  /**
   * Formata métricas para exibição
   */
  function formatMetrics(metrics: PerformanceMetrics): string {
    return `
=== Performance Metrics: ${metrics.method} ${metrics.endpoint} ===
Total Requests: ${metrics.totalRequests}
Successful: ${metrics.successfulRequests} (${((metrics.successfulRequests / metrics.totalRequests) * 100).toFixed(2)}%)
Failed: ${metrics.failedRequests} (${((metrics.failedRequests / metrics.totalRequests) * 100).toFixed(2)}%)

Response Times (ms):
- Average: ${metrics.averageResponseTime.toFixed(2)}
- Min: ${metrics.minResponseTime.toFixed(2)}
- Max: ${metrics.maxResponseTime.toFixed(2)}
- 95th Percentile: ${metrics.percentile95.toFixed(2)}
- 99th Percentile: ${metrics.percentile99.toFixed(2)}

Throughput: ${metrics.requestsPerSecond.toFixed(2)} requests/second

${metrics.failedRequests > 0 ? `
Errors:
${Object.entries(metrics.errorsBy).map(([error, count]) => `- ${error}: ${count}`).join('\n')}
` : ''}
`;
  }
  
  describe('Warm-up Phase', () => {
    
    it('should warm up the connection and cache', async () => {
      // Fazer algumas requisições para aquecer conexão e cache
      for (let i = 0; i < 10; i++) {
        await getSandboxToken();
        await sandboxRequest('GET', '/payments/api/v1/products', null, { max_results: 1 });
      }
      
      expect(true).toBe(true);
    }, 30000);
  });
  
  describe('Individual Endpoint Stress Tests', () => {
    
    ENDPOINTS_TO_TEST.forEach(({ method, endpoint, params }) => {
      it(`should handle 200 requests to ${method} ${endpoint}`, async () => {
        const startTime = performance.now();
        const results: any[] = [];
        
        // Executar em lotes para não sobrecarregar
        const batches = 20;
        const requestsPerBatch = 10;
        
        for (let i = 0; i < batches; i++) {
          const batchResults = await runConcurrentRequests(
            requestsPerBatch,
            method,
            endpoint,
            params
          );
          results.push(...batchResults);
          
          // Pequena pausa entre lotes para evitar rate limiting
          await new Promise(resolve => setTimeout(resolve, 100));
        }
        
        const endTime = performance.now();
        const totalTime = endTime - startTime;
        
        const metrics = calculateMetrics(results, endpoint, method, totalTime);
        console.log(formatMetrics(metrics));
        
        // Assertions
        expect(metrics.successfulRequests).toBeGreaterThan(metrics.totalRequests * 0.8); // 80% sucesso
        expect(metrics.averageResponseTime).toBeLessThan(2000); // < 2 segundos média
        expect(metrics.percentile95).toBeLessThan(5000); // 95% < 5 segundos
      }, 120000); // 2 minutos timeout
    });
  });
  
  describe('Mixed Load Test', () => {
    
    it('should handle 1000+ mixed requests across all endpoints', async () => {
      const startTime = performance.now();
      const allResults: Array<{
        endpoint: string;
        method: string;
        success: boolean;
        responseTime: number;
        error?: string;
      }> = [];
      
      // Distribuir requisições entre endpoints
      const requestsPerEndpoint = Math.floor(TOTAL_REQUESTS / ENDPOINTS_TO_TEST.length);
      const batchSize = 50;
      
      console.log(`\n🚀 Starting stress test with ${TOTAL_REQUESTS} total requests...`);
      console.log(`📊 ${requestsPerEndpoint} requests per endpoint`);
      console.log(`🔄 Batch size: ${batchSize}\n`);
      
      // Para cada endpoint
      for (const { method, endpoint, params } of ENDPOINTS_TO_TEST) {
        console.log(`\n▶️  Testing ${method} ${endpoint}...`);
        
        const endpointResults = [];
        const batches = Math.ceil(requestsPerEndpoint / batchSize);
        
        for (let batch = 0; batch < batches; batch++) {
          const currentBatchSize = Math.min(
            batchSize, 
            requestsPerEndpoint - (batch * batchSize)
          );
          
          const batchResults = await runConcurrentRequests(
            currentBatchSize,
            method,
            endpoint,
            params
          );
          
          endpointResults.push(...batchResults.map(r => ({
            endpoint,
            method,
            ...r
          })));
          
          // Progress update
          const progress = ((batch + 1) / batches * 100).toFixed(0);
          process.stdout.write(`\r   Progress: ${progress}% (${endpointResults.length}/${requestsPerEndpoint} requests)`);
          
          // Pausa adaptativa baseada em erros
          const recentErrors = batchResults.filter(r => !r.success).length;
          const pauseTime = recentErrors > 5 ? 1000 : recentErrors > 0 ? 500 : 200;
          await new Promise(resolve => setTimeout(resolve, pauseTime));
        }
        
        console.log(' ✓');
        allResults.push(...endpointResults);
      }
      
      const endTime = performance.now();
      const totalTime = endTime - startTime;
      
      // Calcular métricas globais
      const globalMetrics = calculateMetrics(
        allResults,
        'ALL ENDPOINTS',
        'MIXED',
        totalTime
      );
      
      console.log('\n' + '='.repeat(60));
      console.log('🎯 FINAL RESULTS');
      console.log('='.repeat(60));
      console.log(formatMetrics(globalMetrics));
      
      // Métricas por endpoint
      console.log('\n📊 BREAKDOWN BY ENDPOINT:');
      console.log('='.repeat(60));
      
      for (const { method, endpoint } of ENDPOINTS_TO_TEST) {
        const endpointResults = allResults.filter(r => 
          r.endpoint === endpoint && r.method === method
        );
        const metrics = calculateMetrics(endpointResults, endpoint, method, totalTime);
        console.log(`\n${method} ${endpoint}:`);
        console.log(`- Success Rate: ${((metrics.successfulRequests / metrics.totalRequests) * 100).toFixed(2)}%`);
        console.log(`- Avg Response: ${metrics.averageResponseTime.toFixed(0)}ms`);
        console.log(`- 95th %ile: ${metrics.percentile95.toFixed(0)}ms`);
      }
      
      // Assertions finais
      expect(globalMetrics.totalRequests).toBeGreaterThanOrEqual(TOTAL_REQUESTS);
      expect(globalMetrics.successfulRequests / globalMetrics.totalRequests).toBeGreaterThan(0.75); // 75% sucesso
      expect(globalMetrics.averageResponseTime).toBeLessThan(3000); // < 3 segundos média
      
      // Salvar relatório
      const report = {
        timestamp: new Date().toISOString(),
        totalRequests: globalMetrics.totalRequests,
        duration: totalTime,
        metrics: globalMetrics,
        endpointBreakdown: ENDPOINTS_TO_TEST.map(({ method, endpoint }) => {
          const results = allResults.filter(r => 
            r.endpoint === endpoint && r.method === method
          );
          return calculateMetrics(results, endpoint, method, totalTime);
        })
      };
      
      console.log('\n\n📄 Full report:', JSON.stringify(report, null, 2));
      
    }, 600000); // 10 minutos timeout
  });
  
  describe('Burst Test', () => {
    
    it('should handle sudden burst of 100 concurrent requests', async () => {
      const endpoint = '/payments/api/v1/products';
      const burstSize = 100;
      
      console.log(`\n💥 Burst test: ${burstSize} concurrent requests to ${endpoint}`);
      
      const startTime = performance.now();
      
      // Enviar todas as requisições de uma vez
      const results = await runConcurrentRequests(
        burstSize,
        'GET',
        endpoint,
        { max_results: 1 }
      );
      
      const endTime = performance.now();
      const totalTime = endTime - startTime;
      
      const metrics = calculateMetrics(results, endpoint, 'GET', totalTime);
      console.log(formatMetrics(metrics));
      
      // Em burst, esperamos mais falhas mas ainda funcional
      expect(metrics.successfulRequests).toBeGreaterThan(metrics.totalRequests * 0.5); // 50% sucesso
      expect(totalTime).toBeLessThan(30000); // Completar em menos de 30 segundos
    }, 60000);
  });
  
  describe('Sustained Load Test', () => {
    
    it('should maintain performance under sustained load', async () => {
      const endpoint = '/payments/api/v1/subscriptions/summary';
      const duration = 60000; // 1 minuto
      const requestsPerSecond = 5;
      
      console.log(`\n⏱️  Sustained load test: ${requestsPerSecond} req/s for ${duration/1000}s`);
      
      const startTime = performance.now();
      const results = [];
      let requestCount = 0;
      
      while (performance.now() - startTime < duration) {
        const batchPromises = Array(requestsPerSecond).fill(null).map(() =>
          timedRequest('GET', endpoint, {})
        );
        
        const batchResults = await Promise.all(batchPromises);
        results.push(...batchResults);
        requestCount += requestsPerSecond;
        
        // Progress update
        const elapsed = ((performance.now() - startTime) / 1000).toFixed(0);
        process.stdout.write(`\r   Elapsed: ${elapsed}s | Requests: ${requestCount}`);
        
        // Aguardar até o próximo segundo
        const nextSecond = Math.ceil((performance.now() - startTime) / 1000) * 1000;
        const waitTime = nextSecond - (performance.now() - startTime);
        if (waitTime > 0) {
          await new Promise(resolve => setTimeout(resolve, waitTime));
        }
      }
      
      console.log(' ✓');
      
      const endTime = performance.now();
      const totalTime = endTime - startTime;
      
      const metrics = calculateMetrics(results, endpoint, 'GET', totalTime);
      console.log(formatMetrics(metrics));
      
      // Verificar consistência ao longo do tempo
      const chunks = [];
      const chunkSize = Math.floor(results.length / 10);
      
      for (let i = 0; i < 10; i++) {
        const chunk = results.slice(i * chunkSize, (i + 1) * chunkSize);
        const chunkMetrics = calculateMetrics(chunk, endpoint, 'GET', totalTime / 10);
        chunks.push(chunkMetrics);
      }
      
      // Verificar se performance se manteve estável
      const avgResponseTimes = chunks.map(c => c.averageResponseTime);
      const variance = Math.max(...avgResponseTimes) - Math.min(...avgResponseTimes);
      
      console.log(`\n📈 Performance variance: ${variance.toFixed(0)}ms`);
      
      expect(metrics.successfulRequests / metrics.totalRequests).toBeGreaterThan(0.9); // 90% sucesso
      expect(variance).toBeLessThan(1000); // Variância < 1 segundo
    }, 90000); // 1.5 minutos timeout
  });
});