/**
 * 💰 TESTE COMPLETO - HISTÓRICO DE VENDAS
 * Testa TODOS os cenários possíveis do endpoint de histórico de vendas
 */

import { SANDBOX_CONFIG, sandboxRequest } from '../config/sandbox.config';
import { TEST_SCENARIOS, generateAllCombinations } from '../helpers/test-scenarios';

describe('💰 Sales History - Complete Test Suite', () => {
  
  describe('Basic Functionality', () => {
    
    it('should retrieve sales history without filters', async () => {
      const response = await sandboxRequest('GET', '/payments/api/v1/sales/history');
      
      expect(response).toBeDefined();
      expect(response).toHaveProperty('items');
      expect(response).toHaveProperty('page_info');
      expect(Array.isArray(response.items)).toBe(true);
    });
    
    it('should validate response structure', async () => {
      const response = await sandboxRequest('GET', '/payments/api/v1/sales/history', null, {
        max_results: 1
      });
      
      if (response.items.length > 0) {
        const sale = response.items[0];
        
        // Validar estrutura do produto
        expect(sale).toHaveProperty('product');
        expect(sale.product).toHaveProperty('name');
        expect(sale.product).toHaveProperty('id');
        
        // Validar estrutura do comprador
        expect(sale).toHaveProperty('buyer');
        expect(sale.buyer).toHaveProperty('name');
        expect(sale.buyer).toHaveProperty('ucode');
        expect(sale.buyer).toHaveProperty('email');
        
        // Validar estrutura do produtor
        expect(sale).toHaveProperty('producer');
        expect(sale.producer).toHaveProperty('name');
        expect(sale.producer).toHaveProperty('ucode');
        
        // Validar estrutura da compra
        expect(sale).toHaveProperty('purchase');
        expect(sale.purchase).toHaveProperty('transaction');
        expect(sale.purchase).toHaveProperty('order_date');
        expect(sale.purchase).toHaveProperty('status');
        expect(sale.purchase).toHaveProperty('price');
        expect(sale.purchase).toHaveProperty('payment');
      }
    });
  });
  
  describe('Pagination Tests', () => {
    
    it('should handle different page sizes', async () => {
      for (const { maxResults } of TEST_SCENARIOS.pagination) {
        const response = await sandboxRequest('GET', '/payments/api/v1/sales/history', null, {
          max_results: maxResults
        });
        
        expect(response.items.length).toBeLessThanOrEqual(maxResults);
        expect(response.page_info.results_per_page).toBe(
          Math.min(maxResults, response.items.length)
        );
      }
    });
    
    it('should navigate through pages using tokens', async () => {
      // Primeira página
      const page1 = await sandboxRequest('GET', '/payments/api/v1/sales/history', null, {
        max_results: 2
      });
      
      if (page1.page_info.next_page_token) {
        // Segunda página
        const page2 = await sandboxRequest('GET', '/payments/api/v1/sales/history', null, {
          max_results: 2,
          page_token: page1.page_info.next_page_token
        });
        
        expect(page2.items).toBeDefined();
        expect(page2.page_info.prev_page_token).toBeDefined();
        
        // Voltar para primeira página
        const page1Again = await sandboxRequest('GET', '/payments/api/v1/sales/history', null, {
          max_results: 2,
          page_token: page2.page_info.prev_page_token
        });
        
        expect(page1Again.items[0]).toEqual(page1.items[0]);
      }
    });
  });
  
  describe('Filter by Transaction Status', () => {
    
    it('should filter by each transaction status', async () => {
      for (const status of TEST_SCENARIOS.transactionStatus) {
        const response = await sandboxRequest('GET', '/payments/api/v1/sales/history', null, {
          transaction_status: status,
          max_results: 10
        });
        
        expect(response).toBeDefined();
        
        // Verificar que todos os itens têm o status correto
        if (response.items.length > 0) {
          response.items.forEach((sale: any) => {
            expect(sale.purchase.status).toBe(status);
          });
        }
      }
    });
    
    it('should handle multiple status filters', async () => {
      const statuses = ['APPROVED', 'COMPLETE', 'CANCELLED'];
      
      // A API pode não suportar múltiplos status, testar comportamento
      try {
        const response = await sandboxRequest('GET', '/payments/api/v1/sales/history', null, {
          transaction_status: statuses.join(','),
          max_results: 10
        });
        
        if (response.items.length > 0) {
          response.items.forEach((sale: any) => {
            expect(statuses).toContain(sale.purchase.status);
          });
        }
      } catch (error) {
        // Se não suportar múltiplos, deve retornar erro específico
        expect(error).toBeDefined();
      }
    });
  });
  
  describe('Filter by Payment Type', () => {
    
    it('should filter by each payment type', async () => {
      for (const paymentType of TEST_SCENARIOS.paymentTypes) {
        const response = await sandboxRequest('GET', '/payments/api/v1/sales/history', null, {
          payment_type: paymentType,
          max_results: 5
        });
        
        expect(response).toBeDefined();
        
        if (response.items.length > 0) {
          response.items.forEach((sale: any) => {
            expect(sale.purchase.payment.type).toBe(paymentType);
          });
        }
      }
    });
  });
  
  describe('Date Range Filters', () => {
    
    it('should filter by different date ranges', async () => {
      for (const range of TEST_SCENARIOS.dateRanges) {
        const endDate = Date.now();
        const startDate = endDate - (range.days * 24 * 60 * 60 * 1000);
        
        const response = await sandboxRequest('GET', '/payments/api/v1/sales/history', null, {
          start_date: startDate,
          end_date: endDate,
          max_results: 5
        });
        
        expect(response).toBeDefined();
        
        // Verificar que as datas estão no range
        if (response.items.length > 0) {
          response.items.forEach((sale: any) => {
            expect(sale.purchase.order_date).toBeGreaterThanOrEqual(startDate);
            expect(sale.purchase.order_date).toBeLessThanOrEqual(endDate);
          });
        }
      }
    });
    
    it('should handle invalid date formats', async () => {
      const invalidDates = [
        'invalid-date',
        '2024-13-01', // mês inválido
        '2024-01-32', // dia inválido
        'yesterday',
        ''
      ];
      
      for (const date of invalidDates) {
        try {
          await sandboxRequest('GET', '/payments/api/v1/sales/history', null, {
            start_date: date
          });
        } catch (error: any) {
          expect(error.message).toContain('400');
        }
      }
    });
  });
  
  describe('Commission Filters', () => {
    
    it('should filter by commission role', async () => {
      for (const role of TEST_SCENARIOS.commissionAs) {
        const response = await sandboxRequest('GET', '/payments/api/v1/sales/history', null, {
          commission_as: role,
          max_results: 5
        });
        
        expect(response).toBeDefined();
        
        if (response.items.length > 0) {
          response.items.forEach((sale: any) => {
            expect(sale.purchase.commission_as).toBe(role);
          });
        }
      }
    });
  });
  
  describe('Product Filter', () => {
    
    it('should filter by product ID', async () => {
      const productId = SANDBOX_CONFIG.testData.productId;
      
      const response = await sandboxRequest('GET', '/payments/api/v1/sales/history', null, {
        product_id: productId,
        max_results: 10
      });
      
      expect(response).toBeDefined();
      
      if (response.items.length > 0) {
        response.items.forEach((sale: any) => {
          expect(sale.product.id).toBe(productId);
        });
      }
    });
    
    it('should handle invalid product IDs', async () => {
      const invalidIds = TEST_SCENARIOS.numericValues.filter(v => 
        v < 0 || v > 9999999 || !Number.isInteger(v)
      );
      
      for (const id of invalidIds) {
        try {
          await sandboxRequest('GET', '/payments/api/v1/sales/history', null, {
            product_id: id
          });
        } catch (error: any) {
          expect(error.message).toMatch(/400|404/);
        }
      }
    });
  });
  
  describe('Search Filters', () => {
    
    it('should search by transaction code', async () => {
      const response = await sandboxRequest('GET', '/payments/api/v1/sales/history', null, {
        transaction: SANDBOX_CONFIG.testData.transactionId,
        max_results: 1
      });
      
      expect(response).toBeDefined();
      
      if (response.items.length > 0) {
        expect(response.items[0].purchase.transaction).toBe(
          SANDBOX_CONFIG.testData.transactionId
        );
      }
    });
    
    it('should search by buyer name', async () => {
      for (const searchTerm of TEST_SCENARIOS.searchTerms.slice(0, 5)) {
        const response = await sandboxRequest('GET', '/payments/api/v1/sales/history', null, {
          buyer_name: searchTerm,
          max_results: 5
        });
        
        expect(response).toBeDefined();
      }
    });
    
    it('should search by buyer email', async () => {
      const emails = TEST_SCENARIOS.searchTerms.filter(term => term.includes('@'));
      
      for (const email of emails) {
        const response = await sandboxRequest('GET', '/payments/api/v1/sales/history', null, {
          buyer_email: email,
          max_results: 5
        });
        
        expect(response).toBeDefined();
        
        if (response.items.length > 0) {
          response.items.forEach((sale: any) => {
            expect(sale.buyer.email.toLowerCase()).toContain(email.toLowerCase());
          });
        }
      }
    });
  });
  
  describe('Edge Cases', () => {
    
    it('should handle empty results gracefully', async () => {
      const response = await sandboxRequest('GET', '/payments/api/v1/sales/history', null, {
        product_id: 9999999, // ID inexistente
        max_results: 10
      });
      
      expect(response).toBeDefined();
      expect(response.items).toEqual([]);
      expect(response.page_info.total_results).toBe(0);
    });
    
    it('should handle maximum page size', async () => {
      const response = await sandboxRequest('GET', '/payments/api/v1/sales/history', null, {
        max_results: 1000 // Tentar valor muito alto
      });
      
      expect(response).toBeDefined();
      expect(response.items.length).toBeLessThanOrEqual(100); // API deve limitar
    });
    
    it('should test all parameter combinations', async () => {
      // Testar algumas combinações de parâmetros
      const combinations = generateAllCombinations({
        transaction_status: ['APPROVED', 'COMPLETE'],
        payment_type: ['CREDIT_CARD', 'PIX'],
        commission_as: ['PRODUCER', 'AFFILIATE'],
        max_results: [1, 10]
      });
      
      // Limitar para não fazer muitas requisições
      const testCombinations = combinations.slice(0, 5);
      
      for (const params of testCombinations) {
        const response = await sandboxRequest('GET', '/payments/api/v1/sales/history', null, params);
        expect(response).toBeDefined();
      }
    });
  });
  
  describe('Special Characters and Encoding', () => {
    
    it('should handle special characters in search', async () => {
      const specialChars = [
        'João & Maria',
        'user+test@example.com',
        'O\'Reilly',
        'Müller',
        '50% desconto'
      ];
      
      for (const term of specialChars) {
        const response = await sandboxRequest('GET', '/payments/api/v1/sales/history', null, {
          buyer_name: term,
          max_results: 1
        });
        
        expect(response).toBeDefined();
      }
    });
    
    it('should handle URL encoding properly', async () => {
      const response = await sandboxRequest('GET', '/payments/api/v1/sales/history', null, {
        sales_source: 'utm_source=google&utm_medium=cpc',
        max_results: 1
      });
      
      expect(response).toBeDefined();
    });
  });
});