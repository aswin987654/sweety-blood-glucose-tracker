const { validateReading } = require('../src/validators/readingValidator');

const ok = {
  date: '2026-10-15',
  slot: 'after_lunch',
  value: 120,
};

describe('validateReading', () => {
  test('accepts a valid reading', () => {
    expect(validateReading(ok).data).toEqual({
      date: '2026-10-15',
      slot: 'after_lunch',
      value: 120,
    });
  });

  test('requires a value', () => {
    const { error } = validateReading({ ...ok, value: '' });
    expect(error.message).toBe('Please enter a glucose value.');
  });

  test.each([39, 601, 120.5, 'abc'])(
    'rejects value %p',
    (value) => {
      const { error } = validateReading({ ...ok, value });
      expect(error.message).toBe(
        'Value must be between 40 and 600 mg/dl.'
      );
    }
  );

  test.each([40, 600])('accepts boundary value %p', (value) => {
    expect(validateReading({ ...ok, value }).error).toBeUndefined();
  });

  test('rejects a future date', () => {
    const { error } = validateReading({
      ...ok,
      date: '2999-01-01',
    });
    expect(error.message).toBe('Date cannot be in the future.');
  });

  test('rejects an impossible date', () => {
    const { error } = validateReading({
      ...ok,
      date: '2026-02-30',
    });
    expect(error.message).toBe('Please choose a valid date.');
  });
});