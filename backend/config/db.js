import pkg from "pg";
const { Pool } = pkg;

export const pool = new Pool({
  user: "postgres",
  host: "localhost",
  database: "saas_qr_cards",
  password: "123456789",
  port: 5432,
});
