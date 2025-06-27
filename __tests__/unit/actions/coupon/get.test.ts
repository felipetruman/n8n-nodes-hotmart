import { execute } from '../../../../n8n-hotmart/nodes/Hotmart/v1/actions/coupon/get.operation';
import { createMockExecuteFunction } from '../../../helpers/mocks';
import type { IExecuteFunctions } from 'n8n-workflow';

// Mock the request module
jest.mock('../../../../n8n-hotmart/nodes/Hotmart/v1/transport/requestTyped');

import * as requestTyped from '../../../../n8n-hotmart/nodes/Hotmart/v1/transport/requestTyped';

describe('Coupon get operation', () => {
  let mockThis: IExecuteFunctions;
  let mockHotmartApiRequestTyped: jest.Mock;

  beforeEach(() => {
    mockThis = createMockExecuteFunction();
    jest.clearAllMocks();
    
    // Mock logger
    mockThis.logger = {
      debug: jest.fn(),
      error: jest.fn(),
      info: jest.fn(),
      warn: jest.fn(),
    };
    
    // Mock mockHotmartApiRequestTyped
    mockHotmartApiRequestTyped = requestTyped.hotmartApiRequestTyped as jest.Mock;
  });

  it('should get coupons successfully', async () => {
    const mockCoupons = {
      items: [
        {
          coupon_code: 'DESCONTO20',
          discount: 0.2,
          status: 'ACTIVE',
          created_at: '2025-01-15T10:00:00.000Z'
        }
      ]
    };

    // Mock all getNodeParameter calls in order
    (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string, index: number, defaultValue?: any) => {
      if (param === 'returnAll') return false;
      if (param === 'productFilterMode') return 'manual';
      if (param === 'product_idManual') return 'prod_1234567890';
      if (param === 'limit') return 50;
      if (param === 'maxResults') return 100;
      return defaultValue;
    });

    // Mock the API request
    mockHotmartApiRequestTyped.mockResolvedValueOnce(mockCoupons);

    const result = await execute.call(mockThis, [{ json: {} }]);

    expect(result).toHaveLength(1);
    // Com metadata + 1 item
    expect(result[0]).toHaveLength(2);
    expect(result[0][0].json).toHaveProperty('metadata');
    expect(result[0][1].json.coupon_code).toBe('DESCONTO20'); // Metadata no índice 0, dados começam no índice 1
    expect(result[0][1].json.discount_percentage).toBe('20%');
    expect(result[0][1].json.coupon_info).toBe('DESCONTO20 - 20% (ACTIVE)');
    
    expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
      mockThis,
      'GET',
      '/products/api/v1/coupon/product/prod_1234567890',
      {},
      { max_results: 50 }
    );
  });

  it('should handle error with continueOnFail=true', async () => {
    (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string, index: number, defaultValue?: any) => {
      if (param === 'returnAll') return false;
      if (param === 'productFilterMode') return 'manual';
      if (param === 'product_idManual') return 'prod_invalid123';
      if (param === 'limit') return 50;
      if (param === 'maxResults') return 100;
      return defaultValue;
    });

    mockHotmartApiRequestTyped.mockRejectedValueOnce(new Error('Product not found'));

    (mockThis.continueOnFail as jest.Mock).mockReturnValueOnce(true);

    const result = await execute.call(mockThis, [{ json: {} }]);

    expect(result).toHaveLength(1);
    expect(result[0]).toHaveLength(1);
    expect(result[0][0].json.error).toBe('Product not found');
  });

  it('should throw error with continueOnFail=false', async () => {
    (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string, index: number, defaultValue?: any) => {
      if (param === 'returnAll') return false;
      if (param === 'productFilterMode') return 'manual';
      if (param === 'product_idManual') return 'prod_invalid123';
      if (param === 'limit') return 50;
      if (param === 'maxResults') return 100;
      return defaultValue;
    });

    mockHotmartApiRequestTyped.mockRejectedValueOnce(new Error('Product not found'));

    (mockThis.continueOnFail as jest.Mock).mockReturnValueOnce(false);

    await expect(execute.call(mockThis, [{ json: {} }])).rejects.toThrow('Product not found');
  });

  it('should handle return all with pagination', async () => {
    const mockFirstPage = {
      items: [
        { coupon_code: 'COUPON1', discount: 0.1, status: 'ACTIVE' },
        { coupon_code: 'COUPON2', discount: 0.15, status: 'ACTIVE' }
      ],
      page_info: {
        next_page_token: 'token123'
      }
    };

    const mockSecondPage = {
      items: [
        { coupon_code: 'COUPON3', discount: 0.2, status: 'ACTIVE' }
      ],
      page_info: {
        next_page_token: undefined
      }
    };

    (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string, index: number, defaultValue?: any) => {
      if (param === 'returnAll') return true;
      if (param === 'productFilterMode') return 'manual';
      if (param === 'product_idManual') return 'prod_1234567890';
      return defaultValue;
    });

    (mockHotmartApiRequestTyped as jest.Mock)
      .mockResolvedValueOnce(mockFirstPage)
      .mockResolvedValueOnce(mockSecondPage);

    const result = await execute.call(mockThis, [{ json: {} }]);

    expect(result).toHaveLength(1);
    // metadata + 3 itens
    expect(result[0]).toHaveLength(4); // 3 items + 1 metadata
    expect(result[0][0].json).toHaveProperty('metadata');
    expect(result[0][1].json.coupon_code).toBe('COUPON1');
    expect(result[0][2].json.coupon_code).toBe('COUPON2');
    expect(result[0][3].json.coupon_code).toBe('COUPON3');

    expect(mockHotmartApiRequestTyped).toHaveBeenCalledTimes(2);
  });

  it('should handle empty items array', async () => {
    // Test when called with empty items array (lines 88)
    (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string, index: number, defaultValue?: any) => {
      if (param === 'returnAll') return false;
      if (param === 'productFilterMode') return 'manual';
      if (param === 'product_idManual') return 'prod_1234567890';
      if (param === 'limit') return 50;
      if (param === 'maxResults') return 100;
      return defaultValue;
    });

    const mockCoupons = {
      items: [
        {
          coupon_code: 'EMPTY_TEST',
          discount: 0.3,
          status: 'ACTIVE'
        }
      ]
    };

    mockHotmartApiRequestTyped.mockResolvedValueOnce(mockCoupons);

    // Call with empty items array
    const result = await execute.call(mockThis, []);

    expect(result).toHaveLength(1);
    expect(result[0]).toHaveLength(2); // 1 item + 1 metadata
    expect(result[0][0].json).toHaveProperty('metadata');
    expect(result[0][1].json.coupon_code).toBe('EMPTY_TEST');
  });

  it('should handle coupons without discount field', async () => {
    const mockCoupons = {
      items: [
        {
          coupon_code: 'NO_DISCOUNT',
          // no discount field
          status: 'ACTIVE'
        }
      ]
    };

    (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string, index: number, defaultValue?: any) => {
      if (param === 'returnAll') return false;
      if (param === 'productFilterMode') return 'manual';
      if (param === 'product_idManual') return 'prod_1234567890';
      if (param === 'limit') return 50;
      if (param === 'maxResults') return 100;
      return defaultValue;
    });

    mockHotmartApiRequestTyped.mockResolvedValueOnce(mockCoupons);

    const result = await execute.call(mockThis, [{ json: {} }]);

    expect(result).toHaveLength(1);
    expect(result[0]).toHaveLength(2); // 1 item + 1 metadata
    expect(result[0][0].json).toHaveProperty('metadata');
    expect(result[0][1].json.coupon_code).toBe('NO_DISCOUNT');
    // Should not have discount_percentage or coupon_info
    expect(result[0][1].json.discount_percentage).toBeUndefined();
    expect(result[0][1].json.coupon_info).toBeUndefined();
  });

  it('should handle coupons without status field', async () => {
    const mockCoupons = {
      items: [
        {
          coupon_code: 'NO_STATUS',
          discount: 0.25,
          // no status field
        }
      ]
    };

    (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string, index: number, defaultValue?: any) => {
      if (param === 'returnAll') return false;
      if (param === 'productFilterMode') return 'manual';
      if (param === 'product_idManual') return 'prod_1234567890';
      if (param === 'limit') return 50;
      if (param === 'maxResults') return 100;
      return defaultValue;
    });

    mockHotmartApiRequestTyped.mockResolvedValueOnce(mockCoupons);

    const result = await execute.call(mockThis, [{ json: {} }]);

    expect(result).toHaveLength(1);
    expect(result[0]).toHaveLength(2); // 1 item + 1 metadata
    expect(result[0][0].json).toHaveProperty('metadata');
    expect(result[0][1].json.coupon_code).toBe('NO_STATUS');
    expect(result[0][1].json.discount_percentage).toBe('25%');
    // Should have coupon_info with 'unknown' status
    expect(result[0][1].json.coupon_info).toBe('NO_STATUS - 25% (unknown)');
  });

  it('should handle pagination without page_info', async () => {
    const mockPage = {
      items: [
        { coupon_code: 'COUPON1', discount: 0.1, status: 'ACTIVE' }
      ]
      // no page_info
    };

    (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string, index: number, defaultValue?: any) => {
      if (param === 'returnAll') return true;
      if (param === 'productFilterMode') return 'manual';
      if (param === 'product_idManual') return 'prod_1234567890';
      return defaultValue;
    });

    (mockHotmartApiRequestTyped as jest.Mock).mockResolvedValueOnce(mockPage);

    const result = await execute.call(mockThis, [{ json: {} }]);

    expect(result).toHaveLength(1);
    expect(result[0]).toHaveLength(2); // 1 item + 1 metadata
    expect(result[0][0].json).toHaveProperty('metadata');
    expect(mockHotmartApiRequestTyped).toHaveBeenCalledTimes(1);
  });

  it('should handle response without items field', async () => {
    const mockResponse = {
      // sem campo items
      page_info: {
        total_results: 0
      }
    };

    (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string, index: number, defaultValue?: any) => {
      if (param === 'returnAll') return false;
      if (param === 'productFilterMode') return 'manual';
      if (param === 'product_idManual') return 'prod_1234567890';
      if (param === 'limit') return 50;
      if (param === 'maxResults') return 100;
      return defaultValue;
    });

    mockHotmartApiRequestTyped.mockResolvedValueOnce(mockResponse);

    const result = await execute.call(mockThis, [{ json: {} }]);

    expect(result).toHaveLength(1);
    expect(result[0]).toHaveLength(1); // Apenas metadata
    expect(result[0][0].json).toHaveProperty('metadata');
  });
});