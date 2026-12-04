
const express = require('express');
const db = require('../db');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const requireAuth = require('../middleware/auth');

const { SLOT_ORDER_SQL, toDto } = require('../utils/readingDto');
const {
  isValidDateString,
  todayString,
  monthToDateRange,
  previousMonthRange,
} = require('../utils/dates');

const router = express.Router();

router.use(requireAuth);

// Validate the selected date.
function getSelectedDate(req) {
  const date = req.query.date || todayString();

  if (!isValidDateString(date)) {
    throw new ApiError(400, 'Please choose a valid date.', 'date');
  }

  if (date > todayString()) {
    throw new ApiError(400, 'Date cannot be in the future.', 'date');
  }

  return date;
}

// Calculate statistics for a date range.
async function getStats(userId, from, to) {
  const { rows } = await db.query(
    `SELECT
       COUNT(*)::int AS count,
       MAX(value) AS highest,
       MIN(value) AS lowest,
       ROUND(AVG(value), 1) AS average
     FROM readings
     WHERE user_id = $1
       AND reading_date BETWEEN $2 AND $3`,
    [userId, from, to]
  );

  const r = rows[0];

  return {
    from,
    to,
    count: r.count,
    highest: r.highest,
    lowest: r.lowest,
    average: r.average === null ? null : Number(r.average),
  };
}

// Daily report.
router.get('/daily', asyncHandler(async (req, res) => {
  const date = getSelectedDate(req);
  const stats = await getStats(req.userId, date, date);

  const { rows } = await db.query(
    `SELECT id, reading_date, slot, value
     FROM readings
     WHERE user_id = $1 AND reading_date = $2
     ORDER BY ${SLOT_ORDER_SQL}`,
    [req.userId, date]
  );

  res.json({
    type: 'daily',
    ...stats,
    readings: rows.map(toDto),
  });
}));

// Month-to-date report.
router.get('/month-to-date', asyncHandler(async (req, res) => {
  const { from, to } = monthToDateRange(getSelectedDate(req));

  res.json({
    type: 'month-to-date',
    ...(await getStats(req.userId, from, to)),
  });
}));

// Previous full month report.
router.get('/monthly', asyncHandler(async (req, res) => {
  const { from, to } = previousMonthRange(getSelectedDate(req));

  res.json({
    type: 'monthly',
    ...(await getStats(req.userId, from, to)),
  });
}));

// Monthly glucose trend (daily averages).
router.get('/trend', asyncHandler(async (req, res) => {
  const { from, to } = monthToDateRange(getSelectedDate(req));

  const { rows } = await db.query(
    `SELECT
       TO_CHAR(reading_date, 'YYYY-MM-DD') AS date,
       ROUND(AVG(value), 1) AS average,
       MAX(value) AS highest,
       MIN(value) AS lowest,
       COUNT(*)::int AS count
     FROM readings
     WHERE user_id = $1
       AND reading_date BETWEEN $2 AND $3
     GROUP BY reading_date
     ORDER BY reading_date ASC`,
    [req.userId, from, to]
  );

  res.json({
    type: 'trend',
    from,
    to,
    data: rows.map((row) => ({
      ...row,
      average: Number(row.average),
      highest: Number(row.highest),
      lowest: Number(row.lowest),
    })),
  });
}));

module.exports = router;
