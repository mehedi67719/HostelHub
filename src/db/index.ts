import { Pool } from "pg";
import config from "../config/inex";

export const pool = new Pool({
  connectionString: config.connection_string,
});

export const initDB = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS Users (
        id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        password VARCHAR(255),
        google_id VARCHAR(255) UNIQUE,

        role VARCHAR(20) NOT NULL DEFAULT 'Student'
          CHECK (role IN ('Student', 'Manager', 'Admin')),

        is_blocked BOOLEAN NOT NULL DEFAULT FALSE,
        is_email_verified BOOLEAN NOT NULL DEFAULT FALSE,

        auth_provider VARCHAR(20) NOT NULL DEFAULT 'local'
          CHECK (auth_provider IN ('local', 'google', 'both')),

        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

        CONSTRAINT valid_login_method CHECK (
          password IS NOT NULL OR google_id IS NOT NULL
        )
      );

      CREATE INDEX IF NOT EXISTS idx_users_role ON Users(role);
      CREATE INDEX IF NOT EXISTS idx_users_is_blocked ON Users(is_blocked);
      CREATE INDEX IF NOT EXISTS idx_users_created_at ON Users(created_at);
    `);

    await pool.query(`
  CREATE TABLE IF NOT EXISTS Hostels (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    "managerId" BIGINT NOT NULL
      REFERENCES Users(id) ON DELETE RESTRICT,

    name VARCHAR(150) NOT NULL,
    location VARCHAR(255) NOT NULL,
    description TEXT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );

  CREATE INDEX IF NOT EXISTS idx_hostels_manager_id
  ON Hostels("managerId");
`);

    console.log("Database connected successfully");
  } catch (error) {
    console.log("Database initialization failed:", error);
  }
};
