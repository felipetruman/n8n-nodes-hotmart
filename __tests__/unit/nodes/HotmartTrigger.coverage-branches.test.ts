import { IWebhookFunctions } from 'n8n-workflow';
import { HotmartTrigger } from '../../../n8n-hotmart/nodes/Hotmart/HotmartTrigger.node';

describe('HotmartTrigger - Branch Coverage Tests', () => {
  let mockWebhookFunctions: IWebhookFunctions;
  let hotmartTrigger: HotmartTrigger;

  beforeEach(() => {
    hotmartTrigger = new HotmartTrigger();
    
    const mockResponse = {
      status: jest.fn().mockReturnThis(),
      send: jest.fn().mockReturnThis(),
      end: jest.fn().mockReturnThis(),
    };

    mockWebhookFunctions = {
      getNodeParameter: jest.fn(),
      getHeaderData: jest.fn().mockReturnValue({ 'x-hotmart-event': 'PURCHASE_APPROVED' }),
      getRequestObject: jest.fn().mockReturnValue({ headers: { 'x-hotmart-event': 'PURCHASE_APPROVED' } }),
      helpers: {
        returnJsonArray: jest.fn((data) => data),
      },
      getNode: jest.fn().mockReturnValue({ name: 'HotmartTrigger' }),
      getWorkflow: jest.fn(),
      getBodyData: jest.fn(),
      getWorkflowStaticData: jest.fn().mockReturnValue({}),
      getResponseObject: jest.fn().mockReturnValue(mockResponse),
      logger: {
        debug: jest.fn(),
        error: jest.fn(),
        info: jest.fn(),
        warn: jest.fn(),
      },
    } as any;
  });

  describe('webhook method - uncovered branches', () => {
    it('should handle triggerMode smart', async () => {
      // Branch: triggerMode === 'standard' ? 'HotmartTrigger' : 'HotmartSmartTrigger'
      mockWebhookFunctions.getNodeParameter = jest.fn()
        .mockImplementation((param) => {
          if (param === 'triggerMode') return 'smart';
          if (param === 'events') return ['PURCHASE_APPROVED'];
          if (param === 'getFullData') return true;
          return undefined;
        });

      mockWebhookFunctions.getBodyData = jest.fn().mockReturnValue({
        event: 'PURCHASE_APPROVED',
        data: {
          purchase: {
            transaction: 'TEST123',
            status: 'APPROVED'
          }
        }
      });

      const result = await hotmartTrigger.webhook.call(mockWebhookFunctions);
      expect(result).toBeDefined();
    });

    it('should handle missing event name in body', async () => {
      // Branch: eventName || 'undefined'
      mockWebhookFunctions.getNodeParameter = jest.fn()
        .mockImplementation((param) => {
          if (param === 'triggerMode') return 'standard';
          if (param === 'events') return ['all'];
          if (param === 'getFullData') return true;
          return undefined;
        });

      mockWebhookFunctions.getHeaderData = jest.fn().mockReturnValue({});
      mockWebhookFunctions.getRequestObject = jest.fn().mockReturnValue({ headers: {} });
      mockWebhookFunctions.getBodyData = jest.fn().mockReturnValue({
        // Missing event field
        data: {
          purchase: {
            transaction: 'TEST123'
          }
        }
      });

      const result = await hotmartTrigger.webhook.call(mockWebhookFunctions);
      expect(result).toBeDefined();
    });

    it('should handle missing data object', async () => {
      // Branch: ((bodyData as IDataObject).data as IDataObject) || {}
      mockWebhookFunctions.getNodeParameter = jest.fn()
        .mockImplementation((param) => {
          if (param === 'triggerMode') return 'standard';
          if (param === 'events') return ['all'];
          if (param === 'getFullData') return true;
          return undefined;
        });

      mockWebhookFunctions.getBodyData = jest.fn().mockReturnValue({
        event: 'PURCHASE_APPROVED',
        // Missing data field
      });

      const result = await hotmartTrigger.webhook.call(mockWebhookFunctions);
      expect(result).toBeDefined();
    });

    it('should handle missing event config properties', async () => {
      // Branches: eventConfig?.displayName, eventConfig?.category
      mockWebhookFunctions.getNodeParameter = jest.fn()
        .mockImplementation((param) => {
          if (param === 'triggerMode') return 'standard';
          if (param === 'events') return ['all'];
          if (param === 'getFullData') return true;
          return undefined;
        });

      // Use an unknown event that doesn't have config
      mockWebhookFunctions.getBodyData = jest.fn().mockReturnValue({
        event: 'UNKNOWN_EVENT',
        data: {
          test: 'data'
        }
      });

      const result = await hotmartTrigger.webhook.call(mockWebhookFunctions);
      expect(result).toBeDefined();
    });

    it('should handle super smart mode with non-purchase event', async () => {
      // Branch for payment data when not a purchase event
      mockWebhookFunctions.getNodeParameter = jest.fn()
        .mockImplementation((param) => {
          if (param === 'triggerMode') return 'superSmart';
          if (param === 'events') return ['all'];
          if (param === 'getFullData') return true;
          return undefined;
        });

      mockWebhookFunctions.getBodyData = jest.fn().mockReturnValue({
        event: 'SUBSCRIPTION_CANCELLATION',
        data: {
          subscription: {
            subscriber: {
              code: 'SUB123'
            }
          }
        }
      });

      const result = await hotmartTrigger.webhook.call(mockWebhookFunctions);
      expect(result).toBeDefined();
    });

    it('should handle subscription without subscriber code', async () => {
      // Branch: ((dataObj.subscription as IDataObject)?.subscriber as IDataObject)?.code
      mockWebhookFunctions.getNodeParameter = jest.fn()
        .mockImplementation((param) => {
          if (param === 'triggerMode') return 'superSmart';
          if (param === 'events') return ['all'];
          if (param === 'getFullData') return true;
          return undefined;
        });

      mockWebhookFunctions.getBodyData = jest.fn().mockReturnValue({
        event: 'SUBSCRIPTION_CANCELLATION',
        data: {
          subscription: {
            // Missing subscriber
          }
        }
      });

      const result = await hotmartTrigger.webhook.call(mockWebhookFunctions);
      expect(result).toBeDefined();
    });

    it('should handle purchase without is_subscription', async () => {
      // Branch: (dataObj.purchase as IDataObject)?.is_subscription
      mockWebhookFunctions.getNodeParameter = jest.fn()
        .mockImplementation((param) => {
          if (param === 'triggerMode') return 'superSmart';
          if (param === 'events') return ['all'];
          if (param === 'getFullData') return true;
          return undefined;
        });

      mockWebhookFunctions.getBodyData = jest.fn().mockReturnValue({
        event: 'PURCHASE_APPROVED',
        data: {
          purchase: {
            transaction: 'TEST123',
            // Missing is_subscription
          }
        }
      });

      const result = await hotmartTrigger.webhook.call(mockWebhookFunctions);
      expect(result).toBeDefined();
    });

    it('should handle purchase without payment data', async () => {
      // Branch: ((dataObj.purchase as IDataObject)?.payment as IDataObject)
      mockWebhookFunctions.getNodeParameter = jest.fn()
        .mockImplementation((param) => {
          if (param === 'triggerMode') return 'superSmart';
          if (param === 'events') return ['all'];
          if (param === 'getFullData') return true;
          return undefined;
        });

      mockWebhookFunctions.getBodyData = jest.fn().mockReturnValue({
        event: 'PURCHASE_APPROVED',
        data: {
          purchase: {
            transaction: 'TEST123',
            // Missing payment
          }
        }
      });

      const result = await hotmartTrigger.webhook.call(mockWebhookFunctions);
      expect(result).toBeDefined();
    });

    it('should handle unknown event in smart mode', async () => {
      // Branch: eventMapping[eventName] ?? -1
      mockWebhookFunctions.getNodeParameter = jest.fn()
        .mockImplementation((param) => {
          if (param === 'triggerMode') return 'smart';
          if (param === 'events') return ['all'];
          if (param === 'getFullData') return true;
          return undefined;
        });

      mockWebhookFunctions.getBodyData = jest.fn().mockReturnValue({
        event: 'UNKNOWN_EVENT_TYPE',
        data: {
          test: 'data'
        }
      });

      const result = await hotmartTrigger.webhook.call(mockWebhookFunctions);
      expect(result).toBeDefined();
    });
  });
});