
const request = require('supertest');
const app = require('../src/app');
const db = require('../src/db');
const { migrate } = require('../src/db/migrate');

let token;

const auth = () => ({
  Authorization: `Bearer ${token}`,
});

const add = (body) =>
  request(app).post('/api/readings').set(auth()).send(body);

async function register(email) {
  const res = await request(app)
    .post('/api/auth/register')
    .send({
      name: 'Test User',
      email,
      password: 'password123',
    });

  return res.body.token;
}

beforeAll(async () => {
  await migrate();
  await db.query('TRUNCATE users RESTART IDENTITY CASCADE');
  token = await register('a@example.com');
});

afterAll(() => db.pool.end());

beforeEach(() => db.query('DELETE FROM readings'));

describe('auth', () => {
  test('stores a bcrypt hash, not the password', async () => {
    const { rows } = await db.query(
      'SELECT password_hash FROM users WHERE email = $1',
      ['a@example.com']
    );

    expect(rows[0].password_hash).not.toBe('password123');
    expect(rows[0].password_hash.startsWith('$2')).toBe(true);
  });

  test('login works and wrong password is rejected', async () => {
    const good = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'a@example.com',
        password: 'password123',
      });

    expect(good.status).toBe(200);

    const bad = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'a@example.com',
        password: 'wrong-password',
      });

    expect(bad.status).toBe(401);
  });

  test('readings need a token', async () => {
    const res = await request(app).get('/api/readings');

    expect(res.status).toBe(401);
  });
});

describe('reading rules', () => {
  const base = {
    date: '2026-10-14',
    slot: 'after_lunch',
    value: 140,
  };

  test('creates a reading', async () => {
    const res = await add(base);

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      date: '2026-10-14',
      slot: 'after_lunch',
      value: 140,
    });
  });

  test('missing value', async () => {
    const res = await add({ ...base, value: undefined });

    expect(res.status).toBe(400);
    expect(res.body.error.message).toBe(
      'Please enter a glucose value.'
    );
  });

  test('value out of range', async () => {
    const res = await add({ ...base, value: 601 });

    expect(res.body.error.message).toBe(
      'Value must be between 40 and 600 mg/dl.'
    );
  });

  test('future date', async () => {
    const res = await add({
      ...base,
      date: '2999-01-01',
    });

    expect(res.body.error.message).toBe(
      'Date cannot be in the future.'
    );
  });

  test('one reading per slot per day', async () => {
    await add(base);

    const res = await add(base);

    expect(res.status).toBe(409);
    expect(res.body.error.message).toBe(
      'You already have an After lunch reading for this date.'
    );
  });

  test('maximum 4 readings per day', async () => {
    for (const slot of [
      'morning',
      'after_breakfast',
      'after_lunch',
      'after_dinner',
    ]) {
      expect((await add({ ...base, slot })).status).toBe(201);
    }

    const res = await add(base);

    expect(res.status).toBe(409);
    expect(res.body.error.message).toBe(
      'You can add only 4 readings per day.'
    );
  });

  test('edit and delete', async () => {
    const created = await add(base);
    const id = created.body.id;

    const edited = await request(app)
      .put(`/api/readings/${id}`)
      .set(auth())
      .send({ ...base, value: 150 });

    expect(edited.body.value).toBe(150);

    const del = await request(app)
      .delete(`/api/readings/${id}`)
      .set(auth());

    expect(del.status).toBe(204);
  });

  test("a user cannot see or delete another user's reading", async () => {
    const created = await add(base);
    const otherToken = await register('b@example.com');

    const other = {
      Authorization: `Bearer ${otherToken}`,
    };

    const list = await request(app)
      .get('/api/readings')
      .set(other);

    expect(list.body.total).toBe(0);

    const del = await request(app)
      .delete(`/api/readings/${created.body.id}`)
      .set(other);

    expect(del.status).toBe(404);
  });
});

describe('reports', () => {
  const get = (path) =>
    request(app).get(path).set(auth());

  beforeEach(async () => {
    await add({
      date: '2026-09-10',
      slot: 'morning',
      value: 90,
    });

    await add({
      date: '2026-09-30',
      slot: 'morning',
      value: 110,
    });

    await add({
      date: '2026-10-01',
      slot: 'morning',
      value: 300,
    });

    await add({
      date: '2026-10-15',
      slot: 'morning',
      value: 100,
    });

    await add({
      date: '2026-10-15',
      slot: 'after_breakfast',
      value: 201,
    });

    await add({
      date: '2026-10-16',
      slot: 'morning',
      value: 500,
    });
  });

  test('daily', async () => {
    const res = await get(
      '/api/reports/daily?date=2026-10-15'
    );

    expect(res.body).toMatchObject({
      count: 2,
      highest: 201,
      lowest: 100,
      average: 150.5,
    });

    expect(res.body.readings.map((r) => r.slot)).toEqual([
      'morning',
      'after_breakfast',
    ]);
  });

  test('month-to-date stops at the selected date', async () => {
    const res = await get(
      '/api/reports/month-to-date?date=2026-10-15'
    );

    expect(res.body).toMatchObject({
      from: '2026-10-01',
      to: '2026-10-15',
      count: 3,
      highest: 300,
    });
  });

  test('monthly is the whole previous month', async () => {
    const res = await get(
      '/api/reports/monthly?date=2026-10-15'
    );

    expect(res.body).toMatchObject({
      from: '2026-09-01',
      to: '2026-09-30',
      count: 2,
      highest: 110,
      lowest: 90,
      average: 100,
    });
  });

  test('empty period returns count 0 and nulls', async () => {
    const res = await get(
      '/api/reports/daily?date=2026-08-15'
    );

    expect(res.body).toMatchObject({
      count: 0,
      highest: null,
      lowest: null,
      average: null,
    });
  });
});
