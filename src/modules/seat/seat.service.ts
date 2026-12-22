
import { pool } from "../../db";


interface SeatData {
  roomId: string;
  seatNumber: string;
  price: number;
}


interface UpdateSeatData {
  seatNumber?: string;
  price?: number;
  status?: string;
}


const postSeatIntoDB = async (data: SeatData, managerId: string) => {
  const { roomId, seatNumber, price } = data;

  const result = await pool.query(
    `INSERT INTO Seats ("roomId", "seatNumber", price)
     SELECT r.id, $2, $3
     FROM Rooms r
     JOIN Hostels h ON r."hostelId" = h.id
     WHERE r.id = $1 AND h."managerId" = $4
     RETURNING *`,
    [roomId, seatNumber, price, managerId]
  );

  return result.rows[0] || null;
};

// Get All Seats
const getAllSeatFromDB = async () => {
  const result = await pool.query(`
    SELECT 
      s.*,
      r."roomNumber",
      h.name AS hostel_name,
      h.location
    FROM Seats s
    JOIN Rooms r ON s."roomId" = r.id
    JOIN Hostels h ON r."hostelId" = h.id
    ORDER BY s.id DESC
  `);

  return result.rows;
};


const updateSeatIntoDB = async (
  id: string,
  managerId: string,
  data: UpdateSeatData
) => {
  const { seatNumber, price, status } = data;

  const result = await pool.query(
    `UPDATE Seats
     SET "seatNumber" = COALESCE($1, "seatNumber"),
         price = COALESCE($2, price),
         status = COALESCE($3, status)
     WHERE id = $4
     AND "roomId" IN (
       SELECT r.id
       FROM Rooms r
       JOIN Hostels h ON r."hostelId" = h.id
       WHERE h."managerId" = $5
     )
     RETURNING *`,
    [seatNumber ?? null, price ?? null, status ?? null, id, managerId]
  );

  return result.rows[0] || null;
};


const deleteSeatFromDB = async (id: string, managerId: string) => {
  const result = await pool.query(
    `DELETE FROM Seats
     WHERE id = $1
     AND "roomId" IN (
       SELECT r.id
       FROM Rooms r
       JOIN Hostels h ON r."hostelId" = h.id
       WHERE h."managerId" = $2
     )
     RETURNING *`,
    [id, managerId]
  );

  return result.rows[0] || null;
};

export const seatService = {
  postSeatIntoDB,
  getAllSeatFromDB,
  updateSeatIntoDB,
  deleteSeatFromDB,
};
