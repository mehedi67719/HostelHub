"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.initDB = exports.pool = void 0;
const pg_1 = require("pg");
const inex_1 = __importDefault(require("../config/inex"));
exports.pool = new pg_1.Pool({
    connectionString: inex_1.default.connection_string,
});
const initDB = async () => {
    try {
        await exports.pool.query(`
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
        await exports.pool.query(`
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
        await exports.pool.query(`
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
        await exports.pool.query(`
    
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
ON Seats(status)`);
        await exports.pool.query(`
  CREATE TABLE IF NOT EXISTS Bookings (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    "studentId" BIGINT NOT NULL REFERENCES Users(id) ON DELETE RESTRICT,
    "seatId" BIGINT NOT NULL REFERENCES Seats(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'Pending'
        CHECK (status IN ('Pending', 'Paid', 'Approved', 'Completed', 'Rejected', 'Cancelled')),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE ("seatId", "studentId")
);

ALTER TABLE Bookings DROP CONSTRAINT IF EXISTS bookings_status_check;
ALTER TABLE Bookings ADD CONSTRAINT bookings_status_check
  CHECK (status IN ('Pending', 'Paid', 'Approved', 'Completed', 'Rejected', 'Cancelled'));

CREATE INDEX IF NOT EXISTS idx_bookings_student_id
ON Bookings("studentId");

CREATE INDEX IF NOT EXISTS idx_bookings_seat_id
ON Bookings("seatId");

CREATE INDEX IF NOT EXISTS idx_bookings_status
ON Bookings(status);
  `);
        await exports.pool.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS idx_bookings_active_seat
      ON Bookings("seatId")
      WHERE status IN ('Pending', 'Paid', 'Approved');
    `);
        await exports.pool.query(`
      CREATE TABLE IF NOT EXISTS RefreshTokens (
        id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        "userId" BIGINT NOT NULL REFERENCES Users(id) ON DELETE CASCADE,
        token_hash VARCHAR(64) NOT NULL UNIQUE,
        expires_at TIMESTAMPTZ NOT NULL,
        revoked BOOLEAN NOT NULL DEFAULT FALSE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      DO $$
      BEGIN
        IF EXISTS (
          SELECT 1 FROM information_schema.columns
          WHERE table_schema = 'public'
            AND table_name = 'refreshtokens'
            AND column_name = 'user_id'
        ) AND NOT EXISTS (
          SELECT 1 FROM information_schema.columns
          WHERE table_schema = 'public'
            AND table_name = 'refreshtokens'
            AND column_name = 'userId'
        ) THEN
          ALTER TABLE RefreshTokens RENAME COLUMN user_id TO "userId";
        END IF;

        IF NOT EXISTS (
          SELECT 1 FROM information_schema.columns
          WHERE table_schema = 'public'
            AND table_name = 'refreshtokens'
            AND column_name = 'revoked'
        ) THEN
          ALTER TABLE RefreshTokens ADD COLUMN revoked BOOLEAN NOT NULL DEFAULT FALSE;
        END IF;
      END $$;

      CREATE INDEX IF NOT EXISTS idx_refresh_tokens_user_id ON RefreshTokens("userId");
      CREATE INDEX IF NOT EXISTS idx_refresh_tokens_expires_at ON RefreshTokens(expires_at);
    `);
        await exports.pool.query(`
      CREATE TABLE IF NOT EXISTS Payments (
        id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        "bookingId" BIGINT NOT NULL REFERENCES Bookings(id) ON DELETE RESTRICT,
        "studentId" BIGINT NOT NULL REFERENCES Users(id) ON DELETE RESTRICT,
        amount NUMERIC(10, 2) NOT NULL CHECK (amount >= 0),
        currency VARCHAR(10) NOT NULL DEFAULT 'usd',
        status VARCHAR(20) NOT NULL DEFAULT 'Pending'
          CHECK (status IN ('Pending', 'Succeeded', 'Failed', 'Refunded')),
        stripe_session_id VARCHAR(255) UNIQUE,
        stripe_payment_intent_id VARCHAR(255) UNIQUE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_payments_booking_id ON Payments("bookingId");
      CREATE INDEX IF NOT EXISTS idx_payments_student_id ON Payments("studentId");
      CREATE INDEX IF NOT EXISTS idx_payments_status ON Payments(status);
    `);
        await exports.pool.query(`
      CREATE TABLE IF NOT EXISTS StripeWebhookEvents (
        event_id VARCHAR(255) PRIMARY KEY,
        event_type VARCHAR(100) NOT NULL,
        processed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);
        console.log("Database connected successfully");
    }
    catch (error) {
        console.log("Database initialization failed:", error);
    }
};
exports.initDB = initDB;
//# sourceMappingURL=index.js.map