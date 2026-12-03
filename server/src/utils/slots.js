
const SLOT_LABELS = {
  morning: 'Morning (fasting)',
  after_breakfast: 'After breakfast',
  after_lunch: 'After lunch',
  after_dinner: 'After dinner',
};

const SLOT_KEYS = Object.keys(SLOT_LABELS);
const MAX_READINGS_PER_DAY = SLOT_KEYS.length;

module.exports = {
  SLOT_LABELS,
  SLOT_KEYS,
  MAX_READINGS_PER_DAY,
};
