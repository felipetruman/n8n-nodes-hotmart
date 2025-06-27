import { calculatePeriodDates, convertToTimestamp } from '../../../n8n-hotmart/nodes/Hotmart/v1/helpers/dateUtils';

describe('DateUtils - Missing Coverage Tests', () => {
  describe('calculatePeriodDates - Missing Periods', () => {
    const mockNow = new Date('2025-06-16T10:00:00Z');
    
    beforeEach(() => {
      jest.useFakeTimers();
      jest.setSystemTime(mockNow);
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    // Lines 197-204: last24Hours and last48Hours
    it('should calculate last24Hours period', () => {
      const result = calculatePeriodDates('last24Hours');
      expect(result).not.toBeNull();
      expect(result!.endDate).toEqual(mockNow);
      
      const expectedStart = new Date(mockNow);
      expectedStart.setHours(expectedStart.getHours() - 24);
      expect(result!.startDate).toEqual(expectedStart);
    });

    it('should calculate last48Hours period', () => {
      const result = calculatePeriodDates('last48Hours');
      expect(result).not.toBeNull();
      expect(result!.endDate).toEqual(mockNow);
      
      const expectedStart = new Date(mockNow);
      expectedStart.setHours(expectedStart.getHours() - 48);
      expect(result!.startDate).toEqual(expectedStart);
    });

    // Lines 212-214: last2Weeks
    it('should calculate last2Weeks period', () => {
      const result = calculatePeriodDates('last2Weeks');
      expect(result).not.toBeNull();
      expect(result!.endDate).toEqual(mockNow);
      
      const expectedStart = new Date(mockNow);
      expectedStart.setDate(expectedStart.getDate() - 14);
      expect(result!.startDate).toEqual(expectedStart);
    });

    // Lines 222-224: last60Days
    it('should calculate last60Days period', () => {
      const result = calculatePeriodDates('last60Days');
      expect(result).not.toBeNull();
      expect(result!.endDate).toEqual(mockNow);
      
      const expectedStart = new Date(mockNow);
      expectedStart.setDate(expectedStart.getDate() - 60);
      expect(result!.startDate).toEqual(expectedStart);
    });

    // Lines 232-234: last180Days
    it('should calculate last180Days period', () => {
      const result = calculatePeriodDates('last180Days');
      expect(result).not.toBeNull();
      expect(result!.endDate).toEqual(mockNow);
      
      const expectedStart = new Date(mockNow);
      expectedStart.setDate(expectedStart.getDate() - 180);
      expect(result!.startDate).toEqual(expectedStart);
    });

    // Lines 236-239: last365Days
    it('should calculate last365Days period', () => {
      const result = calculatePeriodDates('last365Days');
      expect(result).not.toBeNull();
      expect(result!.endDate).toEqual(mockNow);
      
      const expectedStart = new Date(mockNow);
      expectedStart.setDate(expectedStart.getDate() - 365);
      expect(result!.startDate).toEqual(expectedStart);
    });

    // Lines 242-244: currentMonth
    it('should calculate currentMonth period', () => {
      const result = calculatePeriodDates('currentMonth');
      expect(result).not.toBeNull();
      expect(result!.endDate).toEqual(mockNow);
      
      const expectedStart = new Date(mockNow.getFullYear(), mockNow.getMonth(), 1);
      expect(result!.startDate).toEqual(expectedStart);
    });

    // Lines 264-265: lastQuarter when in Q2-Q4
    it('should calculate lastQuarter when in Q3', () => {
      const augustDate = new Date('2025-08-15T10:00:00Z');
      jest.setSystemTime(augustDate);
      
      const result = calculatePeriodDates('lastQuarter');
      expect(result).not.toBeNull();
      
      // Q3 (Jul-Sep), so last quarter is Q2 (Apr-Jun)
      expect(result!.startDate).toEqual(new Date(2025, 3, 1)); // April 1
      expect(result!.endDate).toEqual(new Date(2025, 5, 30)); // June 30
    });

    // Lines 270-272: currentSemester
    it('should calculate currentSemester period', () => {
      const result = calculatePeriodDates('currentSemester');
      expect(result).not.toBeNull();
      expect(result!.endDate).toEqual(mockNow);
      
      // June is in S1 (Jan-Jun)
      const expectedStart = new Date(mockNow.getFullYear(), 0, 1);
      expect(result!.startDate).toEqual(expectedStart);
    });

    it('should calculate currentSemester when in S2', () => {
      const augustDate = new Date('2025-08-15T10:00:00Z');
      jest.setSystemTime(augustDate);
      
      const result = calculatePeriodDates('currentSemester');
      expect(result).not.toBeNull();
      
      // August is in S2 (Jul-Dec)
      const expectedStart = new Date(2025, 6, 1); // July 1
      expect(result!.startDate).toEqual(expectedStart);
    });

    // Lines 281-282: lastSemester when in S2
    it('should calculate lastSemester when in S2', () => {
      const augustDate = new Date('2025-08-15T10:00:00Z');
      jest.setSystemTime(augustDate);
      
      const result = calculatePeriodDates('lastSemester');
      expect(result).not.toBeNull();
      
      // In S2, last semester is S1 of same year
      expect(result!.startDate).toEqual(new Date(2025, 0, 1)); // Jan 1
      expect(result!.endDate).toEqual(new Date(2025, 5, 30)); // Jun 30
    });

    // Lines 287-293: currentYear and lastYearComplete
    it('should calculate currentYear period', () => {
      const result = calculatePeriodDates('currentYear');
      expect(result).not.toBeNull();
      expect(result!.endDate).toEqual(mockNow);
      
      const expectedStart = new Date(mockNow.getFullYear(), 0, 1);
      expect(result!.startDate).toEqual(expectedStart);
    });

    it('should calculate lastYearComplete period', () => {
      const result = calculatePeriodDates('lastYearComplete');
      expect(result).not.toBeNull();
      
      const lastYear = mockNow.getFullYear() - 1;
      expect(result!.startDate).toEqual(new Date(lastYear, 0, 1));
      expect(result!.endDate).toEqual(new Date(lastYear, 11, 31));
    });

    // Lines 319-321: trialPeriod
    it('should calculate trialPeriod', () => {
      const result = calculatePeriodDates('trialPeriod');
      expect(result).not.toBeNull();
      expect(result!.endDate).toEqual(mockNow);
      
      const expectedStart = new Date(mockNow);
      expectedStart.setDate(expectedStart.getDate() - 30);
      expect(result!.startDate).toEqual(expectedStart);
    });

    // Lines 331-334: newToday
    it('should calculate newToday period', () => {
      const result = calculatePeriodDates('newToday');
      expect(result).not.toBeNull();
      
      const expectedStart = new Date(mockNow);
      expectedStart.setHours(0, 0, 0, 0);
      expect(result!.startDate).toEqual(expectedStart);
      expect(result!.endDate).toEqual(mockNow);
    });

    // Lines 345-358: samePeridLastYear and previousPeriod
    it('should calculate samePeridLastYear', () => {
      const result = calculatePeriodDates('samePeridLastYear');
      expect(result).not.toBeNull();
      
      const yearAgo = new Date(mockNow);
      yearAgo.setFullYear(yearAgo.getFullYear() - 1);
      
      const expectedStart = new Date(yearAgo);
      expectedStart.setDate(expectedStart.getDate() - 30);
      
      expect(result!.startDate).toEqual(expectedStart);
      expect(result!.endDate).toEqual(yearAgo);
    });

    it('should calculate previousPeriod', () => {
      const result = calculatePeriodDates('previousPeriod');
      expect(result).not.toBeNull();
      
      const expectedStart = new Date(mockNow);
      expectedStart.setDate(expectedStart.getDate() - 60);
      
      const expectedEnd = new Date(mockNow);
      expectedEnd.setDate(expectedEnd.getDate() - 30);
      
      expect(result!.startDate).toEqual(expectedStart);
      expect(result!.endDate).toEqual(expectedEnd);
    });

    // Lines 423-441: cyberMonday (already complex, checking if properly covered)
    it('should calculate cyberMonday period', () => {
      // Set date to December 2025 to get last Cyber Monday
      const decemberDate = new Date('2025-12-15T10:00:00Z');
      jest.setSystemTime(decemberDate);
      
      const result = calculatePeriodDates('cyberMonday');
      expect(result).not.toBeNull();
      
      // Cyber Monday 2025 would be December 1st
      // (Black Friday is Nov 28, so Cyber Monday is Dec 1)
      expect(result!.startDate.getMonth()).toBe(11); // December
      expect(result!.startDate.getDate()).toBe(1);
      expect(result!.endDate.getMonth()).toBe(11);
      expect(result!.endDate.getDate()).toBe(1);
    });

    // Lines 565-569: easter
    it('should calculate easter period', () => {
      const result = calculatePeriodDates('easter');
      expect(result).not.toBeNull();
      
      // Easter 2025 is April 20
      expect(result!.startDate.getMonth()).toBe(3); // April
      expect(result!.startDate.getDate()).toBe(13); // Week before
      expect(result!.endDate.getMonth()).toBe(3);
      expect(result!.endDate.getDate()).toBe(20);
    });

    // Lines 207-209: last7Days
    it('should calculate last7Days period', () => {
      const result = calculatePeriodDates('last7Days');
      expect(result).not.toBeNull();
      expect(result!.endDate).toEqual(mockNow);
      
      const expectedStart = new Date(mockNow);
      expectedStart.setDate(expectedStart.getDate() - 7);
      expect(result!.startDate).toEqual(expectedStart);
    });

    // Lines 227-229: last90Days
    it('should calculate last90Days period', () => {
      const result = calculatePeriodDates('last90Days');
      expect(result).not.toBeNull();
      expect(result!.endDate).toEqual(mockNow);
      
      const expectedStart = new Date(mockNow);
      expectedStart.setDate(expectedStart.getDate() - 90);
      expect(result!.startDate).toEqual(expectedStart);
    });

    // Lines 298-315: renewalPeriod, renewal30Days, churnRisk
    it('should calculate renewalPeriod', () => {
      const result = calculatePeriodDates('renewalPeriod');
      expect(result).not.toBeNull();
      expect(result!.startDate).toEqual(mockNow);
      
      const expectedEnd = new Date(mockNow);
      expectedEnd.setDate(expectedEnd.getDate() + 7);
      expect(result!.endDate).toEqual(expectedEnd);
    });

    it('should calculate renewal30Days', () => {
      const result = calculatePeriodDates('renewal30Days');
      expect(result).not.toBeNull();
      expect(result!.startDate).toEqual(mockNow);
      
      const expectedEnd = new Date(mockNow);
      expectedEnd.setDate(expectedEnd.getDate() + 30);
      expect(result!.endDate).toEqual(expectedEnd);
    });

    it('should calculate churnRisk', () => {
      const result = calculatePeriodDates('churnRisk');
      expect(result).not.toBeNull();
      expect(result!.startDate).toEqual(mockNow);
      
      const expectedEnd = new Date(mockNow);
      expectedEnd.setDate(expectedEnd.getDate() + 30);
      expect(result!.endDate).toEqual(expectedEnd);
    });

    // Lines 325-327: recentCancellations
    it('should calculate recentCancellations', () => {
      const result = calculatePeriodDates('recentCancellations');
      expect(result).not.toBeNull();
      expect(result!.endDate).toEqual(mockNow);
      
      const expectedStart = new Date(mockNow);
      expectedStart.setDate(expectedStart.getDate() - 7);
      expect(result!.startDate).toEqual(expectedStart);
    });

    // Lines 339-340: activeSubscriptions and delayedSubscriptions
    it('should calculate activeSubscriptions', () => {
      const result = calculatePeriodDates('activeSubscriptions');
      expect(result).not.toBeNull();
      expect(result!.endDate).toEqual(mockNow);
      expect(result!.startDate).toEqual(new Date('1970-01-01T00:00:00Z'));
    });

    it('should calculate delayedSubscriptions', () => {
      const result = calculatePeriodDates('delayedSubscriptions');
      expect(result).not.toBeNull();
      expect(result!.endDate).toEqual(mockNow);
      expect(result!.startDate).toEqual(new Date('1970-01-01T00:00:00Z'));
    });

    // Lines 363-395: Special periods (allTime, thisWeek, lastWeek, yesterday, today)
    it('should calculate allTime period', () => {
      const result = calculatePeriodDates('allTime');
      expect(result).not.toBeNull();
      expect(result!.endDate).toEqual(mockNow);
      expect(result!.startDate).toEqual(new Date('1970-01-01T00:00:00Z'));
    });

    it('should calculate thisWeek period', () => {
      const result = calculatePeriodDates('thisWeek');
      expect(result).not.toBeNull();
      expect(result!.endDate).toEqual(mockNow);
      
      // The function uses setHours which operates in local time
      // Just verify it's the start of a day
      expect(result!.startDate.getHours()).toBeLessThanOrEqual(3); // Allow for timezone differences
      expect(result!.startDate.getDay()).toBe(0); // Sunday
    });

    it('should calculate lastWeek period', () => {
      const result = calculatePeriodDates('lastWeek');
      expect(result).not.toBeNull();
      
      // Verify it's a full week
      expect(result!.startDate.getDay()).toBe(0); // Sunday
      expect(result!.endDate.getDay()).toBe(6); // Saturday
      
      // Verify the dates are roughly a week apart
      const diff = result!.endDate.getTime() - result!.startDate.getTime();
      const daysDiff = diff / (1000 * 60 * 60 * 24);
      expect(daysDiff).toBeGreaterThanOrEqual(6);
      expect(daysDiff).toBeLessThan(8);
    });

    it('should calculate yesterday period', () => {
      const result = calculatePeriodDates('yesterday');
      expect(result).not.toBeNull();
      
      // Verify it's a single day
      const diff = result!.endDate.getTime() - result!.startDate.getTime();
      const hoursDiff = diff / (1000 * 60 * 60);
      expect(hoursDiff).toBeGreaterThanOrEqual(23);
      expect(hoursDiff).toBeLessThan(25);
      
      // Verify it's before today
      expect(result!.endDate.getTime()).toBeLessThan(mockNow.getTime());
    });

    it('should calculate today period', () => {
      const result = calculatePeriodDates('today');
      expect(result).not.toBeNull();
      
      // Start should be beginning of day
      expect(result!.startDate.getHours()).toBeLessThanOrEqual(3); // Allow for timezone
      
      // End should be current time
      expect(result!.endDate).toEqual(mockNow);
      
      // Same day
      expect(result!.startDate.toDateString()).toBe(mockNow.toDateString());
    });

    // Line 624: unrecognized period returns null
    it('should return null for unrecognized period', () => {
      const result = calculatePeriodDates('invalidPeriod');
      expect(result).toBeNull();
    });
  });

  describe('convertToTimestamp - Date object handling', () => {
    it('should convert Date objects to timestamp', () => {
      const date = new Date('2024-01-01T00:00:00Z');
      expect(convertToTimestamp(date)).toBe(1704067200000);
    });

    it('should handle Date object with different timezones', () => {
      const date = new Date('2024-01-01T00:00:00-03:00');
      expect(convertToTimestamp(date)).toBe(1704078000000);
    });
  });

  describe('convertToTimestamp - Brazilian date format edge cases', () => {
    it('should handle Brazilian date format with time', () => {
      const dateString = '25/12/2024 15:30:45';
      const result = convertToTimestamp(dateString);
      
      // Date.parse doesn't handle BR format with time by default
      // Our function should fail to parse this format
      expect(result).toBeUndefined();
    });

    it('should handle ambiguous Brazilian dates', () => {
      // 12/11/2024 could be Nov 12 or Dec 11
      const dateString = '12/11/2024';
      const result = convertToTimestamp(dateString);
      
      // Our function tries to be smart about BR format
      expect(result).toBeDefined();
    });
  });
});