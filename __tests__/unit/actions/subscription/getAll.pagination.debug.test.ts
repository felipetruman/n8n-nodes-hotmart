import { IExecuteFunctions, INodeExecutionData } from 'n8n-workflow';
import { execute } from '../../../../n8n-hotmart/nodes/Hotmart/v1/actions/subscription/getAll.operation';
import { hotmartApiRequestTyped } from '../../../../n8n-hotmart/nodes/Hotmart/v1/transport/requestTyped';

jest.mock('../../../../n8n-hotmart/nodes/Hotmart/v1/transport/requestTyped');

const mockHotmartApiRequestTyped = hotmartApiRequestTyped as jest.MockedFunction<typeof hotmartApiRequestTyped>;

describe('Debug Pagination Issue', () => {
  let mockThis: IExecuteFunctions;
  const testItems: INodeExecutionData[] = [{ json: {} }];

  beforeEach(() => {
    jest.clearAllMocks();
    
    mockThis = {
      getNodeParameter: jest.fn(),
      helpers: {
        constructExecutionMetaData: jest.fn((data) => data),
        returnJsonArray: jest.fn((data) => data.map((item: any) => ({ json: item }))),
      },
      logger: {
        debug: jest.fn(),
        info: jest.fn(),
        error: jest.fn(),
      },
      continueOnFail: jest.fn().mockReturnValue(false),
    } as unknown as IExecuteFunctions;
  });

  it('should debug pagination calls', async () => {
    // Configurar parâmetros
    (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string, index: number, defaultValue?: any) => {
      console.log(`getNodeParameter called with: ${param}`);
      
      if (param === 'returnAll') return false;
      if (param === 'limit') return 150;
      if (param === 'maxResults') return 100;
      if (param === 'filters') return {};
      if (param === 'productMode') return 'all';
      if (param === 'productId') return '';
      if (param === 'productIdManual') return '';
      if (param === 'statusMode') return 'all';
      if (param === 'status') return [];
      if (param === 'quickPeriod') return 'last30Days';
      return defaultValue;
    });

    let callCount = 0;
    mockHotmartApiRequestTyped.mockImplementation(async (context, method, url, body, params) => {
      callCount++;
      console.log(`\nAPI Call #${callCount}:`);
      console.log('URL:', url);
      console.log('Params:', JSON.stringify(params, null, 2));
      
      if (callCount === 1) {
        return {
          items: Array(100).fill(null).map((_, i) => ({ id: i + 1, status: 'ACTIVE' })),
          page_info: {
            total_results: 300,
            results_per_page: 100,
            next_page_token: 'token_page_2'
          }
        };
      } else if (callCount === 2) {
        return {
          items: Array(50).fill(null).map((_, i) => ({ id: i + 101, status: 'ACTIVE' })),
          page_info: {
            total_results: 300,
            results_per_page: 50,
            next_page_token: 'token_page_3'
          }
        };
      }
      
      throw new Error('Too many calls');
    });

    console.log('\n=== Starting test execution ===\n');
    
    try {
      const result = await execute.call(mockThis, testItems);
      
      console.log('\n=== Test execution completed ===');
      console.log('Total items returned:', result[0].length);
      console.log('First item:', result[0][0]?.json);
      console.log('Total API calls:', callCount);
    } catch (error) {
      console.error('Error during execution:', error);
      throw error;
    }
  });
});