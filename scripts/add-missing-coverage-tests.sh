#!/bin/bash

# Script para adicionar testes focados em aumentar a cobertura para 100%

echo "🎯 Adicionando testes para aumentar cobertura para 100%..."

# 1. Criar teste para erro em loadOptions.ts
cat > __tests__/unit/methods/loadOptions.error-coverage.test.ts << 'EOF'
import { getProducts, getSubscriptionProducts, getEventProducts, getCouponsByProduct } from '../../../nodes/Hotmart/v1/methods/loadOptions';

describe('loadOptions Error Coverage', () => {
  describe('getProducts - error handling', () => {
    it('deve retornar erro quando não houver logger e falhar a requisição', async function() {
      const mockThis = {
        logger: undefined, // Sem logger para testar branch
        helpers: {
          httpRequestWithAuthentication: jest.fn().mockRejectedValue(new Error('Network error'))
        }
      };

      const result = await getProducts.call(mockThis as any);
      
      expect(result).toHaveLength(1);
      expect(result[0].name).toContain('[ERRO N/A] Network error');
      expect(result[0].value).toBe('erro');
    });

    it('deve processar erro com response data', async function() {
      const mockThis = {
        logger: { error: jest.fn() },
        helpers: {
          httpRequestWithAuthentication: jest.fn().mockRejectedValue({
            response: {
              data: { message: 'API Error' },
              status: 400
            }
          })
        }
      };

      const result = await getProducts.call(mockThis as any);
      
      expect(result).toHaveLength(1);
      expect(result[0].name).toBe('[ERRO 400] API Error');
      expect(mockThis.logger.error).toHaveBeenCalledWith(
        'Erro ao buscar produtos Hotmart',
        expect.objectContaining({
          error: 'API Error',
          statusCode: 400
        })
      );
    });

    it('deve adicionar mensagem quando não houver produtos (resposta vazia)', async function() {
      const mockThis = {
        logger: { info: jest.fn() },
        helpers: {
          httpRequestWithAuthentication: jest.fn().mockResolvedValue({})
        }
      };

      const result = await getProducts.call(mockThis as any);
      
      expect(result).toHaveLength(1);
      expect(result[0].name).toBe('[INFO] Nenhum produto encontrado');
      expect(result[0].value).toBe('');
    });

    it('deve adicionar mensagem quando items não for array', async function() {
      const mockThis = {
        logger: { info: jest.fn() },
        helpers: {
          httpRequestWithAuthentication: jest.fn().mockResolvedValue({
            items: null
          })
        }
      };

      const result = await getProducts.call(mockThis as any);
      
      expect(result).toHaveLength(1);
      expect(result[0].name).toBe('[INFO] Nenhum produto encontrado');
    });
  });

  describe('getSubscriptionProducts - error branches', () => {
    it('deve processar erro sem logger', async function() {
      const mockThis = {
        logger: undefined,
        helpers: {
          httpRequestWithAuthentication: jest.fn().mockRejectedValue({
            message: 'Connection failed'
          })
        }
      };

      const result = await getSubscriptionProducts.call(mockThis as any);
      
      expect(result).toHaveLength(1);
      expect(result[0].name).toContain('Connection failed');
    });

    it('deve processar produtos sem is_subscription', async function() {
      const mockThis = {
        logger: { info: jest.fn() },
        helpers: {
          httpRequestWithAuthentication: jest.fn().mockResolvedValue({
            items: [
              { id: '123', name: 'Produto Normal', is_subscription: false },
              { id: '456', name: 'Outro Produto' } // sem is_subscription
            ]
          })
        }
      };

      const result = await getSubscriptionProducts.call(mockThis as any);
      
      expect(result).toHaveLength(1);
      expect(result[0].name).toBe('[INFO] Nenhum produto de assinatura encontrado');
    });
  });

  describe('getEventProducts - edge cases', () => {
    it('deve adicionar mensagem quando já houver erro', async function() {
      const mockThis = {
        logger: { error: jest.fn() },
        helpers: {
          httpRequestWithAuthentication: jest.fn().mockRejectedValue(new Error('API Down'))
        }
      };

      const result = await getEventProducts.call(mockThis as any);
      
      expect(result).toHaveLength(2);
      expect(result[0].name).toBe('[ERRO] Não foi possível buscar eventos');
      expect(result[1].name).toBe('Nenhum evento (ETICKET) encontrado');
    });
  });

  describe('getCouponsByProduct - branch coverage', () => {
    it('deve retornar array vazio quando nenhum cupom for encontrado', async function() {
      const mockThis = {
        logger: { error: jest.fn() },
        getCurrentNodeParameter: jest.fn().mockReturnValue('123'),
        helpers: {
          httpRequestWithAuthentication: jest.fn().mockResolvedValue({
            items: null
          })
        }
      };

      const result = await getCouponsByProduct.call(mockThis as any);
      
      expect(result).toHaveLength(1);
      expect(result[0].name).toBe('Nenhum cupom encontrado');
    });

    it('deve processar cupom sem discount', async function() {
      const mockThis = {
        logger: { error: jest.fn() },
        getCurrentNodeParameter: jest.fn().mockReturnValue('123'),
        helpers: {
          httpRequestWithAuthentication: jest.fn().mockResolvedValue({
            items: [{
              id: '456',
              coupon_code: 'TEST',
              discount: null,
              status: null
            }]
          })
        }
      };

      const result = await getCouponsByProduct.call(mockThis as any);
      
      expect(result).toHaveLength(1);
      expect(result[0].name).toBe('TEST -  (unknown)');
    });
  });
});
EOF

