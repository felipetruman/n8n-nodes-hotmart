import { execute } from '../../../../n8n-hotmart/nodes/Hotmart/v1/actions/subscription/cancelList.operation';
import { createMockExecuteFunctions } from '../../../helpers/testHelpers';
import * as request from '../../../../n8n-hotmart/nodes/Hotmart/v1/transport/request';
import { IExecuteFunctions } from 'n8n-workflow';

jest.mock('../../../../n8n-hotmart/nodes/Hotmart/v1/transport/request');

describe('Subscription - cancelList', () => {
  let mockThis: IExecuteFunctions;
  let mockHotmartApiRequest: jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
    mockThis = createMockExecuteFunctions();
    mockThis.getNode = jest.fn().mockReturnValue({ name: 'Hotmart' });
    mockThis.continueOnFail = jest.fn().mockReturnValue(false);

    mockHotmartApiRequest = request.hotmartApiRequest as jest.Mock;
  });

  it('deve cancelar lista de assinaturas com sucesso', async () => {
    (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string, index: number, defaultValue?: any) => {
      if (param === 'subscriberCodes') return 'SUBKGB81N,QWE7WWK5,SUB67E6CDA0';
      if (param === 'options') return {};
      return defaultValue;
    });

    const mockResponse = {
      success_subscriptions: ['SUBKGB81N', 'QWE7WWK5'],
      fail_subscriptions: [
        {
          subscriber_code: 'SUB67E6CDA0',
          error: 'Already cancelled'
        }
      ]
    };

    mockHotmartApiRequest.mockResolvedValue(mockResponse);

    const result = await execute.call(mockThis, [{ json: {} }]);

    expect(mockHotmartApiRequest).toHaveBeenCalledWith(
      'POST',
      '/payments/api/v1/subscriptions/cancel',
      {
        subscriber_code: ['SUBKGB81N', 'QWE7WWK5', 'SUB67E6CDA0'],
        send_mail: true
      }
    );

    expect(result[0]).toHaveLength(1);
    expect(result[0][0].json).toMatchObject({
      success_subscriptions: ['SUBKGB81N', 'QWE7WWK5'],
      fail_subscriptions: expect.any(Array)
    });
  });

  it('deve processar string de códigos', async () => {
    (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string, index: number, defaultValue?: any) => {
      if (param === 'subscriberCodes') return 'SUBKGB81N,44c1db1e-c7f3-4ed3-ae33-12ed5fb69f8f';
      if (param === 'options') return {};
      return defaultValue;
    });

    mockHotmartApiRequest.mockResolvedValue({ success_subscriptions: [], fail_subscriptions: [] });

    await execute.call(mockThis, [{ json: {} }]);

    expect(mockHotmartApiRequest).toHaveBeenCalledWith(
      'POST',
      '/payments/api/v1/subscriptions/cancel',
      {
        subscriber_code: ['SUBKGB81N', '44c1db1e-c7f3-4ed3-ae33-12ed5fb69f8f'],
        send_mail: true
      }
    );
  });

  it('deve desabilitar envio de email', async () => {
    (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string, index: number, defaultValue?: any) => {
      if (param === 'subscriberCodes') return 'QWE7WWK5';
      if (param === 'options') return { sendMail: false };
      return defaultValue;
    });

    mockHotmartApiRequest.mockResolvedValue({ success_subscriptions: [], fail_subscriptions: [] });

    await execute.call(mockThis, [{ json: {} }]);

    expect(mockHotmartApiRequest).toHaveBeenCalledWith(
      'POST',
      '/payments/api/v1/subscriptions/cancel',
      {
        subscriber_code: ['QWE7WWK5'],
        send_mail: false
      }
    );
  });

  it('deve processar múltiplos itens', async () => {
    (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string, index: number, defaultValue?: any) => {
      if (param === 'subscriberCodes') {
        return index === 0 ? 'SUBKGB81N' : 'SUB67E6CDA0';
      }
      if (param === 'options') return {};
      return defaultValue;
    });

    mockHotmartApiRequest.mockResolvedValue({ success_subscriptions: ['SUBKGB81N'], fail_subscriptions: [] });

    const result = await execute.call(mockThis, [{ json: {} }, { json: {} }]);

    expect(mockHotmartApiRequest).toHaveBeenCalledTimes(2);
    expect(result[0]).toHaveLength(2);
  });

  it('deve tratar erro de API', async () => {
    (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string, index: number, defaultValue?: any) => {
      if (param === 'subscriberCodes') return 'QWE7WWK5';
      if (param === 'options') return {};
      return defaultValue;
    });

    const mockError = new Error('Batch operation failed');
    mockHotmartApiRequest.mockRejectedValue(mockError);

    await expect(execute.call(mockThis, [{ json: {} }])).rejects.toThrow('Batch operation failed');
  });

  it('deve continuar em caso de erro com continueOnFail', async () => {
    mockThis.continueOnFail = jest.fn().mockReturnValue(true);
    
    (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string, index: number, defaultValue?: any) => {
      if (param === 'subscriberCodes') return 'INVALID999';
      if (param === 'options') return {};
      return defaultValue;
    });

    const mockError = new Error('Invalid subscription codes');
    mockHotmartApiRequest.mockRejectedValue(mockError);

    const result = await execute.call(mockThis, [{ json: {} }]);

    expect(result[0]).toHaveLength(1);
    expect(result[0][0].json.error).toBe('Invalid subscription codes');
  });

  it('deve processar sem itens de entrada', async () => {
    (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string, index: number, defaultValue?: any) => {
      if (param === 'subscriberCodes') return 'SUBKGB81N,44c1db1e-c7f3-4ed3-ae33-12ed5fb69f8f';
      if (param === 'options') return {};
      return defaultValue;
    });

    mockHotmartApiRequest.mockResolvedValue({ success_subscriptions: [], fail_subscriptions: [] });

    const result = await execute.call(mockThis, []);

    expect(mockHotmartApiRequest).toHaveBeenCalled();
    expect(result[0]).toHaveLength(1);
  });

  it('deve processar string com espaços', async () => {
    (mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string, index: number, defaultValue?: any) => {
      if (param === 'subscriberCodes') return 'SUBKGB81N, QWE7WWK5 , SUB67E6CDA0';
      if (param === 'options') return {};
      return defaultValue;
    });

    mockHotmartApiRequest.mockResolvedValue({ success_subscriptions: [], fail_subscriptions: [] });

    await execute.call(mockThis, [{ json: {} }]);

    expect(mockHotmartApiRequest).toHaveBeenCalledWith(
      'POST',
      '/payments/api/v1/subscriptions/cancel',
      {
        subscriber_code: ['SUBKGB81N', 'QWE7WWK5', 'SUB67E6CDA0'],
        send_mail: true
      }
    );
  });
});