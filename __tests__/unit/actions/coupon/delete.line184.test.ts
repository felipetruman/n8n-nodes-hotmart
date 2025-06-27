import { IExecuteFunctions } from 'n8n-workflow';
import { execute } from '../../../../n8n-hotmart/nodes/Hotmart/v1/actions/coupon/delete.operation';

jest.mock('../../../../n8n-hotmart/nodes/Hotmart/v1/transport/request');

describe('Coupon Delete - Line 184 Coverage', () => {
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

  it('deve lançar erro quando coupon_idManual está vazio', async () => {
    (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string) => {
      if (param === 'productFilterMode') return 'all';
      if (param === 'couponFilterMode') return 'manual';
      if (param === 'coupon_idManual') return '   '; // String com apenas espaços
      return undefined;
    });

    // Linha 184: throw new Error quando coupon_idManual está vazio
    await expect(execute.call(mockThis, [{ json: {} }])).rejects.toThrow(
      'ID do cupom é obrigatório'
    );
  });
});