# 2. Criar teste para branches de filtros manuais em sales operations
cat > __tests__/unit/actions/sales/getHistoricoVendas.manual-filters.test.ts << 'EOF'
import { execute } from '../../../../nodes/Hotmart/v1/actions/sales/getHistoricoVendas.operation';
import type { IExecuteFunctions } from 'n8n-workflow';

describe('getHistoricoVendas - Manual Filters Coverage', () => {
  let mockThis: Partial<IExecuteFunctions>;

  beforeEach(() => {
    mockThis = {
      getNodeParameter: jest.fn(),
      logger: {
        debug: jest.fn(),
        warn: jest.fn(),
        error: jest.fn()
      } as any,
      helpers: {
        httpRequestWithAuthentication: jest.fn().mockResolvedValue({
          items: [{ id: 1, transaction: 'TEST' }],
          page_info: { total_results: 1 }
        })
      } as any,
      continueOnFail: jest.fn().mockReturnValue(false)
    };
  });

  describe('Validação de campos manuais', () => {
    it('deve lançar erro para transactionStatusManual inválido', async () => {
      (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string) => {
        const params: Record<string, any> = {
          returnAll: false,
          transactionStatusMode: 'manual',
          transactionStatusManual: 'invalid-status', // minúsculas
          paymentTypeMode: 'all',
          commissionAsMode: 'all',
          productFilterMode: 'all',
          quickPeriod: 'last30Days',
          filters: {},
          limit: 50,
          maxResults: 100
        };
        return params[param] || '';
      });

      await expect(execute.call(mockThis as any, [])).rejects.toThrow(
        'Status da transação inválido: "invalid-status"'
      );
    });

    it('deve lançar erro para paymentTypeManual inválido', async () => {
      (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string) => {
        const params: Record<string, any> = {
          returnAll: false,
          transactionStatusMode: 'all',
          paymentTypeMode: 'manual',
          paymentTypeManual: 'cartao-credito', // formato inválido
          commissionAsMode: 'all',
          productFilterMode: 'all',
          quickPeriod: 'last30Days',
          filters: {},
          limit: 50,
          maxResults: 100
        };
        return params[param] || '';
      });

      await expect(execute.call(mockThis as any, [])).rejects.toThrow(
        'Tipo de pagamento inválido: "cartao-credito"'
      );
    });

    it('deve lançar erro para commissionAsManual inválido', async () => {
      (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string) => {
        const params: Record<string, any> = {
          returnAll: false,
          transactionStatusMode: 'all',
          paymentTypeMode: 'all',
          commissionAsMode: 'manual',
          commissionAsManual: 'produtor@afiliado', // caractere inválido
          productFilterMode: 'all',
          quickPeriod: 'last30Days',
          filters: {},
          limit: 50,
          maxResults: 100
        };
        return params[param] || '';
      });

      await expect(execute.call(mockThis as any, [])).rejects.toThrow(
        'Comissionado como inválido: "produtor@afiliado"'
      );
    });

    it('deve lançar erro para productIdManual não numérico', async () => {
      (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string) => {
        const params: Record<string, any> = {
          returnAll: false,
          transactionStatusMode: 'all',
          paymentTypeMode: 'all',
          commissionAsMode: 'all',
          productFilterMode: 'manual',
          productIdManual: 'ABC123', // não numérico
          quickPeriod: 'last30Days',
          filters: {},
          limit: 50,
          maxResults: 100
        };
        return params[param] || '';
      });

      await expect(execute.call(mockThis as any, [])).rejects.toThrow(
        'ID do produto inválido: "ABC123"'
      );
    });
  });

  describe('Processamento de dateRange', () => {
    it('deve processar dateRange JSON válido', async () => {
      (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string) => {
        const params: Record<string, any> = {
          returnAll: false,
          transactionStatusMode: 'all',
          paymentTypeMode: 'all',
          commissionAsMode: 'all',
          productFilterMode: 'all',
          quickPeriod: 'custom',
          filters: {
            dateRange: JSON.stringify({
              start: '2024-01-01T00:00:00.000Z',
              end: '2024-01-31T23:59:59.999Z'
            })
          },
          limit: 50,
          maxResults: 100
        };
        return params[param] || '';
      });

      const result = await execute.call(mockThis as any, []);
      
      const callArgs = (mockThis.helpers as any).httpRequestWithAuthentication.mock.calls[0][2];
      expect(callArgs.qs.start_date).toBe(1704067200000);
      expect(callArgs.qs.end_date).toBe(1706745599999);
    });

    it('deve ignorar dateRange JSON inválido', async () => {
      (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string) => {
        const params: Record<string, any> = {
          returnAll: false,
          transactionStatusMode: 'all',
          paymentTypeMode: 'all',
          commissionAsMode: 'all',
          productFilterMode: 'all',
          quickPeriod: 'last30Days',
          filters: {
            dateRange: 'invalid-json'
          },
          limit: 50,
          maxResults: 100
        };
        return params[param] || '';
      });

      const result = await execute.call(mockThis as any, []);
      
      expect(mockThis.logger?.warn).toHaveBeenCalled();
      expect(result).toHaveLength(1);
    });
  });

  describe('Período não reconhecido', () => {
    it('deve logar warning para período não reconhecido', async () => {
      (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string) => {
        const params: Record<string, any> = {
          returnAll: false,
          transactionStatusMode: 'all',
          paymentTypeMode: 'all',
          commissionAsMode: 'all',
          productFilterMode: 'all',
          quickPeriod: 'unknownPeriod',
          filters: {},
          limit: 50,
          maxResults: 100
        };
        return params[param] || '';
      });

      await execute.call(mockThis as any, []);
      
      expect(mockThis.logger?.warn).toHaveBeenCalledWith(
        'Período rápido não reconhecido: unknownPeriod'
      );
    });
  });
});
EOF

