const fs = require('fs');
const mysql = require('mysql2/promise');
require('dotenv').config();

const hasSslCa = Boolean(process.env.DB_SSL_CA);
const sslConfig = {
  rejectUnauthorized: hasSslCa
    ? process.env.DB_SSL_REJECT_UNAUTHORIZED !== 'false'
    : process.env.DB_SSL_REJECT_UNAUTHORIZED === 'true'
};

if (hasSslCa) {
  sslConfig.ca = fs.existsSync(process.env.DB_SSL_CA)
    ? fs.readFileSync(process.env.DB_SSL_CA, 'utf8')
    : process.env.DB_SSL_CA;
}

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,

  ssl: sslConfig,

  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

module.exports = pool;