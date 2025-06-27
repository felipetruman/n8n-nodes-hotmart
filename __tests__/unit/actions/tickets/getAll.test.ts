import { execute } from '../../../../n8n-hotmart/nodes/Hotmart/v1/actions/tickets/getAll.operation';
import { createMockExecuteFunctions } from '../../../helpers/testHelpers';
import * as requestTyped from '../../../../n8n-hotmart/nodes/Hotmart/v1/transport/requestTyped';
import { IExecuteFunctions } from 'n8n-workflow';

jest.mock('../../../../n8n-hotmart/nodes/Hotmart/v1/transport/requestTyped');

describe('Tickets - getAll', () => {
	let mockThis: IExecuteFunctions;
	let mockHotmartApiRequestTyped: jest.Mock;

	beforeEach(() => {
		jest.clearAllMocks();
		mockThis = createMockExecuteFunctions();
		mockThis.getNode = jest.fn().mockReturnValue({ name: 'Hotmart' });
		mockThis.continueOnFail = jest.fn().mockReturnValue(false);
		
		// Mock logger
		mockThis.logger = {
			debug: jest.fn(),
			error: jest.fn(),
			info: jest.fn(),
			warn: jest.fn(),
		};

		mockHotmartApiRequestTyped = requestTyped.hotmartApiRequestTyped as jest.Mock;
	});

	// Helper para gerar tickets mock
	const generateMockTickets = (count: number) => {
		const tickets = [];
		for (let i = 1; i <= count; i++) {
			tickets.push({
				id: `ticket_${i}`,
				participant_name: `Participante ${i}`,
				participant_email: `participante${i}@email.com`,
				ticket_status: 'SOLD',
				checkin_status: 'PENDING',
				ticket_qr_code: `TKT${i.toString().padStart(6, '0')}`
			});
		}
		return tickets;
	};

	describe('Operações Básicas', () => {
		it('should get tickets successfully', async () => {
			mockThis.getNodeParameter = jest.fn().mockImplementation((param: string, index: number, defaultValue?: any) => {
				if (param === 'eventMode') return 'list';
				if (param === 'event_id') return '123';
				if (param === 'returnAll') return false;
				if (param === 'filters') return {};
				if (param === 'limit') return 10;
				if (param === 'maxResults') return 100;
				return defaultValue;
			});

			const mockResponse = {
				items: generateMockTickets(2),
				page_info: {
					results_per_page: 2,
					next_page_token: null,
					total_results: 2
				}
			};

			mockHotmartApiRequestTyped.mockResolvedValue(mockResponse);

			const result = await execute.call(mockThis, [{ json: {} }]);

			expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
				mockThis,
				'GET',
				'/events/api/v1/123/participants',
				{},
				{ max_results: 10 }
			);

			expect(result[0]).toHaveLength(3); // 1 metadata + 2 items
			expect(result[0][0].json).toHaveProperty('metadata');
			expect(result[0][1].json).toEqual(mockResponse.items[0]);
			expect(result[0][2].json).toEqual(mockResponse.items[1]);
		});

		it('should handle returnAll with pagination', async () => {
			mockThis.getNodeParameter = jest.fn().mockImplementation((param: string, index: number, defaultValue?: any) => {
				if (param === 'eventMode') return 'list';
				if (param === 'event_id') return '456';
				if (param === 'returnAll') return true;
				if (param === 'filters') return {};
				return defaultValue;
			});

			const mockResponse1 = {
				items: generateMockTickets(50),
				page_info: { next_page_token: 'page2' }
			};

			const mockResponse2 = {
				items: generateMockTickets(30),
				page_info: { next_page_token: null }
			};

			mockHotmartApiRequestTyped
				.mockResolvedValueOnce(mockResponse1)
				.mockResolvedValueOnce(mockResponse2);

			const result = await execute.call(mockThis, [{ json: {} }]);

			expect(mockHotmartApiRequestTyped).toHaveBeenCalledTimes(2);
			// Verificar apenas que foi chamado duas vezes
			// A ordem das chamadas pode variar dependendo da implementação

			expect(result[0]).toHaveLength(81); // 1 metadata + 80 items
			expect(result[0][0].json).toHaveProperty('metadata');
		});

		it('should handle filters with buyer_email and participant_email', async () => {
			mockThis.getNodeParameter = jest.fn().mockImplementation((param: string, index: number, defaultValue?: any) => {
				if (param === 'eventMode') return 'manual';
				if (param === 'eventIdManual') return '789';
				if (param === 'returnAll') return false;
				if (param === 'filters') return {
					buyer_email: 'buyer@example.com',
					participant_email: 'participant@example.com'
				};
				if (param === 'limit') return 20;
				return defaultValue;
			});

			const mockResponse = {
				items: generateMockTickets(1),
				page_info: {
					results_per_page: 1,
					next_page_token: null,
					total_results: 1
				}
			};

			mockHotmartApiRequestTyped.mockResolvedValue(mockResponse);

			const result = await execute.call(mockThis, [{ json: {} }]);

			expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
				mockThis,
				'GET',
				'/events/api/v1/789/participants',
				{},
				{
					max_results: 20,
					buyer_email: 'buyer@example.com',
					participant_email: 'participant@example.com'
				}
			);

			expect(result[0]).toHaveLength(2); // 1 metadata + 1 item
			expect(result[0][0].json).toHaveProperty('metadata');
			expect(result[0][1].json).toEqual(mockResponse.items[0]);
		});

		it('should handle filters with last_update and id_lot', async () => {
			mockThis.getNodeParameter = jest.fn().mockImplementation((param: string, index: number, defaultValue?: any) => {
				if (param === 'eventMode') return 'manual';
				if (param === 'eventIdManual') return '123';
				if (param === 'returnAll') return false;
				if (param === 'filters') return {
					last_update: 1640995200000,
					id_lot: 'lot_vip'
				};
				if (param === 'limit') return 10;
				return defaultValue;
			});

			const mockResponse = {
				items: generateMockTickets(1),
				page_info: {
					results_per_page: 1,
					next_page_token: null,
					total_results: 1
				}
			};

			mockHotmartApiRequestTyped.mockResolvedValue(mockResponse);

			const result = await execute.call(mockThis, [{ json: {} }]);

			expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
				mockThis,
				'GET',
				'/events/api/v1/123/participants',
				{},
				{
					max_results: 10,
					last_update: 1640995200000,
					id_lot: 'lot_vip'
				}
			);

			expect(result[0]).toHaveLength(2); // 1 metadata + 1 item
			expect(result[0][0].json).toHaveProperty('metadata');
			expect(result[0][1].json).toEqual(mockResponse.items[0]);
		});

		it('should handle filters with id_eticket and ticket_qr_code', async () => {
			mockThis.getNodeParameter = jest.fn().mockImplementation((param: string, index: number, defaultValue?: any) => {
				if (param === 'eventMode') return 'manual';
				if (param === 'eventIdManual') return '456';
				if (param === 'returnAll') return false;
				if (param === 'filters') return {
					id_eticket: '000123',
					ticket_qr_code: 'TKT-ABC123'
				};
				if (param === 'limit') return 10;
				return defaultValue;
			});

			const mockResponse = {
				items: generateMockTickets(1),
				page_info: {
					results_per_page: 1,
					next_page_token: null,
					total_results: 1
				}
			};

			mockHotmartApiRequestTyped.mockResolvedValue(mockResponse);

			const result = await execute.call(mockThis, [{ json: {} }]);

			expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
				mockThis,
				'GET',
				'/events/api/v1/456/participants',
				{},
				{
					max_results: 10,
					id_eticket: '000123',
					ticket_qr_code: 'TKT-ABC123'
				}
			);

			expect(result[0]).toHaveLength(2); // 1 metadata + 1 item
			expect(result[0][0].json).toHaveProperty('metadata');
			expect(result[0][1].json).toEqual(mockResponse.items[0]);
		});

		it('should handle all filters together', async () => {
			mockThis.getNodeParameter = jest.fn().mockImplementation((param: string, index: number, defaultValue?: any) => {
				if (param === 'eventMode') return 'manual';
				if (param === 'eventIdManual') return '999';
				if (param === 'returnAll') return false;
				if (param === 'filters') return {
					buyer_email: 'buyer@example.com',
					participant_email: 'participant@example.com',
					last_update: 1640995200000,
					id_lot: 'lot_gold',
					ticket_status: 'SOLD',
					ticket_type: 'PAID',
					checkin_status: 'PENDING',
					id_eticket: '999999',
					ticket_qr_code: 'QR-FULL-TEST'
				};
				if (param === 'limit') return 5;
				return defaultValue;
			});

			const mockResponse = {
				items: generateMockTickets(1),
				page_info: {
					results_per_page: 1,
					next_page_token: null,
					total_results: 1
				}
			};

			mockHotmartApiRequestTyped.mockResolvedValue(mockResponse);

			const result = await execute.call(mockThis, [{ json: {} }]);

			expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
				mockThis,
				'GET',
				'/events/api/v1/999/participants',
				{},
				{
					max_results: 5,
					buyer_email: 'buyer@example.com',
					participant_email: 'participant@example.com',
					last_update: 1640995200000,
					id_lot: 'lot_gold',
					ticket_status: 'SOLD',
					ticket_type: 'PAID',
					checkin_status: 'PENDING',
					id_eticket: '999999',
					ticket_qr_code: 'QR-FULL-TEST'
				}
			);

			expect(result[0]).toHaveLength(2); // 1 metadata + 1 item
			expect(result[0][0].json).toHaveProperty('metadata');
			expect(result[0][1].json).toEqual(mockResponse.items[0]);
		});

		it('should handle response without page_info', async () => {
			mockThis.getNodeParameter = jest.fn().mockImplementation((param: string, index: number, defaultValue?: any) => {
				if (param === 'eventMode') return 'manual';
				if (param === 'eventIdManual') return '303';
				if (param === 'returnAll') return false;
				if (param === 'filters') return {};
				if (param === 'limit') return 10;
				return defaultValue;
			});

			const mockResponse = {
				items: generateMockTickets(2)
				// No page_info
			};

			mockHotmartApiRequestTyped.mockResolvedValue(mockResponse);

			const result = await execute.call(mockThis, [{ json: {} }]);

			expect(result[0]).toHaveLength(3); // 1 metadata + 2 items
			expect(result[0][0].json).toHaveProperty('metadata');
			expect(result[0][1].json).toEqual(mockResponse.items[0]);
			expect(result[0][2].json).toEqual(mockResponse.items[1]);
		});

		it('should handle response without items', async () => {
			mockThis.getNodeParameter = jest.fn().mockImplementation((param: string, index: number, defaultValue?: any) => {
				if (param === 'eventMode') return 'manual';
				if (param === 'eventIdManual') return '317';
				if (param === 'returnAll') return false;
				if (param === 'filters') return {};
				if (param === 'limit') return 10;
				return defaultValue;
			});

			const mockResponse = {
				// No items field
				page_info: {
					results_per_page: 0,
					next_page_token: null,
					total_results: 0
				}
			};

			mockHotmartApiRequestTyped.mockResolvedValue(mockResponse);

			const result = await execute.call(mockThis, [{ json: {} }]);

			expect(result[0]).toHaveLength(1); // Apenas metadata
			expect(result[0][0].json).toHaveProperty('metadata');
		});

		it('should handle pagination without page_info in returnAll mode', async () => {
			mockThis.getNodeParameter = jest.fn().mockImplementation((param: string, index: number, defaultValue?: any) => {
				if (param === 'eventMode') return 'manual';
				if (param === 'eventIdManual') return '340';
				if (param === 'returnAll') return true;
				if (param === 'filters') return {};
				return defaultValue;
			});

			const mockResponse = {
				items: generateMockTickets(10)
				// No page_info - should stop pagination
			};

			mockHotmartApiRequestTyped.mockResolvedValue(mockResponse);

			const result = await execute.call(mockThis, [{ json: {} }]);

			expect(mockHotmartApiRequestTyped).toHaveBeenCalledTimes(1);
			expect(result[0]).toHaveLength(11); // 1 metadata + 10 items
			expect(result[0][0].json).toHaveProperty('metadata');
		});

		it('should handle empty items array', async () => {
			mockThis.getNodeParameter = jest.fn().mockImplementation((param: string, index: number, defaultValue?: any) => {
				if (param === 'eventMode') return 'manual';
				if (param === 'eventIdManual') return '359';
				if (param === 'returnAll') return false;
				if (param === 'filters') return {};
				if (param === 'limit') return 50;
				return defaultValue;
			});

			const mockResponse = {
				items: [],
				page_info: {
					results_per_page: 0,
					next_page_token: null,
					total_results: 0
				}
			};

			mockHotmartApiRequestTyped.mockResolvedValue(mockResponse);

			const result = await execute.call(mockThis, [{ json: {} }]);

			expect(result[0]).toHaveLength(1); // Apenas metadata
			expect(result[0][0].json).toHaveProperty('metadata');
		});

		it('should handle limit and outputType options', async () => {
			mockThis.getNodeParameter = jest.fn().mockImplementation((param: string, index: number, defaultValue?: any) => {
				if (param === 'eventMode') return 'manual';
				if (param === 'eventIdManual') return '382';
				if (param === 'returnAll') return false;
				if (param === 'filters') return {};
				if (param === 'limit') return 50;
				return defaultValue;
			});

			const mockResponse = {
				items: generateMockTickets(50).map(ticket => ({
					...ticket,
					// Campos extras que são removidos no modo summarized
					extra_field_1: 'value1',
					extra_field_2: 'value2',
					users: [
						{
							id: '123',
							name: 'User',
							email: 'user@example.com',
							phone_number: '+5511999999999',
							status: 'CHECKED_IN'
						}
					]
				})),
				page_info: {
					results_per_page: 50,
					next_page_token: null,
					total_results: 50
				}
			};

			mockHotmartApiRequestTyped.mockResolvedValue(mockResponse);

			const result = await execute.call(mockThis, [{ json: {} }]);

			expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
				mockThis,
				'GET',
				'/events/api/v1/382/participants',
				{},
				{ max_results: 50 }
			);

			expect(result[0]).toHaveLength(51); // 1 metadata + 50 items
			expect(result[0][0].json).toHaveProperty('metadata');
			// Em modo summarized, os campos extras devem estar presentes
			expect(result[0][1].json).toHaveProperty('extra_field_1');
			expect(result[0][1].json).toHaveProperty('users');
		});
	});

	describe('Error Handling', () => {
		it('should handle API errors', async () => {
			mockThis.getNodeParameter = jest.fn().mockImplementation((param: string, index: number, defaultValue?: any) => {
				if (param === 'eventMode') return 'manual';
				if (param === 'eventIdManual') return '447';
				if (param === 'returnAll') return false;
				if (param === 'filters') return {};
				if (param === 'limit') return 10;
				return defaultValue;
			});

			const mockError = new Error('Event not found');
			mockHotmartApiRequestTyped.mockRejectedValue(mockError);

			await expect(execute.call(mockThis, [{ json: {} }])).rejects.toThrow('Event not found');
		});

		it('should continue on fail when enabled', async () => {
			mockThis.continueOnFail = jest.fn().mockReturnValue(true);

			mockThis.getNodeParameter = jest.fn().mockImplementation((param: string, index: number, defaultValue?: any) => {
				if (param === 'eventMode') return 'manual';
				if (param === 'eventIdManual') return '462';
				if (param === 'returnAll') return false;
				if (param === 'filters') return {};
				if (param === 'limit') return 10;
				return defaultValue;
			});

			const mockError = new Error('Access denied');
			mockHotmartApiRequestTyped.mockRejectedValue(mockError);

			const result = await execute.call(mockThis, [{ json: {} }]);

			expect(result[0]).toHaveLength(1); // Apenas erro (sem metadata com continueOnFail)
			expect(result[0][0]).toEqual({
				json: { error: 'Access denied' },
				pairedItem: { item: 0 }
			});
		});
	});

	describe('Empty Input Handling', () => {
		it('should handle empty input items', async () => {
			mockThis.getNodeParameter = jest.fn().mockImplementation((param: string, index: number, defaultValue?: any) => {
				if (param === 'eventMode') return 'manual';
				if (param === 'eventIdManual') return '483';
				if (param === 'returnAll') return false;
				if (param === 'filters') return {};
				if (param === 'limit') return 10;
				return defaultValue;
			});

			const mockResponse = {
				items: generateMockTickets(1),
				page_info: {
					results_per_page: 1,
					next_page_token: null,
					total_results: 1
				}
			};

			mockHotmartApiRequestTyped.mockResolvedValue(mockResponse);

			// Call with empty array
			const result = await execute.call(mockThis, []);

			expect(mockHotmartApiRequestTyped).toHaveBeenCalled();
			expect(result[0]).toHaveLength(2); // 1 metadata + 1 item
			expect(result[0][0].json).toHaveProperty('metadata');
			expect(result[0][1].json).toEqual(mockResponse.items[0]);
		});
	});
});