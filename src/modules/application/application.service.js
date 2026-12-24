"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.applicationService = void 0;
const db_1 = require("../../db");
const getApplicationsFromDB = async (managerId) => {
    const result = await db_1.pool.query(`SELECT
       b.*,
       u.name AS student_name,
       u.email AS student_email,
       s."seatNumber",
       s.price,
       r."roomNumber",
       h.name AS hostel_name
     FROM Bookings b
     JOIN Users u ON b."studentId" = u.id
     JOIN Seats s ON b."seatId" = s.id
     JOIN Rooms r ON s."roomId" = r.id
     JOIN Hostels h ON r."hostelId" = h.id
     WHERE h."managerId" = $1
     ORDER BY b.id DESC`, [managerId]);
    return result.rows;
};
const approveApplicationIntoDB = async (id, managerId) => {
    const client = await db_1.pool.connect();
    try {
        await client.query("BEGIN");
        // 1. Booking approve
        const result = await client.query(`UPDATE Bookings b
       SET status = 'Approved',
           updated_at = NOW()
       FROM Seats s
       JOIN Rooms r ON s."roomId" = r.id
       JOIN Hostels h ON r."hostelId" = h.id
       WHERE b."seatId" = s.id
         AND b.id = $1
         AND h."managerId" = $2
         AND b.status IN ('Pending', 'Paid')
         AND s.status = 'Available'
       RETURNING b.*`, [id, managerId]);
        if (result.rows.length === 0) {
            throw new Error("Booking not found or seat is unavailable");
        }
        const booking = result.rows[0];
        // 2. Seat status Booked
        await client.query(`UPDATE Seats
       SET status = 'Booked'
       WHERE id = $1`, [booking.seatId]);
        await client.query("COMMIT");
        return booking;
    }
    catch (error) {
        await client.query("ROLLBACK");
        throw error;
    }
    finally {
        client.release();
    }
};
const rejectApplicationIntoDB = async (id, managerId) => {
    const result = await db_1.pool.query(`UPDATE Bookings b
     SET status = 'Rejected',
         updated_at = NOW()
     FROM Seats s
     JOIN Rooms r ON s."roomId" = r.id
     JOIN Hostels h ON r."hostelId" = h.id
     WHERE b."seatId" = s.id
       AND b.id = $1
       AND h."managerId" = $2
       AND b.status = 'Pending'
     RETURNING b.*`, [id, managerId]);
    return result.rows[0] || null;
};
const completeApplicationIntoDB = async (id, managerId) => {
    const result = await db_1.pool.query(`UPDATE Bookings b
     SET status = 'Completed',
         updated_at = NOW()
     FROM Seats s
     JOIN Rooms r ON s."roomId" = r.id
     JOIN Hostels h ON r."hostelId" = h.id
     WHERE b."seatId" = s.id
       AND b.id = $1
       AND h."managerId" = $2
       AND b.status = 'Approved'
     RETURNING b.*`, [id, managerId]);
    return result.rows[0] || null;
};
exports.applicationService = {
    getApplicationsFromDB,
    approveApplicationIntoDB,
    rejectApplicationIntoDB,
    completeApplicationIntoDB,
};
//# sourceMappingURL=application.service.js.map