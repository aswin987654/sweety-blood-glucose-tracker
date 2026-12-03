
const express = require('express');
const db = require('../db');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const requireAuth = require('../middleware/auth');

const { validateReading } = require('../validators/readingValidator');
const { SLOT_LABELS, MAX_READINGS_PER_DAY } = require('../utils/slots');
const { SLOT_ORDER_SQL, toDto } = require('../utils/readingDto');
const { isValidDateString } = require('../utils/dates');

const router = express.Router();

router.use(requireAuth);

const COLUMNS = 'id, reading_date, slot, value';

const article = (label) => (/^[aeiou]/i.test(label) ? 'an' : 'a');

function duplicateError(slot) {
  const label = SLOT_LABELS[slot];

  return new ApiError(
    409,
    `You already have ${article(label)} ${label} reading for this date.`,
    'slot'
  );
}

// Check daily limit and duplicate slot.
async function assertCanSave(userId, { date, slot }, excludeId = null) {
  const count = await db.query(
    `SELECT COUNT(*)::int AS n
     FROM readings
     WHERE user_id = $1
       AND reading_date = $2
       AND ($3::int IS NULL OR id <> $3)`,
    [userId, date, excludeId]
  );

  if (count.rows[0].n >= MAX_READINGS_PER_DAY) {
    throw new ApiError(
      409,
      'You can add only 4 readings per day.',
      'date'
    );
  }

  const dup = await db.query(
    `SELECT 1
     FROM readings
     WHERE user_id = $1
       AND reading_date = $2
       AND slot = $3
       AND ($4::int IS NULL OR id <> $4)`,
    [userId, date, slot, excludeId]
  );

  if (dup.rowCount > 0) {
    throw duplicateError(slot);
  }
}

// Validate reading ID.
function parseId(req) {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id < 1) {
    throw new ApiError(404, 'Reading not found.');
  }

  return id;
}

// LIST: Get readings with pagination and optional date filter.
router.get('/', asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));

  const params = [req.userId];
  let where = 'user_id = $1';

  if (req.query.date) {
    if (!isValidDateString(req.query.date)) {
      throw new ApiError(400, 'Please choose a valid date.', 'date');
    }

    params.push(req.query.date);
    where += ` AND reading_date = $${params.length}`;
  }

  const total = await db.query(
    `SELECT COUNT(*)::int AS n
     FROM readings
     WHERE ${where}`,
    params
  );

  const rows = await db.query(
    `SELECT ${COLUMNS}
     FROM readings
     WHERE ${where}
     ORDER BY reading_date DESC, ${SLOT_ORDER_SQL}
     LIMIT ${limit}
     OFFSET ${(page - 1) * limit}`,
    params
  );

  res.json({
    data: rows.rows.map(toDto),
    page,
    limit,
    total: total.rows[0].n,
  });
}));

// CREATE: Add a new glucose reading.
router.post('/', asyncHandler(async (req, res) => {
  const { error, data } = validateReading(req.body || {});

  if (error) {
    throw new ApiError(400, error.message, error.field);
  }

  await assertCanSave(req.userId, data);

  try {
    const { rows } = await db.query(
      `INSERT INTO readings (user_id, reading_date, slot, value)
       VALUES ($1, $2, $3, $4)
       RETURNING ${COLUMNS}`,
      [req.userId, data.date, data.slot, data.value]
    );

    res.status(201).json(toDto(rows[0]));
  } catch (err) {
    if (err.code === '23505') {
      throw duplicateError(data.slot);
    }

    throw err;
  }
}));

// UPDATE: Modify an existing reading.
router.put('/:id', asyncHandler(async (req, res) => {
  const id = parseId(req);

  const { error, data } = validateReading(req.body || {});

  if (error) {
    throw new ApiError(400, error.message, error.field);
  }

  const existing = await db.query(
    'SELECT id FROM readings WHERE id = $1 AND user_id = $2',
    [id, req.userId]
  );

  if (existing.rowCount === 0) {
    throw new ApiError(404, 'Reading not found.');
  }

  await assertCanSave(req.userId, data, id);

  try {
    const { rows } = await db.query(
      `UPDATE readings
       SET reading_date = $1,
           slot = $2,
           value = $3,
           updated_at = NOW()
       WHERE id = $4 AND user_id = $5
       RETURNING ${COLUMNS}`,
      [data.date, data.slot, data.value, id, req.userId]
    );

    res.json(toDto(rows[0]));
  } catch (err) {
    if (err.code === '23505') {
      throw duplicateError(data.slot);
    }

    throw err;
  }
}));

// DELETE: Remove a reading belonging to the logged-in user.
router.delete('/:id', asyncHandler(async (req, res) => {
  const id = parseId(req);

  const result = await db.query(
    'DELETE FROM readings WHERE id = $1 AND user_id = $2',
    [id, req.userId]
  );

  if (result.rowCount === 0) {
    throw new ApiError(404, 'Reading not found.');
  }

  res.status(204).end();
}));

module.exports = router;
