import { IExecuteFunctions } from 'n8n-workflow';

// Mock para requisições HTTP
export const mockRequest = jest.fn();

// Mock para contexto de execução
export function createCompleteExecuteFunctions(): IExecuteFunctions {
  return {
    getNodeParameter: jest.fn().mockReturnValue({}),
    getCredentials: jest.fn().mockResolvedValue({
      clientId: 'test-client-id',
      clientSecret: 'test-client-secret'
    }),
    continueOnFail: jest.fn().mockReturnValue(false),
    logger: {
      debug: jest.fn(),
      info: jest.fn(),
      warn: jest.fn(),
      error: jest.fn(),
    },
    helpers: {
      request: mockRequest,
      httpRequest: mockRequest,
      requestWithAuthentication: mockRequest.mockResolvedValue({ data: {} }),
      requestOAuth2: mockRequest.mockResolvedValue({ data: {} }),
      constructExecutionMetaData: jest.fn((items) => items),
      returnJsonArray: jest.fn((data) => data),
      assertBinaryData: jest.fn(),
      getBinaryDataBuffer: jest.fn(),
      setBinaryDataBuffer: jest.fn(),
      copyBinaryFile: jest.fn(),
      binaryToBuffer: jest.fn(),
      binaryToString: jest.fn(),
      prepareBinaryData: jest.fn(),
      getBinaryStream: jest.fn(),
      getBinaryMetadata: jest.fn(),
      setBinaryMetadata: jest.fn(),
      copyBinaryData: jest.fn(),
      createDeferredPromise: jest.fn(),
      httpRequestWithAuthentication: mockRequest,
      requestPaginatedApi: jest.fn()
    },
    getWorkflow: jest.fn().mockReturnValue({
      id: 'test-workflow-id',
      name: 'Test Workflow'
    }),
    getNode: jest.fn().mockReturnValue({
      id: 'test-node-id',
      name: 'Test Node',
      type: 'n8n-nodes-hotmart.hotmart',
      typeVersion: 1
    }),
    getMode: jest.fn().mockReturnValue('manual'),
    getInputData: jest.fn().mockReturnValue([{ json: {} }]),
    getTimezone: jest.fn().mockReturnValue('America/Sao_Paulo'),
    getWorkflowStaticData: jest.fn().mockReturnValue({}),
    getRestApiUrl: jest.fn().mockReturnValue('http://localhost:5678'),
    getExecutionId: jest.fn().mockReturnValue('test-execution-id'),
    evaluateExpression: jest.fn((expr) => expr),
    prepareOutputData: jest.fn((items) => items),
    getExecuteFunctions: jest.fn(),
    getExecuteSingleFunctions: jest.fn(),
    getExecuteHookFunctions: jest.fn(),
    getWebhookDescription: jest.fn(),
    sendMessageToUI: jest.fn(),
    sendResponse: jest.fn(),
    nodeHelpers: {
      copyBinaryFile: jest.fn(),
      getBinaryDataBuffer: jest.fn(),
      getBinaryStream: jest.fn(),
      getBinaryMetadata: jest.fn(),
      setBinaryMetadata: jest.fn(),
      getBinaryHelperFunctions: jest.fn()
    }
  } as unknown as IExecuteFunctions;
}