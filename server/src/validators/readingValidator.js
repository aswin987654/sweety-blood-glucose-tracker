const { SLOT_KEYS } = require('../utils/slots');
const { isValidDateString, todayString } = require('../utils/dates');

const fail = (field, message) => ({
  error: { field, message },
});

function validateReading(body) {
  const { date, slot, value } = body;

  if (value === undefined || value === null || String(value).trim() === '') {
    return fail('value', 'Please enter a glucose value.');
  }

  const n = Number(value);

  if (!Number.isInteger(n) || n < 40 || n > 600) {
    return fail('value', 'Value must be between 40 and 600 mg/dl.');
  }

  if (!SLOT_KEYS.includes(slot)) {
    return fail('slot', 'Please choose a time slot.');
  }

  if (!isValidDateString(date)) {
    return fail('date', 'Please choose a valid date.');
  }

  if (date > todayString()) {
    return fail('date', 'Date cannot be in the future.');
  }

  return {
    data: { date, slot, value: n },
  };
}

module.exports = { validateReading };