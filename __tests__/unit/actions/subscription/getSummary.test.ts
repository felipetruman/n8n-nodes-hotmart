import { execute } from '../../../../n8n-hotmart/nodes/Hotmart/v1/actions/subscription/getSummary.operation';
import { createMockExecuteFunctions } from '../../../helpers/testHelpers';
import * as request from '../../../../n8n-hotmart/nodes/Hotmart/v1/transport/request';
import { IExecuteFunctions } from 'n8n-workflow';

jest.mock('../../../../n8n-hotmart/nodes/Hotmart/v1/transport/request');

describe('Subscription - getSummary', () => {
	let mockThis: IExecuteFunctions;
	let mockHotmartApiRequest: jest.Mock;
	
	beforeEach(() => {
		jest.clearAllMocks();
		mockThis = createMockExecuteFunctions();
		mockThis.getNode = jest.fn().mockReturnValue({ name: 'Hotmart' });
		mockThis.continueOnFail = jest.fn().mockReturnValue(false);
		mockThis.helpers.constructExecutionMetaData = jest.fn().mockImplementation(
			(items, meta) => items.map((item: any, index: number) => ({
				...item,
				pairedItem: meta?.itemData || { item: index }
			}))
		);
		mockThis.helpers.returnJsonArray = jest.fn().mockImplementation((data) => {
			if (!Array.isArray(data)) return [{ json: data }];
			return data.map((item: any) => ({ json: item }));
		});
		mockThis.helpers.httpRequestWithAuthentication = jest.fn();

		mockHotmartApiRequest = request.hotmartApiRequest as jest.Mock;
	});

	it('deve buscar resumo de assinaturas com sucesso', async () => {
		(mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string, index: number, defaultValue?: any) => {
			if (param === 'quickPeriod') return 'custom';
			if (param === 'filters') return {};
			if (param === 'productMode') return 'manual';
			if (param === 'productIdManual') return '123';
			return defaultValue;
		});

		const mockResponse = {
			items: [{
				total_subscriptions: 1250,
				active_subscriptions: 980,
				cancelled_subscriptions: 200,
				expired_subscriptions: 70,
				total_revenue: 125000.00,
				monthly_recurring_revenue: 98000.00,
				churn_rate: 3.5,
				average_subscription_value: 100.00,
			}]
		};

		mockHotmartApiRequest.mockResolvedValueOnce(mockResponse);

		const result = await execute.call(mockThis, [{ json: {} }]);

		expect(mockHotmartApiRequest).toHaveBeenCalledWith(
			'GET',
			'/payments/api/v1/subscriptions/summary',
			{},
			{
				max_results: 50,
				product_id: 123,
			}
		);

		expect(result[0]).toHaveLength(2); // 1 metadata + 1 item
		expect(result[0][0].json).toHaveProperty('metadata');
		expect(result[0][1].json).toEqual(mockResponse.items[0]);
	});

	it('deve buscar resumo sem filtros', async () => {
		(mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string, index: number, defaultValue?: any) => {
			if (param === 'quickPeriod') return 'custom';
			if (param === 'filters') return {};
			return defaultValue;
		});

		mockHotmartApiRequest.mockResolvedValueOnce({
			items: [{
			total_subscriptions: 500,
							active_subscriptions: 400,
					}]
		});

		await execute.call(mockThis, [{ json: {} }]);

		expect(mockHotmartApiRequest).toHaveBeenCalledWith(
			'GET',
			'/payments/api/v1/subscriptions/summary',
			{},
			{
				max_results: 50
			}
		);
	});

	it('deve filtrar por período', async () => {
		(mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string, index: number, defaultValue?: any) => {
			if (param === 'quickPeriod') return 'custom';
			if (param === 'filters') return {
				accessionDate: '2024-01-01T00:00:00Z',
				endAccessionDate: '2024-12-31T23:59:59Z',
			};
			return defaultValue;
		});

		mockHotmartApiRequest.mockResolvedValueOnce({ items: [] });

		await execute.call(mockThis, [{ json: {} }]);

		expect(mockHotmartApiRequest).toHaveBeenCalledWith(
			'GET',
			'/payments/api/v1/subscriptions/summary',
			{},
			{
				max_results: 50,
				accession_date: 1704067200000,
				end_accession_date: 1735689599000,
			}
		);
	});

	it('deve lidar com erro da API', async () => {
		(mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string) => {
			if (param === 'quickPeriod') return 'custom';
			if (param === 'filters') return {};
			return undefined;
		});

		const mockError = new Error('API Error');
		mockHotmartApiRequest.mockRejectedValueOnce(mockError);

		await expect(execute.call(mockThis, [{ json: {} }])).rejects.toThrow('API Error');
	});

	it('deve processar sem itens de entrada', async () => {
		(mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string) => {
			if (param === 'quickPeriod') return 'custom';
			if (param === 'filters') return {};
			return undefined;
		});

		mockHotmartApiRequest.mockResolvedValueOnce({ items: [{ total_subscriptions: 100 }] });

		const result = await execute.call(mockThis, []);

		expect(mockHotmartApiRequest).toHaveBeenCalled();
		expect(result[0]).toHaveLength(2); // 1 metadata + 1 item
	});

	it('deve buscar todos os itens com paginação', async () => {
		(mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string, index: number, defaultValue?: any) => {
			if (param === 'quickPeriod') return 'custom';
			if (param === 'productMode') return 'manual';
			if (param === 'productIdManual') return '123';
			const params: any = {
				filters: {
					subscriberCode: 'SUB123',
					accessionDate: '2024-01-01',
					endAccessionDate: '2024-12-31',
					dateNextCharge: '2024-02-01',
				},
				returnAll: true,
				maxResults: 100,
			};
			return params[param] ?? defaultValue;
		});

		const mockItems = [
			{ id: 1, status: 'ACTIVE' },
			{ id: 2, status: 'ACTIVE' },
		];

		// Mock da resposta da API para paginação
		mockHotmartApiRequest.mockResolvedValueOnce({
			items: mockItems,
			page_info: {
				total_results: 2,
				results_per_page: 50,
				next_page_token: null
			}
		});

		const result = await execute.call(mockThis, [{ json: {} }]);

		// Verificar apenas o resultado, não a chamada ao getAllItems
		expect(result[0]).toHaveLength(3); // 1 metadata + 2 items
		expect(result[0][0].json).toHaveProperty('metadata');
		expect(result[0][1].json).toEqual(mockItems[0]);
		expect(result[0][2].json).toEqual(mockItems[1]);
	});

	it('deve lidar com datas inválidas nos filtros', async () => {
		(mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string, index: number, defaultValue?: any) => {
			if (param === 'quickPeriod') return 'custom';
			if (param === 'filters') return {
				accessionDate: 'invalid-date',
				endAccessionDate: 'also-invalid',
				dateNextCharge: 'not-a-date',
			};
			return defaultValue;
		});

		mockHotmartApiRequest.mockResolvedValueOnce({ items: [] });

		await execute.call(mockThis, [{ json: {} }]);

		// Datas inválidas devem ser ignoradas
		expect(mockHotmartApiRequest).toHaveBeenCalledWith(
			'GET',
			'/payments/api/v1/subscriptions/summary',
			{},
			{
				max_results: 50
			}
		);
	});

	it('deve continuar em caso de erro quando continueOnFail está ativo', async () => {
		mockThis.continueOnFail = jest.fn().mockReturnValue(true);
		
		(mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string) => {
			if (param === 'quickPeriod') return 'custom';
			if (param === 'filters') return {};
			return undefined;
		});

		const mockError = new Error('API Error');
		mockHotmartApiRequest.mockRejectedValueOnce(mockError);

		const result = await execute.call(mockThis, [{ json: {} }]);

		expect(result[0][0]).toEqual({
			json: { error: 'API Error' },
			pairedItem: { item: 0 },
		});
	});

	it('deve processar resposta sem items', async () => {
		(mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string, index: number, defaultValue?: any) => {
			if (param === 'quickPeriod') return 'custom';
			if (param === 'filters') return {};
			return defaultValue;
		});

		// Resposta sem o campo items
		mockHotmartApiRequest.mockResolvedValueOnce({});

		const result = await execute.call(mockThis, [{ json: {} }]);

		// Deve retornar apenas metadata quando não há items
		expect(result[0]).toHaveLength(1);
		expect(result[0][0].json).toHaveProperty('metadata');
	});

	it('deve aplicar filtro de produto no modo list', async () => {
		(mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string) => {
			if (param === 'quickPeriod') return 'custom';
			if (param === 'productMode') return 'list';
			if (param === 'productId') return '54321';
			if (param === 'filters') return {};
			return undefined;
		});

		mockHotmartApiRequest.mockResolvedValueOnce({ items: [] });

		await execute.call(mockThis, [{ json: {} }]);

		expect(mockHotmartApiRequest).toHaveBeenCalledWith(
			'GET',
			'/payments/api/v1/subscriptions/summary',
			{},
			expect.objectContaining({
				product_id: 54321
			})
		);
	});

	it('deve logar debug quando período rápido tem dateRange', async () => {
		const mockLogger = {
			debug: jest.fn(),
			warn: jest.fn(),
			error: jest.fn(),
			info: jest.fn()
		};
		mockThis.logger = mockLogger;

		(mockThis.getNodeParameter as jest.Mock).mockImplementation((param: string) => {
			if (param === 'quickPeriod') return 'last7Days';
			if (param === 'productMode') return 'all';
			if (param === 'filters') return {};
			return undefined;
		});

		mockHotmartApiRequest.mockResolvedValueOnce({ items: [] });

		await execute.call(mockThis, [{ json: {} }]);

		expect(mockLogger.debug).toHaveBeenCalledWith(
			'Período rápido calculado:',
			expect.objectContaining({
				quickPeriod: 'last7Days',
				startDate: expect.any(String),
				endDate: expect.any(String)
			})
		);
	});
});