# 3. Criar teste para períodos especiais em getSummary
cat > __tests__/unit/actions/subscription/getSummary.special-periods.test.ts << 'EOF'
import { execute } from '../../../../nodes/Hotmart/v1/actions/subscription/getSummary.operation';
import type { IExecuteFunctions } from 'n8n-workflow';

describe('getSummary - Special Periods Coverage', () => {
  let mockThis: Partial<IExecuteFunctions>;

  beforeEach(() => {
    mockThis = {
      getNodeParameter: jest.fn(),
      logger: {
        debug: jest.fn(),
        warn: jest.fn()
      } as any,
      helpers: {
        httpRequestWithAuthentication: jest.fn().mockResolvedValue({
          items: [{ id: 1, product_name: 'Test' }],
          page_info: { total_results: 1 }
        })
      } as any,
      continueOnFail: jest.fn().mockReturnValue(false)
    };
  });

  describe('Períodos especiais', () => {
    it('deve processar renewalPeriod corretamente', async () => {
      (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string) => {
        const params: Record<string, any> = {
          returnAll: false,
          productMode: 'all',
          quickPeriod: 'renewalPeriod',
          filters: {},
          limit: 50,
          maxResults: 100
        };
        return params[param] || '';
      });

      await execute.call(mockThis as any, []);
      
      const callArgs = (mockThis.helpers as any).httpRequestWithAuthentication.mock.calls[0][2];
      
      // Verifica que usou período de 90 dias
      expect(callArgs.qs.accession_date).toBeDefined();
      expect(callArgs.qs.end_accession_date).toBeDefined();
      
      const startDate = new Date(callArgs.qs.accession_date);
      const endDate = new Date(callArgs.qs.end_accession_date);
      const diffDays = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
      
      expect(diffDays).toBeGreaterThanOrEqual(89);
      expect(diffDays).toBeLessThanOrEqual(91);
    });

    it('deve processar renewal30Days corretamente', async () => {
      (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string) => {
        const params: Record<string, any> = {
          returnAll: false,
          productMode: 'all',
          quickPeriod: 'renewal30Days',
          filters: {},
          limit: 50,
          maxResults: 100
        };
        return params[param] || '';
      });

      await execute.call(mockThis as any, []);
      
      const callArgs = (mockThis.helpers as any).httpRequestWithAuthentication.mock.calls[0][2];
      
      // Também deve usar período de 90 dias como alternativa
      expect(callArgs.qs.accession_date).toBeDefined();
      expect(callArgs.qs.end_accession_date).toBeDefined();
    });

    it('deve processar recentCancellations corretamente', async () => {
      (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string) => {
        const params: Record<string, any> = {
          returnAll: false,
          productMode: 'all',
          quickPeriod: 'recentCancellations',
          filters: {},
          limit: 50,
          maxResults: 100
        };
        return params[param] || '';
      });

      await execute.call(mockThis as any, []);
      
      const callArgs = (mockThis.helpers as any).httpRequestWithAuthentication.mock.calls[0][2];
      
      // Deve definir datas de criação como aproximação
      expect(callArgs.qs.accession_date).toBeDefined();
      expect(callArgs.qs.end_accession_date).toBeDefined();
    });

    it('deve processar divider corretamente (ignorando)', async () => {
      (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string) => {
        const params: Record<string, any> = {
          returnAll: false,
          productMode: 'all',
          quickPeriod: '_divider_renewals',
          filters: {},
          limit: 50,
          maxResults: 100
        };
        return params[param] || '';
      });

      await execute.call(mockThis as any, []);
      
      const callArgs = (mockThis.helpers as any).httpRequestWithAuthentication.mock.calls[0][2];
      
      // Não deve definir datas quando for divider
      expect(callArgs.qs.accession_date).toBeUndefined();
      expect(callArgs.qs.end_accession_date).toBeUndefined();
    });
  });

  describe('Logger opcional', () => {
    it('deve funcionar sem logger', async () => {
      mockThis.logger = undefined;
      
      (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string) => {
        const params: Record<string, any> = {
          returnAll: false,
          productMode: 'all',
          quickPeriod: 'last30Days',
          filters: {},
          limit: 50,
          maxResults: 100
        };
        return params[param] || '';
      });

      const result = await execute.call(mockThis as any, []);
      
      expect(result[0]).toHaveLength(1);
      expect(result[0][0].json).toHaveProperty('id', 1);
    });
  });
});
EOF

