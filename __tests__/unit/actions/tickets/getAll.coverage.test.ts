import { execute } from '../../../../n8n-hotmart/nodes/Hotmart/v1/actions/tickets/getAll.operation';
import { createMockExecuteFunctions } from '../../../helpers/testHelpers';
import * as requestTyped from '../../../../n8n-hotmart/nodes/Hotmart/v1/transport/requestTyped';
import { IExecuteFunctions } from 'n8n-workflow';

// Mock dos módulos
jest.mock('../../../../n8n-hotmart/nodes/Hotmart/v1/transport/requestTyped');

describe('Tickets getAll - Coverage Tests', () => {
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
    mockThis.getInputData = jest.fn().mockReturnValue([{ json: {} }]);
  });

  describe('Ticket Status Modes (linhas 463, 465)', () => {
    it('should handle ticket status list mode', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            eventMode: 'list',
            event_id: 'EVT123',
            returnAll: false,
            ticketStatusMode: 'list',
            ticket_status: 'ACTIVE',
            ticketTypeMode: 'all',
            checkinStatusMode: 'all',
            filters: {},
            limit: 10,
            maxResults: 10
          };
          return params[param] !== undefined ? params[param] : '';
        });

      const mockResponse = {
        items: [
          {
            ticket_id: 'TKT001',
            ticket_status: 'ACTIVE',
            event_name: 'Test Event',
          }
        ],
        page_info: { total_results: 1 }
      };

      mockHotmartApiRequestTyped.mockResolvedValueOnce(mockResponse);

      await execute.call(mockThis, mockThis.getInputData());

      expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
        expect.anything(),
        'GET',
        '/events/api/v1/EVT123/participants',
        {},
        expect.objectContaining({
          ticket_status: 'ACTIVE',
          max_results: 10,
        })
      );
    });

    it('should handle ticket status manual mode', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            eventMode: 'manual',
            eventIdManual: 'EVT456',
            returnAll: false,
            ticketStatusMode: 'manual',
            ticketStatusManual: 'CANCELLED',
            ticketTypeMode: 'all',
            checkinStatusMode: 'all',
            filters: {},
            limit: 10,
            maxResults: 10
          };
          return params[param] !== undefined ? params[param] : '';
        });

      const mockResponse = {
        items: [
          {
            ticket_id: 'TKT002',
            ticket_status: 'CANCELLED',
            event_name: 'Cancelled Event',
          }
        ],
        page_info: { total_results: 1 }
      };

      mockHotmartApiRequestTyped.mockResolvedValueOnce(mockResponse);

      await execute.call(mockThis, mockThis.getInputData());

      expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
        expect.anything(),
        'GET',
        '/events/api/v1/EVT456/participants',
        {},
        expect.objectContaining({
          ticket_status: 'CANCELLED',
          max_results: 10,
        })
      );
    });
  });

  describe('Ticket Type Modes (linhas 471, 473)', () => {
    it('should handle ticket type list mode', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            eventMode: 'list',
            event_id: 'EVT789',
            returnAll: false,
            ticketStatusMode: 'all',
            ticketTypeMode: 'list',
            ticket_type: 'VIP',
            checkinStatusMode: 'all',
            filters: {},
            limit: 10,
            maxResults: 10
          };
          return params[param] !== undefined ? params[param] : '';
        });

      const mockResponse = {
        items: [
          {
            ticket_id: 'VIP001',
            ticket_type: 'VIP',
            event_name: 'VIP Event',
          }
        ],
        page_info: { total_results: 1 }
      };

      mockHotmartApiRequestTyped.mockResolvedValueOnce(mockResponse);

      await execute.call(mockThis, mockThis.getInputData());

      expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
        expect.anything(),
        'GET',
        '/events/api/v1/EVT789/participants',
        {},
        expect.objectContaining({
          ticket_type: 'VIP',
          max_results: 10,
        })
      );
    });

    it('should handle ticket type manual mode', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            eventMode: 'list',
            event_id: 'EVT101',
            returnAll: false,
            ticketStatusMode: 'all',
            ticketTypeMode: 'manual',
            ticketTypeManual: 'STANDARD',
            checkinStatusMode: 'all',
            filters: {},
            limit: 10,
            maxResults: 10
          };
          return params[param] !== undefined ? params[param] : '';
        });

      const mockResponse = {
        items: [
          {
            ticket_id: 'STD001',
            ticket_type: 'STANDARD',
            event_name: 'Standard Event',
          }
        ],
        page_info: { total_results: 1 }
      };

      mockHotmartApiRequestTyped.mockResolvedValueOnce(mockResponse);

      await execute.call(mockThis, mockThis.getInputData());

      expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
        expect.anything(),
        'GET',
        '/events/api/v1/EVT101/participants',
        {},
        expect.objectContaining({
          ticket_type: 'STANDARD',
          max_results: 10,
        })
      );
    });
  });

  describe('Checkin Status Modes (linhas 479, 481)', () => {
    it('should handle checkin status list mode', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            eventMode: 'list',
            event_id: 'EVT202',
            returnAll: false,
            ticketStatusMode: 'all',
            ticketTypeMode: 'all',
            checkinStatusMode: 'list',
            checkin_status: 'CHECKED_IN',
            filters: {},
            limit: 10,
            maxResults: 10
          };
          return params[param] !== undefined ? params[param] : '';
        });

      const mockResponse = {
        items: [
          {
            ticket_id: 'CHK001',
            checkin_status: 'CHECKED_IN',
            event_name: 'Checked Event',
          }
        ],
        page_info: { total_results: 1 }
      };

      mockHotmartApiRequestTyped.mockResolvedValueOnce(mockResponse);

      await execute.call(mockThis, mockThis.getInputData());

      expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
        expect.anything(),
        'GET',
        '/events/api/v1/EVT202/participants',
        {},
        expect.objectContaining({
          checkin_status: 'CHECKED_IN',
          max_results: 10,
        })
      );
    });

    it('should handle checkin status manual mode', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            eventMode: 'list',
            event_id: 'EVT303',
            returnAll: false,
            ticketStatusMode: 'all',
            ticketTypeMode: 'all',
            checkinStatusMode: 'manual',
            checkinStatusManual: 'NOT_CHECKED_IN',
            filters: {},
            limit: 10,
            maxResults: 10
          };
          return params[param] !== undefined ? params[param] : '';
        });

      const mockResponse = {
        items: [
          {
            ticket_id: 'NCHK001',
            checkin_status: 'NOT_CHECKED_IN',
            event_name: 'Pending Event',
          }
        ],
        page_info: { total_results: 1 }
      };

      mockHotmartApiRequestTyped.mockResolvedValueOnce(mockResponse);

      await execute.call(mockThis, mockThis.getInputData());

      expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
        expect.anything(),
        'GET',
        '/events/api/v1/EVT303/participants',
        {},
        expect.objectContaining({
          checkin_status: 'NOT_CHECKED_IN',
          max_results: 10,
        })
      );
    });
  });

  describe('Combined Filters', () => {
    it('should handle all filters in manual mode', async () => {
      mockThis.getNodeParameter = jest.fn()
        .mockImplementation((param: string) => {
          const params: Record<string, any> = {
            eventMode: 'manual',
            eventIdManual: 'EVT999',
            returnAll: false,
            ticketStatusMode: 'manual',
            ticketStatusManual: 'ACTIVE',
            ticketTypeMode: 'manual',
            ticketTypeManual: 'VIP',
            checkinStatusMode: 'manual',
            checkinStatusManual: 'CHECKED_IN',
            filters: {
              participant_email: 'vip@example.com',
            },
            limit: 10,
            maxResults: 10
          };
          return params[param] !== undefined ? params[param] : '';
        });

      const mockResponse = {
        items: [
          {
            ticket_id: 'VIP-CHK-001',
            ticket_status: 'ACTIVE',
            ticket_type: 'VIP',
            checkin_status: 'CHECKED_IN',
            participant_email: 'vip@example.com',
            event_name: 'Premium Event',
          }
        ],
        page_info: { total_results: 1 }
      };

      mockHotmartApiRequestTyped.mockResolvedValueOnce(mockResponse);

      await execute.call(mockThis, mockThis.getInputData());

      expect(mockHotmartApiRequestTyped).toHaveBeenCalledWith(
        expect.anything(),
        'GET',
        '/events/api/v1/EVT999/participants',
        {},
        expect.objectContaining({
          ticket_status: 'ACTIVE',
          ticket_type: 'VIP',
          checkin_status: 'CHECKED_IN',
          participant_email: 'vip@example.com',
          max_results: 10,
        })
      );
    });
  });
});