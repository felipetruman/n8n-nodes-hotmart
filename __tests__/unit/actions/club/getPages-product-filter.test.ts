import { execute } from '../../../../n8n-hotmart/nodes/Hotmart/v1/actions/club/getPages.operation';
import { createMockExecuteFunctions } from '../../../helpers/testHelpers';
import * as request from '../../../../n8n-hotmart/nodes/Hotmart/v1/transport/request';
import { IExecuteFunctions } from 'n8n-workflow';

jest.mock('../../../../n8n-hotmart/nodes/Hotmart/v1/transport/request');

describe('Club - getPages with Product Filter', () => {
  let mockThis: IExecuteFunctions;
  let mockHotmartApiRequest: jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
    mockThis = createMockExecuteFunctions();
    mockThis.getNode = jest.fn().mockReturnValue({ name: 'Hotmart' });
    mockThis.continueOnFail = jest.fn().mockReturnValue(false);

    mockHotmartApiRequest = request.hotmartApiRequest as jest.Mock;
  });

  it('deve buscar páginas sem filtro de produto (all)', async () => {
    (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string, index: number, defaultValue?: any) => {
      if (param === 'module_id') return 'mod_123';
      if (param === 'productFilterMode') return 'all';
      return defaultValue;
    });

    mockHotmartApiRequest.mockResolvedValue([]);

    await execute.call(mockThis, [{ json: {} }]);

    expect(mockHotmartApiRequest).toHaveBeenCalledWith(
      'GET',
      '/club/api/v2/modules/mod_123/pages',
      {},
      {} // Sem product_id
    );
  });

  it('deve buscar páginas com filtro de produto (list)', async () => {
    (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string, index: number, defaultValue?: any) => {
      if (param === 'module_id') return 'mod_123';
      if (param === 'productFilterMode') return 'list';
      if (param === 'product_id') return '1458881';
      return defaultValue;
    });

    mockHotmartApiRequest.mockResolvedValue([]);

    await execute.call(mockThis, [{ json: {} }]);

    expect(mockHotmartApiRequest).toHaveBeenCalledWith(
      'GET',
      '/club/api/v2/modules/mod_123/pages',
      {},
      { product_id: '1458881' }
    );
  });

  it('deve buscar páginas com filtro de produto (manual)', async () => {
    (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string, index: number, defaultValue?: any) => {
      if (param === 'module_id') return 'mod_123';
      if (param === 'productFilterMode') return 'manual';
      if (param === 'product_idManual') return '4180314';
      return defaultValue;
    });

    mockHotmartApiRequest.mockResolvedValue([]);

    await execute.call(mockThis, [{ json: {} }]);

    expect(mockHotmartApiRequest).toHaveBeenCalledWith(
      'GET',
      '/club/api/v2/modules/mod_123/pages',
      {},
      { product_id: '4180314' }
    );
  });
});