import { IExecuteFunctions } from 'n8n-workflow';
import { execute } from '../../../../n8n-hotmart/nodes/Hotmart/v1/actions/subscription/getAll.operation';
import { hotmartApiRequestTyped } from '../../../../n8n-hotmart/nodes/Hotmart/v1/transport/requestTyped';

jest.mock('../../../../n8n-hotmart/nodes/Hotmart/v1/transport/requestTyped');

const mockHotmartApiRequestTyped = hotmartApiRequestTyped as jest.MockedFunction<typeof hotmartApiRequestTyped>;

describe('Subscription GetAll - Line 997 Coverage', () => {
  let mockThis: IExecuteFunctions;

  beforeEach(() => {
    jest.clearAllMocks();
    
    mockThis = {
      getNodeParameter: jest.fn(),
      helpers: {
        constructExecutionMetaData: jest.fn((data, meta) => data),
        returnJsonArray: jest.fn((data) => data.map((item: any) => ({ json: item }))),
      },
      logger: {
        debug: jest.fn(),
        warn: jest.fn(),
        error: jest.fn(),
        info: jest.fn(),
      },
      continueOnFail: jest.fn().mockReturnValue(false),
    } as unknown as IExecuteFunctions;
  });

  it('deve processar status como string sem vírgulas corretamente', async () => {
    (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string) => {
      if (param === 'returnAll') return false;
      if (param === 'productMode') return 'all';
      if (param === 'statusMode') return 'specific';
      if (param === 'status') return 'ACTIVE'; // String simples sem vírgulas
      if (param === 'quickPeriod') return undefined;
      if (param === 'filters') return {};
      if (param === 'limit') return 50;
      if (param === 'maxResults') return 100;
      return undefined;
    });

    mockHotmartApiRequestTyped.mockResolvedValue({
      items: [{ subscriber_code: 'SUB123', status: 'ACTIVE' }],
      page_info: { total_results: 1 }
    });

    await execute.call(mockThis, [{ json: {} }]);

    // Linha 997: [status.trim()] quando string não tem vírgulas
    expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
      mockThis,
      'GET',
      '/payments/api/v1/subscriptions',
      {},
      expect.objectContaining({
        status: ['ACTIVE'] // Array com um elemento
      })
    );
  });
});