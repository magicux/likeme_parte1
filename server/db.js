const { Pool } = require("pg");

/**
 * Pool de PostgreSQL usando variables de entorno (.env).
 * Requerimiento del desafío: uso de paquete 'pg'.
 */
const pool = new Pool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "postgres",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "likeme",
  port: Number(process.env.DB_PORT || 5432),
  allowExitOnIdle: true,
});

module.exports = { pool };
