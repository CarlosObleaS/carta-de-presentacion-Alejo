import pkg from "pg";
import dotenv from "dotenv";

dotenv.config();

const { Pool } = pkg;

export const pool = new Pool({
  user: "postgres",
  host: "localhost",
  database: "saas_qr_cards",
  password: "123456789", // ← string directo
  port: 5432,
});
