import { execute } from '../../../../n8n-hotmart/nodes/Hotmart/v1/actions/subscription/getAll.operation';
import { createMockExecuteFunctions } from '../../../helpers/testHelpers';
import * as requestTyped from '../../../../n8n-hotmart/nodes/Hotmart/v1/transport/requestTyped';
import { SubscriptionBuilder } from '../../../builders';
import { IExecuteFunctions } from 'n8n-workflow';

jest.mock('../../../../n8n-hotmart/nodes/Hotmart/v1/transport/requestTyped');

describe('Subscription getAll - Using Builder Pattern', () => {
  let mockThis: IExecuteFunctions;
  let mockHotmartApiRequestTyped: jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
    mockThis = createMockExecuteFunctions();
    mockThis.getNode = jest.fn().mockReturnValue({ name: 'Hotmart' });
    mockThis.continueOnFail = jest.fn().mockReturnValue(false);
    mockThis.logger = {
      debug: jest.fn(),
      error: jest.fn(),
      info: jest.fn(),
      warn: jest.fn(),
    };
    
    mockHotmartApiRequestTyped = requestTyped.hotmartApiRequestTyped as jest.Mock;
  });

  describe('Builder Pattern Examples', () => {
    it('should handle mixed status subscriptions', async () => {
      // Arrange - Using builder to create test data
      const mixedSubscriptions = SubscriptionBuilder.mixedStatusList();
      
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            returnAll: false,
            limit: 10,
            maxResults: 10,
            productMode: 'all',
            statusMode: 'all',
            filters: {}
          };
          return params[param] !== undefined ? params[param] : '';
        });

      mockHotmartApiRequestTyped.mockResolvedValueOnce({
        items: mixedSubscriptions,
        page_info: { total_results: mixedSubscriptions.length }
      });

      // Act
      const result = await execute.call(mockThis, [{ json: {} }]);

      // Assert
      expect(result[0]).toHaveLength(mixedSubscriptions.length + 1); // +1 for metadata
      expect(result[0][0].json.metadata).toBeDefined();
      
      // Verify different statuses
      const statuses = result[0].slice(1).map((item: any) => item.json.status);
      expect(statuses).toContain('ACTIVE');
      expect(statuses).toContain('TRIAL');
      expect(statuses).toContain('CANCELED');
      expect(statuses).toContain('DELAYED');
      expect(statuses).toContain('INACTIVE');
    });

    it('should handle paginated subscriptions', async () => {
      // Arrange - Create paginated data
      const pages = SubscriptionBuilder.paginatedList(50, 120);
      
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            returnAll: true,
            productMode: 'all',
            statusMode: 'all',
            filters: {}
          };
          return params[param] !== undefined ? params[param] : '';
        });

      // Mock multiple API calls for pagination
      mockHotmartApiRequestTyped
        .mockResolvedValueOnce({
          items: pages[0],
          page_info: { 
            total_results: 120,
            next_page_token: 'page2'
          }
        })
        .mockResolvedValueOnce({
          items: pages[1],
          page_info: { 
            total_results: 120,
            next_page_token: 'page3'
          }
        })
        .mockResolvedValueOnce({
          items: pages[2],
          page_info: { 
            total_results: 120,
            next_page_token: null
          }
        });

      // Act
      const result = await execute.call(mockThis, [{ json: {} }]);

      // Assert
      expect(mockHotmartApiRequestTyped).toHaveBeenCalledTimes(3);
      expect(result[0]).toHaveLength(121); // 120 items + 1 metadata
      expect(result[0][0].json.metadata.pagination.items_returned).toBe(120);
    });

    it('should handle custom subscription scenarios', async () => {
      // Arrange - Create custom subscriptions
      const customSubscriptions = [
        SubscriptionBuilder
          .aSubscription()
          .withStatus('ACTIVE')
          .withPlan(1, 'Monthly Plan', 49.90, 30)
          .withSubscriber('john@example.com', 'John Doe')
          .withProduct(123, 'Online Course')
          .withPaymentMethod('CREDIT_CARD', 1)
          .build(),
        
        SubscriptionBuilder
          .aSubscription()
          .inTrial()
          .withPlan(2, 'Premium Plan', 99.90, 30)
          .withSubscriber('jane@example.com', 'Jane Smith')
          .withProduct(456, 'Premium Course')
          .build(),
        
        SubscriptionBuilder
          .aSubscription()
          .canceled(Date.now() - 7 * 24 * 60 * 60 * 1000) // Canceled 7 days ago
          .withPlan(3, 'Basic Plan', 29.90, 30)
          .withSubscriber('bob@example.com', 'Bob Wilson')
          .build()
      ];

      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            returnAll: false,
            limit: 10,
            maxResults: 10,
            productMode: 'all',
            statusMode: 'all',
            filters: {}
          };
          return params[param] !== undefined ? params[param] : '';
        });

      mockHotmartApiRequestTyped.mockResolvedValueOnce({
        items: customSubscriptions,
        page_info: { total_results: customSubscriptions.length }
      });

      // Act
      const result = await execute.call(mockThis, [{ json: {} }]);

      // Assert
      expect(result[0]).toHaveLength(customSubscriptions.length + 1);
      
      // Verify custom data
      const activeSubscription = result[0].find((item: any) => 
        item.json.subscriber?.email === 'john@example.com'
      );
      expect(activeSubscription).toBeDefined();
      expect(activeSubscription.json.status).toBe('ACTIVE');
      expect(activeSubscription.json.plan.name).toBe('Monthly Plan');
      
      const trialSubscription = result[0].find((item: any) => 
        item.json.subscriber?.email === 'jane@example.com'
      );
      expect(trialSubscription).toBeDefined();
      expect(trialSubscription.json.status).toBe('TRIAL');
      expect(trialSubscription.json.trial_period_days).toBe(7);
    });

    it('should handle bulk subscription generation', async () => {
      // Arrange - Generate many subscriptions
      const bulkSubscriptions = SubscriptionBuilder
        .aSubscription()
        .withStatus('ACTIVE')
        .buildMany(100, (sub, index) => {
          // Customize each subscription
          sub.product.id = 1000 + index;
          sub.purchase.price.value = 50 + (index * 10);
          
          // Every 10th subscription is delayed
          if (index % 10 === 0) {
            sub.status = 'DELAYED';
          }
          
          // Every 5th subscription is trial
          if (index % 5 === 0 && index % 10 !== 0) {
            sub.status = 'TRIAL';
          }
        });

      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            returnAll: false,
            limit: 100,
            maxResults: 100,
            productMode: 'all',
            statusMode: 'all',
            filters: {}
          };
          return params[param] !== undefined ? params[param] : '';
        });

      mockHotmartApiRequestTyped.mockResolvedValueOnce({
        items: bulkSubscriptions,
        page_info: { total_results: bulkSubscriptions.length }
      });

      // Act
      const result = await execute.call(mockThis, [{ json: {} }]);

      // Assert
      expect(result[0]).toHaveLength(101); // 100 + metadata
      
      // Count statuses
      const statusCounts = result[0].slice(1).reduce((acc: any, item: any) => {
        acc[item.json.status] = (acc[item.json.status] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);
      
      expect(statusCounts['DELAYED']).toBe(10); // Every 10th
      expect(statusCounts['TRIAL']).toBe(10); // Every 5th (except 10th)
      expect(statusCounts['ACTIVE']).toBe(80); // The rest
    });
  });
});