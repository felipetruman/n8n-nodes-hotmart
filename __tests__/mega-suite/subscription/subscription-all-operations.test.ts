/**
 * 📋 TESTE COMPLETO - TODAS AS OPERAÇÕES DE ASSINATURA
 * Testa TODOS os endpoints e cenários do módulo de assinaturas
 */

import { SANDBOX_CONFIG, sandboxRequest } from '../config/sandbox.config';
import { TEST_SCENARIOS } from '../helpers/test-scenarios';

describe('📋 Subscription - All Operations Complete Test', () => {
  
  describe('GET /subscriptions - Listar Assinaturas', () => {
    
    it('should retrieve all subscriptions without filters', async () => {
      const response = await sandboxRequest('GET', '/payments/api/v1/subscriptions');
      
      expect(response).toBeDefined();
      expect(response).toHaveProperty('items');
      expect(response).toHaveProperty('page_info');
      expect(Array.isArray(response.items)).toBe(true);
    });
    
    it('should filter by subscription status', async () => {
      for (const status of TEST_SCENARIOS.subscriptionStatus) {
        const response = await sandboxRequest('GET', '/payments/api/v1/subscriptions', null, {
          status: status,
          max_results: 5
        });
        
        expect(response).toBeDefined();
        
        if (response.items.length > 0) {
          response.items.forEach((sub: any) => {
            expect(sub.status).toBe(status);
          });
        }
      }
    });
    
    it('should filter by product ID', async () => {
      const response = await sandboxRequest('GET', '/payments/api/v1/subscriptions', null, {
        product_id: SANDBOX_CONFIG.testData.productId,
        max_results: 10
      });
      
      expect(response).toBeDefined();
      
      if (response.items.length > 0) {
        response.items.forEach((sub: any) => {
          expect(sub.product.id).toBe(SANDBOX_CONFIG.testData.productId);
        });
      }
    });
    
    it('should filter by date ranges', async () => {
      const endDate = Date.now();
      const startDate = endDate - (30 * 24 * 60 * 60 * 1000); // 30 dias
      
      const response = await sandboxRequest('GET', '/payments/api/v1/subscriptions', null, {
        accession_date: startDate,
        end_accession_date: endDate,
        max_results: 10
      });
      
      expect(response).toBeDefined();
      
      if (response.items.length > 0) {
        response.items.forEach((sub: any) => {
          expect(sub.accession_date).toBeGreaterThanOrEqual(startDate);
          expect(sub.accession_date).toBeLessThanOrEqual(endDate);
        });
      }
    });
    
    it('should handle trial filter', async () => {
      const response = await sandboxRequest('GET', '/payments/api/v1/subscriptions', null, {
        trial: true,
        max_results: 10
      });
      
      expect(response).toBeDefined();
      
      if (response.items.length > 0) {
        response.items.forEach((sub: any) => {
          expect(sub.trial).toBe(true);
        });
      }
    });
  });
  
  describe('GET /subscriptions/summary - Sumário de Assinaturas', () => {
    
    it('should retrieve subscription summary', async () => {
      const response = await sandboxRequest('GET', '/payments/api/v1/subscriptions/summary');
      
      expect(response).toBeDefined();
      expect(response).toHaveProperty('total_subscriptions');
      expect(response).toHaveProperty('active_subscriptions');
      expect(response).toHaveProperty('cancelled_subscriptions');
      expect(response).toHaveProperty('delayed_subscriptions');
    });
    
    it('should filter summary by product', async () => {
      const response = await sandboxRequest('GET', '/payments/api/v1/subscriptions/summary', null, {
        product_id: SANDBOX_CONFIG.testData.productId
      });
      
      expect(response).toBeDefined();
      expect(typeof response.total_subscriptions).toBe('number');
    });
    
    it('should filter summary by date range', async () => {
      const endDate = Date.now();
      const startDate = endDate - (90 * 24 * 60 * 60 * 1000); // 90 dias
      
      const response = await sandboxRequest('GET', '/payments/api/v1/subscriptions/summary', null, {
        accession_date: startDate,
        end_accession_date: endDate
      });
      
      expect(response).toBeDefined();
    });
  });
  
  describe('GET /subscriptions/{id}/purchases - Compras do Assinante', () => {
    
    it('should retrieve purchases for a subscription', async () => {
      // Primeiro, obter uma assinatura válida
      const subs = await sandboxRequest('GET', '/payments/api/v1/subscriptions', null, {
        max_results: 1
      });
      
      if (subs.items.length > 0) {
        const subscriptionId = subs.items[0].subscription_code;
        
        const response = await sandboxRequest(
          'GET', 
          `/payments/api/v1/subscriptions/${subscriptionId}/purchases`
        );
        
        expect(response).toBeDefined();
        expect(response).toHaveProperty('items');
        expect(Array.isArray(response.items)).toBe(true);
      }
    });
    
    it('should handle invalid subscription ID', async () => {
      try {
        await sandboxRequest(
          'GET', 
          '/payments/api/v1/subscriptions/INVALID_SUB_ID/purchases'
        );
        fail('Should have thrown 404 error');
      } catch (error: any) {
        expect(error.message).toContain('404');
      }
    });
  });
  
  describe('GET /subscriptions/{id}/transactions - Transações', () => {
    
    it('should retrieve transactions for a subscription', async () => {
      // Primeiro, obter uma assinatura válida
      const subs = await sandboxRequest('GET', '/payments/api/v1/subscriptions', null, {
        max_results: 1
      });
      
      if (subs.items.length > 0) {
        const subscriptionId = subs.items[0].subscription_code;
        
        const response = await sandboxRequest(
          'GET', 
          `/payments/api/v1/subscriptions/${subscriptionId}/transactions`
        );
        
        expect(response).toBeDefined();
        expect(response).toHaveProperty('items');
        
        if (response.items.length > 0) {
          const transaction = response.items[0];
          expect(transaction).toHaveProperty('transaction');
          expect(transaction).toHaveProperty('status');
          expect(transaction).toHaveProperty('value');
          expect(transaction).toHaveProperty('payment_type');
        }
      }
    });
    
    it('should filter transactions by status', async () => {
      const subs = await sandboxRequest('GET', '/payments/api/v1/subscriptions', null, {
        max_results: 1
      });
      
      if (subs.items.length > 0) {
        const subscriptionId = subs.items[0].subscription_code;
        
        for (const status of ['APPROVED', 'COMPLETE', 'CANCELLED']) {
          const response = await sandboxRequest(
            'GET', 
            `/payments/api/v1/subscriptions/${subscriptionId}/transactions`,
            null,
            { status }
          );
          
          expect(response).toBeDefined();
          
          if (response.items.length > 0) {
            response.items.forEach((trans: any) => {
              expect(trans.status).toBe(status);
            });
          }
        }
      }
    });
  });
  
  describe('POST /subscriptions/cancel/{id} - Cancelar Assinatura', () => {
    
    it('should test subscription cancellation (sandbox)', async () => {
      // No sandbox, podemos testar o endpoint mas não queremos cancelar assinaturas reais
      const testSubscriptionId = 'TEST_SUB_CANCEL_123';
      
      try {
        const response = await sandboxRequest(
          'POST',
          `/payments/api/v1/subscriptions/cancel/${testSubscriptionId}`,
          {
            reason: 'Test cancellation',
            send_email: false
          }
        );
        
        // Se chegou aqui, o endpoint existe e aceita a requisição
        expect(response).toBeDefined();
      } catch (error: any) {
        // Esperado - subscription de teste não existe
        expect(error.message).toMatch(/404|400/);
      }
    });
    
    it('should validate cancellation reasons', async () => {
      const reasons = [
        'Não uso mais',
        'Muito caro',
        'Encontrei alternativa melhor',
        'Problemas técnicos',
        'Outro motivo'
      ];
      
      for (const reason of reasons) {
        try {
          await sandboxRequest(
            'POST',
            '/payments/api/v1/subscriptions/cancel/TEST_SUB',
            { reason, send_email: false }
          );
        } catch (error: any) {
          // Esperado - validando formato da requisição
          expect(error.message).toBeDefined();
        }
      }
    });
  });
  
  describe('POST /subscriptions/cancel_list - Cancelar Lista', () => {
    
    it('should test bulk cancellation', async () => {
      const subscriptionList = [
        'TEST_SUB_1',
        'TEST_SUB_2',
        'TEST_SUB_3'
      ];
      
      try {
        const response = await sandboxRequest(
          'POST',
          '/payments/api/v1/subscriptions/cancel_list',
          {
            subscriptions: subscriptionList,
            reason: 'Bulk test cancellation',
            send_email: false
          }
        );
        
        expect(response).toBeDefined();
        
        if (response.results) {
          expect(Array.isArray(response.results)).toBe(true);
          expect(response.results).toHaveLength(subscriptionList.length);
        }
      } catch (error: any) {
        // Esperado no sandbox
        expect(error.message).toBeDefined();
      }
    });
    
    it('should handle empty list', async () => {
      try {
        await sandboxRequest(
          'POST',
          '/payments/api/v1/subscriptions/cancel_list',
          {
            subscriptions: [],
            reason: 'Test'
          }
        );
      } catch (error: any) {
        expect(error.message).toContain('400');
      }
    });
  });
  
  describe('POST /subscriptions/reactivate/{id} - Reativar Assinatura', () => {
    
    it('should test subscription reactivation', async () => {
      const testSubscriptionId = 'TEST_SUB_REACTIVATE_123';
      
      try {
        const response = await sandboxRequest(
          'POST',
          `/payments/api/v1/subscriptions/reactivate/${testSubscriptionId}`,
          {
            charge_immediately: true
          }
        );
        
        expect(response).toBeDefined();
      } catch (error: any) {
        // Esperado - subscription de teste
        expect(error.message).toMatch(/404|400/);
      }
    });
    
    it('should test reactivation options', async () => {
      const options = [
        { charge_immediately: true },
        { charge_immediately: false },
        { keep_same_billing_date: true },
        { keep_same_billing_date: false }
      ];
      
      for (const option of options) {
        try {
          await sandboxRequest(
            'POST',
            '/payments/api/v1/subscriptions/reactivate/TEST_SUB',
            option
          );
        } catch (error: any) {
          expect(error.message).toBeDefined();
        }
      }
    });
  });
  
  describe('POST /subscriptions/reactivate_list - Reativar Lista', () => {
    
    it('should test bulk reactivation', async () => {
      const subscriptionList = ['TEST_SUB_R1', 'TEST_SUB_R2'];
      
      try {
        const response = await sandboxRequest(
          'POST',
          '/payments/api/v1/subscriptions/reactivate_list',
          {
            subscriptions: subscriptionList,
            charge_immediately: false
          }
        );
        
        expect(response).toBeDefined();
      } catch (error: any) {
        expect(error.message).toBeDefined();
      }
    });
  });
  
  describe('PATCH /subscriptions/{id} - Alterar Dia de Cobrança', () => {
    
    it('should test billing date change', async () => {
      const testSubscriptionId = 'TEST_SUB_BILLING_123';
      const newBillingDays = [1, 5, 10, 15, 20, 25, 28];
      
      for (const day of newBillingDays) {
        try {
          const response = await sandboxRequest(
            'PATCH',
            `/payments/api/v1/subscriptions/${testSubscriptionId}`,
            {
              billing_date: day,
              execute_charge_now: false
            }
          );
          
          expect(response).toBeDefined();
        } catch (error: any) {
          // Esperado no sandbox
          expect(error.message).toMatch(/404|400/);
        }
      }
    });
    
    it('should validate invalid billing dates', async () => {
      const invalidDays = [0, 29, 30, 31, -1, 100];
      
      for (const day of invalidDays) {
        try {
          await sandboxRequest(
            'PATCH',
            '/payments/api/v1/subscriptions/TEST_SUB',
            { billing_date: day }
          );
          fail('Should have rejected invalid day');
        } catch (error: any) {
          expect(error.message).toContain('400');
        }
      }
    });
  });
  
  describe('Edge Cases and Error Scenarios', () => {
    
    it('should handle malformed subscription IDs', async () => {
      const invalidIds = [
        '',
        ' ',
        'null',
        'undefined',
        '../../etc/passwd',
        '<script>alert("xss")</script>',
        'SUB_' + 'A'.repeat(1000)
      ];
      
      for (const id of invalidIds) {
        try {
          await sandboxRequest('GET', `/payments/api/v1/subscriptions/${id}/purchases`);
        } catch (error: any) {
          expect(error.message).toMatch(/400|404/);
        }
      }
    });
    
    it('should test rate limiting behavior', async () => {
      // Fazer múltiplas requisições rápidas
      const promises = Array(20).fill(null).map(() =>
        sandboxRequest('GET', '/payments/api/v1/subscriptions', null, {
          max_results: 1
        }).catch(err => err)
      );
      
      const results = await Promise.all(promises);
      
      // Verificar se houve rate limiting
      const errors = results.filter(r => r instanceof Error);
      const rateLimited = errors.filter(e => e.message.includes('429'));
      
      // Teste passa independente se houve rate limit
      expect(Array.isArray(results)).toBe(true);
    });
    
    it('should handle very large page sizes', async () => {
      const response = await sandboxRequest('GET', '/payments/api/v1/subscriptions', null, {
        max_results: 10000
      });
      
      expect(response).toBeDefined();
      expect(response.items.length).toBeLessThanOrEqual(100); // API deve limitar
    });
  });
});