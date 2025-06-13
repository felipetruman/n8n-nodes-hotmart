/**
 * Setup file for Mega Test Suite
 * Configura o ambiente de testes antes da execução
 */

// Aumentar timeout global para testes de API
jest.setTimeout(30000);

// Mock do fetch global se não existir
if (!global.fetch) {
  global.fetch = require('node-fetch');
}

// Mock de performance.now() se não existir
if (!global.performance) {
  global.performance = {
    now: () => Date.now()
  } as any;
}

// Configurar variáveis de ambiente para testes
process.env.NODE_ENV = 'test';
process.env.HOTMART_SANDBOX = 'true';

// Função helper para aguardar
global.wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Interceptor de console para testes mais limpos
const originalLog = console.log;
const originalError = console.error;
const originalWarn = console.warn;

// Filtrar logs desnecessários durante testes
console.log = (...args: any[]) => {
  const message = args.join(' ');
  if (!message.includes('deprecated') && !message.includes('warning')) {
    originalLog.apply(console, args);
  }
};

console.error = (...args: any[]) => {
  const message = args.join(' ');
  if (!message.includes('UnhandledPromiseRejection')) {
    originalError.apply(console, args);
  }
};

console.warn = (...args: any[]) => {
  const message = args.join(' ');
  if (!message.includes('experimental')) {
    originalWarn.apply(console, args);
  }
};

// Cleanup após todos os testes
afterAll(async () => {
  // Restaurar console
  console.log = originalLog;
  console.error = originalError;
  console.warn = originalWarn;
  
  // Aguardar requisições pendentes
  await new Promise(resolve => setTimeout(resolve, 1000));
});

// Tratamento global de erros não capturados
process.on('unhandledRejection', (error: any) => {
  console.error('Unhandled Promise Rejection:', error);
});

// Exportar helpers globais
declare global {
  function wait(ms: number): Promise<void>;
}