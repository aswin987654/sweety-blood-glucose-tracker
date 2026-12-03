
const { Pool, types } = require('pg');
const config = require('./config');

// Keep PostgreSQL DATE values as YYYY-MM-DD strings.
types.setTypeParser(1082, (value) => value);

const pool = new Pool({
  connectionString: config.databaseUrl,
});

module.exports = {
  query: (text, params) => pool.query(text, params),
  pool,
};
