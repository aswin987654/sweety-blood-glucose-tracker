
const { SLOT_LABELS } = require('./slots');

const SLOT_ORDER_SQL = `CASE slot
  WHEN 'morning' THEN 1
  WHEN 'after_breakfast' THEN 2
  WHEN 'after_lunch' THEN 3
  ELSE 4
END`;

const toDto = (row) => ({
  id: row.id,
  date: row.reading_date,
  slot: row.slot,
  slotLabel: SLOT_LABELS[row.slot],
  value: row.value,
});

module.exports = { SLOT_ORDER_SQL, toDto };
