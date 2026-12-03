const {
  isValidDateString,
  addDays,
  monthToDateRange,
  previousMonthRange,
} = require('../src/utils/dates');

describe('Date utilities', () => {
  test('accepts a valid date', () => {
    expect(isValidDateString('2026-12-03')).toBe(true);
  });

  test('rejects an invalid calendar date', () => {
    expect(isValidDateString('2026-02-30')).toBe(false);
  });

  test('rejects an incorrectly formatted date', () => {
    expect(isValidDateString('03-12-2026')).toBe(false);
  });

  test('adds days correctly across a month boundary', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
  });

  test('calculates month-to-date range', () => {
    expect(monthToDateRange('2026-12-03')).toEqual({
      from: '2026-12-01',
      to: '2026-12-03',
    });
  });

  test('calculates previous month range', () => {
    expect(previousMonthRange('2026-12-03')).toEqual({
      from: '2026-11-01',
      to: '2026-11-30',
    });
  });

  test('handles January when calculating previous month', () => {
    expect(previousMonthRange('2027-01-15')).toEqual({
      from: '2026-12-01',
      to: '2026-12-31',
    });
  });
});