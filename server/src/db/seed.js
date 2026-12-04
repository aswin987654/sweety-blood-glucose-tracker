
const bcrypt = require('bcrypt');
const db = require('../db');
const { todayString, addDays } = require('../utils/dates');
const { SLOT_KEYS } = require('../utils/slots');

const DEMO = {
  name: 'Demo Patient',
  email: 'demo@sweety.app',
  password: 'Demo@1234',
};

const RANGES = {
  morning: [90, 130],
  after_breakfast: [125, 185],
  after_lunch: [120, 175],
  after_dinner: [115, 170],
};

const PER_DAY = [4, 4, 3, 4, 2, 4, 4];

let state = 42;

function rand() {
  state = (state * 1664525 + 1013904223) % 4294967296;
  return state / 4294967296;
}

const between = ([lo, hi]) =>
  Math.round(lo + rand() * (hi - lo));

async function seed() {
  await db.query(
    'DELETE FROM users WHERE email = $1',
    [DEMO.email]
  );

  const hash = await bcrypt.hash(DEMO.password, 10);

  const { rows } = await db.query(
    `INSERT INTO users (name, email, password_hash)
     VALUES ($1, $2, $3)
     RETURNING id`,
    [DEMO.name, DEMO.email, hash]
  );

  const userId = rows[0].id;
  const today = todayString();

  let inserted = 0;

  for (let i = 0; i < 70; i += 1) {
    const date = addDays(today, -i);

    for (const slot of SLOT_KEYS.slice(0, PER_DAY[i % PER_DAY.length])) {
      await db.query(
        `INSERT INTO readings (user_id, reading_date, slot, value)
         VALUES ($1, $2, $3, $4)`,
        [userId, date, slot, between(RANGES[slot])]
      );

      inserted += 1;
    }
  }

  console.log(
    `Seeded ${DEMO.email} / ${DEMO.password} with ${inserted} readings`
  );
}

seed()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => db.pool.end());
