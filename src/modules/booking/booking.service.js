"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.bookingService = void 0;
const db_1 = require("../../db");
const postBookingIntoDB = async (studentId, seatId) => {
    const client = await db_1.pool.connect();
    try {
        await client.query("BEGIN");
        const seatResult = await client.query(`SELECT id, status
       FROM Seats
       WHERE id = $1
       FOR UPDATE`, [seatId]);
        if (seatResult.rowCount === 0) {
            throw new Error("Seat not found!");
        }
        if (seatResult.rows[0].status !== "Available") {
            throw new Error("Seat is not available!");
        }
        const activeBooking = await client.query(`SELECT id
       FROM Bookings
       WHERE "seatId" = $1
         AND status IN ('Pending', 'Paid', 'Approved')
       LIMIT 1`, [seatId]);
        if (activeBooking.rowCount && activeBooking.rowCount > 0) {
            throw new Error("This seat already has an active booking!");
        }
        const result = await client.query(`INSERT INTO Bookings ("studentId", "seatId")
       VALUES ($1, $2)
       RETURNING *`, [studentId, seatId]);
        await client.query("COMMIT");
        return result.rows[0];
    }
    catch (error) {
        await client.query("ROLLBACK");
        throw error;
    }
    finally {
        client.release();
    }
};
const getMyBookingsFromDB = async (studentId) => {
    const result = await db_1.pool.query(`SELECT
       b.*,
       s."seatNumber",
       s.price,
       r."roomNumber",
       h.name AS hostel_name,
       h.location,
       lp.status AS payment_status,
       lp.amount AS payment_amount,
       lp.stripe_session_id
     FROM Bookings b
     JOIN Seats s ON b."seatId" = s.id
     JOIN Rooms r ON s."roomId" = r.id
     JOIN Hostels h ON r."hostelId" = h.id
     LEFT JOIN LATERAL (
       SELECT status, amount, stripe_session_id
       FROM Payments p
       WHERE p."bookingId" = b.id
       ORDER BY p.id DESC
       LIMIT 1
     ) lp ON TRUE
     WHERE b."studentId" = $1
     ORDER BY b.id DESC`, [studentId]);
    return result.rows;
};
const cancelBookingFromDB = async (id, studentId) => {
    const result = await db_1.pool.query(`UPDATE Bookings
     SET status = 'Cancelled',
         updated_at = NOW()
     WHERE id = $1
       AND "studentId" = $2
       AND status = 'Pending'
     RETURNING *`, [id, studentId]);
    return result.rows[0] || null;
};
exports.bookingService = {
    postBookingIntoDB,
    getMyBookingsFromDB,
    cancelBookingFromDB
};
//# sourceMappingURL=booking.service.js.map