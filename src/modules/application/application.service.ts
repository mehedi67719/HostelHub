
import { pool } from "../../db";

const getApplicationsFromDB = async (managerId: string) => {
  const result = await pool.query(
    `SELECT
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
     ORDER BY b.id DESC`,
    [managerId]
  );

  return result.rows;
};



const approveApplicationIntoDB = async (
  id: string,
  managerId: string
) => {
  const result = await pool.query(
    `UPDATE Bookings b
     SET status = 'Approved',
         updated_at = NOW()
     FROM Seats s
     JOIN Rooms r ON s."roomId" = r.id
     JOIN Hostels h ON r."hostelId" = h.id
     WHERE b."seatId" = s.id
       AND b.id = $1
       AND h."managerId" = $2
       AND b.status = 'Pending'
     RETURNING b.*`,
    [id, managerId]
  );

  return result.rows[0] || null;
};



const rejectApplicationIntoDB = async (
  id: string,
  managerId: string
) => {
  const result = await pool.query(
    `UPDATE Bookings b
     SET status = 'Rejected',
         updated_at = NOW()
     FROM Seats s
     JOIN Rooms r ON s."roomId" = r.id
     JOIN Hostels h ON r."hostelId" = h.id
     WHERE b."seatId" = s.id
       AND b.id = $1
       AND h."managerId" = $2
       AND b.status = 'Pending'
     RETURNING b.*`,
    [id, managerId]
  );

  return result.rows[0] || null;
};


export const applicationService = {
  getApplicationsFromDB,
  approveApplicationIntoDB,
  rejectApplicationIntoDB,
};
