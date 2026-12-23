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

    await pool.query(`
  CREATE TABLE IF NOT EXISTS Rooms (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    "hostelId" BIGINT NOT NULL REFERENCES Hostels(id) ON DELETE CASCADE,
    "roomNumber" VARCHAR(20) NOT NULL,
    capacity INT NOT NULL CHECK (capacity > 0),

    UNIQUE ("hostelId", "roomNumber")
);

CREATE INDEX IF NOT EXISTS idx_rooms_hostel_id
ON Rooms("hostelId");
  `);


  await pool.query(`
    
    CREATE TABLE IF NOT EXISTS Seats (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    "roomId" BIGINT NOT NULL REFERENCES Rooms(id) ON DELETE CASCADE,
    "seatNumber" VARCHAR(20) NOT NULL,
    price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
    status VARCHAR(20) NOT NULL DEFAULT 'Available'
        CHECK (status IN ('Available', 'Booked', 'Maintenance')),

    UNIQUE ("roomId", "seatNumber")
);

CREATE INDEX IF NOT EXISTS idx_seats_room_id
ON Seats("roomId");

CREATE INDEX IF NOT EXISTS idx_seats_status
ON Seats(status)`)



await pool.query(`
  CREATE TABLE IF NOT EXISTS Bookings (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    "studentId" BIGINT NOT NULL REFERENCES Users(id) ON DELETE RESTRICT,
    "seatId" BIGINT NOT NULL REFERENCES Seats(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'Pending'
        CHECK (status IN ('Pending', 'Approved', 'Rejected', 'Cancelled')),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE ("seatId", "studentId")
);

CREATE INDEX IF NOT EXISTS idx_bookings_student_id
ON Bookings("studentId");

CREATE INDEX IF NOT EXISTS idx_bookings_seat_id
ON Bookings("seatId");

CREATE INDEX IF NOT EXISTS idx_bookings_status
ON Bookings(status);
  `)


    console.log("Database connected successfully");
  } catch (error) {
    console.log("Database initialization failed:", error);
  }
};
