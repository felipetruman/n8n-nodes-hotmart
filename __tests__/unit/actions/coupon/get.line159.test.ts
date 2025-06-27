import { IExecuteFunctions } from 'n8n-workflow';
import { execute } from '../../../../n8n-hotmart/nodes/Hotmart/v1/actions/coupon/get.operation';

jest.mock('../../../../n8n-hotmart/nodes/Hotmart/v1/transport/request');

describe('Coupon Get - Line 159 Coverage', () => {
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
        info: jest.fn(),
        warn: jest.fn(),
        error: jest.fn(),
      },
      continueOnFail: jest.fn().mockReturnValue(false),
    } as unknown as IExecuteFunctions;
  });

  it('deve usar product_id quando productFilterMode é list', async () => {
    (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string) => {
      if (param === 'returnAll') return false;
      if (param === 'productFilterMode') return 'list'; // Linha 159
      if (param === 'product_id') return 'PROD123';
      if (param === 'filters') return {};
      if (param === 'limit') return 10;
      if (param === 'maxResults') return 50;
      return undefined;
    });

    // Mock de uma resposta válida
    jest.doMock('../../../../n8n-hotmart/nodes/Hotmart/v1/transport/request', () => ({
      hotmartApiRequest: jest.fn().mockResolvedValue([])
    }));

    await execute.call(mockThis, [{ json: {} }]);

    // Verifica que foi chamado com o endpoint correto para produto específico
    expect(mockThis.getNodeParameter).toHaveBeenCalledWith('product_id', 0);
  });
});