/* =====================================================
   CONEXIÓN A LA BASE DE DATOS (PostgreSQL)
   ===================================================== */

require('dotenv').config();

const { Pool } = require('pg');

// Un "pool" es un grupo de conexiones que se reutilizan
const pool = new Pool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

module.exports = pool;