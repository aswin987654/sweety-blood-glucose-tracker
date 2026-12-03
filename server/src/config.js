
require('dotenv').config();

const isTest = process.env.NODE_ENV === 'test';

const config = {
  port: Number(process.env.PORT) || 4000,
  databaseUrl: isTest
    ? process.env.TEST_DATABASE_URL
    : process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
};

if (!config.databaseUrl || !config.jwtSecret) {
  throw new Error('Missing DATABASE_URL or JWT_SECRET. Check your .env file.');
}

module.exports = config;
