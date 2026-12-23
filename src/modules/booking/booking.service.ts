
import { pool } from "../../db";


const postBookingIntoDB = async (
  studentId: string,
  seatId: string
) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const seatResult = await client.query(
      `SELECT id, status
       FROM Seats
       WHERE id = $1
       FOR UPDATE`,
      [seatId]
    );

    if (seatResult.rowCount === 0) {
      throw new Error("Seat not found!");
    }

    if (seatResult.rows[0].status !== "Available") {
      throw new Error("Seat is not available!");
    }

    
    const result = await client.query(
      `INSERT INTO Bookings ("studentId", "seatId")
       VALUES ($1, $2)
       RETURNING *`,
      [studentId, seatId]
    );

    await client.query("COMMIT");

    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};



const getMyBookingsFromDB = async (studentId: string) => {
  const result = await pool.query(
    `SELECT
       b.*,
       s."seatNumber",
       s.price,
       r."roomNumber",
       h.name AS hostel_name,
       h.location
     FROM Bookings b
     JOIN Seats s ON b."seatId" = s.id
     JOIN Rooms r ON s."roomId" = r.id
     JOIN Hostels h ON r."hostelId" = h.id
     WHERE b."studentId" = $1
     ORDER BY b.id DESC`,
    [studentId]
  );

  return result.rows;
};



const cancelBookingFromDB = async (
  id: string,
  studentId: string
) => {
  const result = await pool.query(
    `UPDATE Bookings
     SET status = 'Cancelled',
         updated_at = NOW()
     WHERE id = $1
       AND "studentId" = $2
       AND status = 'Pending'
     RETURNING *`,
    [id, studentId]
  );

  return result.rows[0] || null;
};




export const bookingService = {
  postBookingIntoDB,
  getMyBookingsFromDB,
  cancelBookingFromDB
};