# 4. Criar teste para filtros opcionais em getTransactions
cat > __tests__/unit/actions/subscription/getTransactions.optional-filters.test.ts << 'EOF'
import { execute } from '../../../../nodes/Hotmart/v1/actions/subscription/getTransactions.operation';
import type { IExecuteFunctions } from 'n8n-workflow';

describe('getTransactions - Optional Filters Coverage', () => {
  let mockThis: Partial<IExecuteFunctions>;

  beforeEach(() => {
    mockThis = {
      getNodeParameter: jest.fn(),
      logger: {
        debug: jest.fn()
      } as any,
      helpers: {
        httpRequestWithAuthentication: jest.fn().mockResolvedValue({
          items: [{ id: 1, transaction: 'TEST' }],
          page_info: { total_results: 1 }
        })
      } as any,
      continueOnFail: jest.fn().mockReturnValue(false)
    };
  });

  describe('Filtros com valores vazios', () => {
    it('deve ignorar filtros com strings vazias', async () => {
      (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string) => {
        const params: Record<string, any> = {
          returnAll: false,
          productMode: 'all',
          statusMode: 'manual',
          statusManual: '  ', // espaços em branco
          billingTypeMode: 'manual',
          billingTypeManual: '', // vazio
          recurrencyStatusMode: 'all',
          purchaseStatusMode: 'all',
          paymentTypeMode: 'all',
          quickPeriod: 'last30Days',
          additionalFilters: {
            transaction: '',
            subscriber_name: '   ',
            offer_code: undefined
          },
          limit: 50,
          maxResults: 100
        };
        return params[param] || '';
      });

      await execute.call(mockThis as any, []);
      
      const callArgs = (mockThis.helpers as any).httpRequestWithAuthentication.mock.calls[0][2];
      
      // Verifica que filtros vazios não foram incluídos
      expect(callArgs.qs.subscription_status).toBeUndefined();
      expect(callArgs.qs.billing_type).toBeUndefined();
      expect(callArgs.qs.transaction).toBeUndefined();
      expect(callArgs.qs.subscriber_name).toBeUndefined();
      expect(callArgs.qs.offer_code).toBeUndefined();
    });

    it('deve processar múltiplos status de array vazio', async () => {
      (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string) => {
        const params: Record<string, any> = {
          returnAll: false,
          productMode: 'all',
          statusMode: 'list',
          status: [], // array vazio
          billingTypeMode: 'all',
          recurrencyStatusMode: 'all',
          purchaseStatusMode: 'list',
          purchase_status: [], // array vazio
          paymentTypeMode: 'all',
          quickPeriod: 'last30Days',
          additionalFilters: {},
          limit: 50,
          maxResults: 100
        };
        return params[param] || '';
      });

      await execute.call(mockThis as any, []);
      
      const callArgs = (mockThis.helpers as any).httpRequestWithAuthentication.mock.calls[0][2];
      
      // Arrays vazios não devem gerar parâmetros
      expect(callArgs.qs.subscription_status).toBeUndefined();
      expect(callArgs.qs.purchase_status).toBeUndefined();
    });
  });

  describe('Períodos automáticos com filtros', () => {
    it('deve aplicar filtro automático para successfulCharges7Days', async () => {
      (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string) => {
        const params: Record<string, any> = {
          returnAll: false,
          productMode: 'all',
          statusMode: 'all',
          billingTypeMode: 'all',
          recurrencyStatusMode: 'all',
          purchaseStatusMode: 'all',
          paymentTypeMode: 'all',
          quickPeriod: 'successfulCharges7Days',
          additionalFilters: {},
          limit: 50,
          maxResults: 100
        };
        return params[param] || '';
      });

      await execute.call(mockThis as any, []);
      
      const callArgs = (mockThis.helpers as any).httpRequestWithAuthentication.mock.calls[0][2];
      
      expect(callArgs.qs.purchase_status).toBe('APPROVED');
      expect(callArgs.qs.transaction_date).toBeDefined();
      expect(callArgs.qs.end_transaction_date).toBeDefined();
    });

    it('deve aplicar filtro automático para failedCharges7Days', async () => {
      (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string) => {
        const params: Record<string, any> = {
          returnAll: false,
          productMode: 'all',
          statusMode: 'all',
          billingTypeMode: 'all',
          recurrencyStatusMode: 'all',
          purchaseStatusMode: 'all',
          paymentTypeMode: 'all',
          quickPeriod: 'failedCharges7Days',
          additionalFilters: {},
          limit: 50,
          maxResults: 100
        };
        return params[param] || '';
      });

      await execute.call(mockThis as any, []);
      
      const callArgs = (mockThis.helpers as any).httpRequestWithAuthentication.mock.calls[0][2];
      
      expect(callArgs.qs.purchase_status).toBe('CANCELLED');
    });

    it('deve aplicar filtro automático para pendingPayments', async () => {
      (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string) => {
        const params: Record<string, any> = {
          returnAll: false,
          productMode: 'all',
          statusMode: 'all',
          billingTypeMode: 'all',
          recurrencyStatusMode: 'all',
          purchaseStatusMode: 'all',
          paymentTypeMode: 'all',
          quickPeriod: 'pendingPayments',
          additionalFilters: {},
          limit: 50,
          maxResults: 100
        };
        return params[param] || '';
      });

      await execute.call(mockThis as any, []);
      
      const callArgs = (mockThis.helpers as any).httpRequestWithAuthentication.mock.calls[0][2];
      
      expect(callArgs.qs.purchase_status).toBe('WAITING_PAYMENT');
    });

    it('deve aplicar filtro automático para chargebacks30Days', async () => {
      (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string) => {
        const params: Record<string, any> = {
          returnAll: false,
          productMode: 'all',
          statusMode: 'all',
          billingTypeMode: 'all',
          recurrencyStatusMode: 'all',
          purchaseStatusMode: 'all',
          paymentTypeMode: 'all',
          quickPeriod: 'chargebacks30Days',
          additionalFilters: {},
          limit: 50,
          maxResults: 100
        };
        return params[param] || '';
      });

      await execute.call(mockThis as any, []);
      
      const callArgs = (mockThis.helpers as any).httpRequestWithAuthentication.mock.calls[0][2];
      
      expect(callArgs.qs.purchase_status).toBe('CHARGEBACK');
    });

    it('deve aplicar filtro automático para refunds30Days', async () => {
      (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string) => {
        const params: Record<string, any> = {
          returnAll: false,
          productMode: 'all',
          statusMode: 'all',
          billingTypeMode: 'all',
          recurrencyStatusMode: 'all',
          purchaseStatusMode: 'all',
          paymentTypeMode: 'all',
          quickPeriod: 'refunds30Days',
          additionalFilters: {},
          limit: 50,
          maxResults: 100
        };
        return params[param] || '';
      });

      await execute.call(mockThis as any, []);
      
      const callArgs = (mockThis.helpers as any).httpRequestWithAuthentication.mock.calls[0][2];
      
      expect(callArgs.qs.purchase_status).toBe('REFUNDED');
    });
  });

  describe('Logger opcional', () => {
    it('deve funcionar sem logger para last30Days', async () => {
      mockThis.logger = undefined;
      
      (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string) => {
        const params: Record<string, any> = {
          returnAll: false,
          productMode: 'all',
          statusMode: 'all',
          billingTypeMode: 'all',
          recurrencyStatusMode: 'all',
          purchaseStatusMode: 'all',
          paymentTypeMode: 'all',
          quickPeriod: 'last30Days',
          additionalFilters: {},
          limit: 50,
          maxResults: 100
        };
        return params[param] || '';
      });

      const result = await execute.call(mockThis as any, []);
      
      expect(result[0]).toHaveLength(1);
      expect(result[0][0].json).toHaveProperty('id', 1);
    });

    it('deve funcionar sem logger para outros períodos', async () => {
      mockThis.logger = undefined;
      
      (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string) => {
        const params: Record<string, any> = {
          returnAll: false,
          productMode: 'all',
          statusMode: 'all',
          billingTypeMode: 'all',
          recurrencyStatusMode: 'all',
          purchaseStatusMode: 'all',
          paymentTypeMode: 'all',
          quickPeriod: 'successfulCharges7Days',
          additionalFilters: {},
          limit: 50,
          maxResults: 100
        };
        return params[param] || '';
      });

      const result = await execute.call(mockThis as any, []);
      
      expect(result[0]).toHaveLength(1);
    });
  });
});
EOF

# 5. Tornar executável e mostrar instruções
chmod +x scripts/add-missing-coverage-tests.sh

echo "✅ Script criado com sucesso!"
echo ""
echo "📝 Arquivos de teste criados:"
echo "  - __tests__/unit/methods/loadOptions.error-coverage.test.ts"
echo "  - __tests__/unit/actions/sales/getHistoricoVendas.manual-filters.test.ts"
echo "  - __tests__/unit/actions/subscription/getSummary.special-periods.test.ts"
echo "  - __tests__/unit/actions/subscription/getTransactions.optional-filters.test.ts"
echo ""
echo "🚀 Para executar os novos testes:"
echo "  npm test"
echo ""
echo "📊 Para verificar a cobertura atualizada:"
echo "  npm run test:coverage"
echo ""
echo "🎯 Estes testes focam especificamente em:"
echo "  1. Branches de erro em loadOptions.ts (logger undefined, respostas vazias)"
echo "  2. Validação de campos manuais em sales operations"
echo "  3. Períodos especiais em getSummary (renewal, cancellations)"
echo "  4. Filtros opcionais vazios em getTransactions"