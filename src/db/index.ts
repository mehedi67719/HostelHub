import { Pool } from "pg";
import config from "../config/inex";

export const pool = new Pool({
  connectionString:config.connection_string
    
});

export const initDB = async () => {
  try {
    await pool.query(`
CREATE TABLE  IF NOT EXISTS Users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255),
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'Student'
        CHECK (role IN ('Student', 'Instructor', 'Admin')),
    isBlocked BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);
  `);
  } catch (error) {
    console.log(error);
  }
};