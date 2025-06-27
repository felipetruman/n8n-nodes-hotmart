import { IExecuteFunctions } from 'n8n-workflow';
import { execute } from '../../../../n8n-hotmart/nodes/Hotmart/v1/actions/subscription/getTransactions.operation';
import { hotmartApiRequestTyped } from '../../../../n8n-hotmart/nodes/Hotmart/v1/transport/requestTyped';

jest.mock('../../../../n8n-hotmart/nodes/Hotmart/v1/transport/requestTyped');

const mockHotmartApiRequestTyped = hotmartApiRequestTyped as jest.MockedFunction<typeof hotmartApiRequestTyped>;

describe('Subscription GetTransactions - Lines Coverage', () => {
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

  it('deve processar recurrencyStatusMode manual corretamente', async () => {
    (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string) => {
      if (param === 'returnAll') return false;
      if (param === 'productMode') return 'all';
      if (param === 'statusMode') return 'all';
      if (param === 'recurrencyStatusMode') return 'manual';
      if (param === 'recurrencyStatusManual') return 'ACTIVE'; // Linha 704
      if (param === 'purchaseStatusMode') return 'all';
      if (param === 'paymentTypeMode') return 'all';
      if (param === 'quickPeriod') return undefined;
      if (param === 'additionalFilters') return {};
      if (param === 'limit') return 50;
      if (param === 'maxResults') return 100;
      return undefined;
    });

    mockHotmartApiRequestTyped.mockResolvedValue({
      items: [{ transaction: 'T123', status: 'ACTIVE' }],
      page_info: { total_results: 1 }
    });

    await execute.call(mockThis, [{ json: {} }]);

    expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
      mockThis,
      'GET',
      '/payments/api/v1/subscriptions/transactions',
      {},
      expect.objectContaining({
        recurrency_status: 'ACTIVE'
      })
    );
  });

  it('deve processar paymentTypeMode manual corretamente', async () => {
    (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string) => {
      if (param === 'returnAll') return false;
      if (param === 'productMode') return 'all';
      if (param === 'statusMode') return 'all';
      if (param === 'recurrencyStatusMode') return 'all';
      if (param === 'purchaseStatusMode') return 'all';
      if (param === 'paymentTypeMode') return 'manual';
      if (param === 'paymentTypeManual') return 'CREDIT_CARD'; // Linha 723
      if (param === 'quickPeriod') return undefined;
      if (param === 'additionalFilters') return {};
      if (param === 'limit') return 50;
      if (param === 'maxResults') return 100;
      return undefined;
    });

    mockHotmartApiRequestTyped.mockResolvedValue({
      items: [{ transaction: 'T123', payment_type: 'CREDIT_CARD' }],
      page_info: { total_results: 1 }
    });

    await execute.call(mockThis, [{ json: {} }]);

    expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
      mockThis,
      'GET',
      '/payments/api/v1/subscriptions/transactions',
      {},
      expect.objectContaining({
        purchase_payment_type: 'CREDIT_CARD'
      })
    );
  });
});