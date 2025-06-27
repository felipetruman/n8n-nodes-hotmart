import { convertToTimestamp, processDateParameters } from '../../../n8n-hotmart/nodes/Hotmart/v1/helpers/dateUtils';

describe('DateUtils', () => {
  describe('convertToTimestamp', () => {
    it('should return number timestamps as-is', () => {
      const timestamp = 1704067200000;
      expect(convertToTimestamp(timestamp)).toBe(timestamp);
    });

    it('should convert ISO date strings to timestamp', () => {
      const dateString = '2024-01-01T00:00:00Z';
      const expectedTimestamp = 1704067200000;
      expect(convertToTimestamp(dateString)).toBe(expectedTimestamp);
    });

    it('should convert date strings without timezone to UTC', () => {
      const dateString = '2024-01-01 00:00:00';
      const expectedTimestamp = 1704067200000; // UTC timestamp
      const result = convertToTimestamp(dateString);
      // Our function adds Z to dates without timezone, making them UTC
      expect(result).toBe(expectedTimestamp);
    });

    it('should handle dates with timezone offset', () => {
      const dateString = '2024-01-01T00:00:00-03:00';
      const expectedTimestamp = 1704078000000; // 3 hours ahead
      expect(convertToTimestamp(dateString)).toBe(expectedTimestamp);
    });

    it('should return undefined for invalid date strings', () => {
      expect(convertToTimestamp('invalid-date')).toBeUndefined();
      expect(convertToTimestamp('2024-13-01')).toBeUndefined(); // Invalid month
      expect(convertToTimestamp('2024-01-32')).toBeUndefined(); // Invalid day
    });

    it('should handle edge cases', () => {
      expect(convertToTimestamp('')).toBeUndefined();
      expect(convertToTimestamp(null)).toBeUndefined();
      expect(convertToTimestamp(undefined)).toBeUndefined();
      expect(convertToTimestamp(0)).toBe(0); // Epoch timestamp as number
      expect(convertToTimestamp('1970-01-01T00:00:00Z')).toBe(0); // Epoch as date string
    });

    it('should handle different date formats', () => {
      // Without timezone indicator - JavaScript Date.parse treats as local time
      // The result will depend on the system timezone
      const result = convertToTimestamp('2024-01-01T12:00:00');
      expect(typeof result).toBe('number');
      expect(result).toBeGreaterThan(0);
      
      // With lowercase z
      expect(convertToTimestamp('2024-01-01T00:00:00z')).toBe(1704067200000);
      
      // With uppercase Z
      expect(convertToTimestamp('2024-01-01T00:00:00Z')).toBe(1704067200000);
    });

    it('should return undefined for non-string and non-number inputs', () => {
      // Testing line 34 - when input is neither string nor number
      expect(convertToTimestamp(null as any)).toBeUndefined();
      expect(convertToTimestamp(undefined as any)).toBeUndefined();
      expect(convertToTimestamp({} as any)).toBeUndefined();
      expect(convertToTimestamp([] as any)).toBeUndefined();
      expect(convertToTimestamp(true as any)).toBeUndefined();
      expect(convertToTimestamp(false as any)).toBeUndefined();
    });
  });

  describe('processDateParameters', () => {
    it('should remove broken date fields', () => {
      const params = {
        name: 'Test',
        date_created: '2024-01-01',
        date_modified: '2024-01-02',
        accession_date_begin: '2024-01-03',
        accession_date_end: '2024-01-04',
        valid_field: 'value'
      };

      const result = processDateParameters(params);

      expect(result).toEqual({
        name: 'Test',
        valid_field: 'value'
      });
      expect(result.date_created).toBeUndefined();
      expect(result.date_modified).toBeUndefined();
      expect(result.accession_date_begin).toBeUndefined();
      expect(result.accession_date_end).toBeUndefined();
    });

    it('should convert date fields to milliseconds', () => {
      const params = {
        start_date: '2024-01-01',
        end_date: '2024-01-31T23:59:59Z',
        accession_date: '2024-02-01T00:00:00Z',
        cancelation_date: 1704067200000, // Already in milliseconds
        other_field: 'test'
      };

      const result = processDateParameters(params);

      expect(result.start_date).toBe(1704067200000);
      expect(result.end_date).toBe(1706745599000);
      expect(result.accession_date).toBe(1706745600000);
      expect(result.cancelation_date).toBe(1704067200000);
      expect(result.other_field).toBe('test');
    });

    it('should not convert dates for flexible endpoints', () => {
      const params = {
        start_date: '2024-01-01',
        end_date: '01/01/2024',
        last_update: '2024-01-01T00:00:00Z'
      };

      // Test tickets endpoint
      const ticketsResult = processDateParameters(params, '/events/api/v1/123/participants');
      expect(ticketsResult.start_date).toBe('2024-01-01');
      expect(ticketsResult.end_date).toBe('01/01/2024');
      expect(ticketsResult.last_update).toBe('2024-01-01T00:00:00Z');

      // Test events endpoint
      const eventsResult = processDateParameters(params, '/tickets/some-path');
      expect(eventsResult.start_date).toBe('2024-01-01');
      expect(eventsResult.end_date).toBe('01/01/2024');
    });

    it('should convert dates for non-flexible endpoints', () => {
      const params = {
        start_date: '2024-01-01',
        end_date: '2024-01-31'
      };

      // Test sales endpoint
      const salesResult = processDateParameters(params, '/payments/api/v1/sales/history');
      expect(salesResult.start_date).toBe(1704067200000);
      expect(salesResult.end_date).toBe(1706659200000);

      // Test subscription endpoint
      const subResult = processDateParameters(params, '/payments/api/v1/subscriptions');
      expect(subResult.start_date).toBe(1704067200000);
      expect(subResult.end_date).toBe(1706659200000);
    });

    it('should remove invalid date values', () => {
      const params = {
        start_date: 'invalid-date',
        end_date: '2024-01-01',
        transaction_date: null,
        activation_date: undefined,
        valid_field: 'test'
      };

      const result = processDateParameters(params);

      expect(result.start_date).toBeUndefined();
      expect(result.end_date).toBe(1704067200000);
      expect(result.transaction_date).toBe(null); // null is not processed, just passed through
      expect(result.activation_date).toBe(undefined); // undefined is passed through
      expect(result.valid_field).toBe('test');
    });

    it('should handle Brazilian date format', () => {
      const params = {
        start_date: '01/01/2024',
        end_date: '31/01/2024'
      };

      const result = processDateParameters(params);

      // Note: Date.parse treats 01/01/2024 as MM/DD/YYYY, so it's January 1st
      // But 31/01/2024 is invalid in US format, so it gets parsed correctly as BR format
      // Using more timezone-agnostic expectations
      expect(result.start_date).toBeGreaterThan(1704000000000); // Around January 1st, 2024
      expect(result.start_date).toBeLessThan(1704100000000);
      expect(result.end_date).toBe(1706659200000); // January 31st UTC
    });
  });
});