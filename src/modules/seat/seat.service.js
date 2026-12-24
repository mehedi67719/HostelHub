"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.seatService = void 0;
const db_1 = require("../../db");
const postSeatIntoDB = async (data, managerId) => {
    const { roomId, seatNumber, price } = data;
    const result = await db_1.pool.query(`INSERT INTO Seats ("roomId", "seatNumber", price)
     SELECT r.id, $2, $3
     FROM Rooms r
     JOIN Hostels h ON r."hostelId" = h.id
     WHERE r.id = $1 AND h."managerId" = $4
     RETURNING *`, [roomId, seatNumber, price, managerId]);
    return result.rows[0] || null;
};
// Get All Seats
const getAllSeatFromDB = async () => {
    const result = await db_1.pool.query(`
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
const updateSeatIntoDB = async (id, managerId, data) => {
    const { seatNumber, price, status } = data;
    const result = await db_1.pool.query(`UPDATE Seats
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
     RETURNING *`, [seatNumber ?? null, price ?? null, status ?? null, id, managerId]);
    return result.rows[0] || null;
};
const deleteSeatFromDB = async (id, managerId) => {
    const result = await db_1.pool.query(`DELETE FROM Seats
     WHERE id = $1
     AND "roomId" IN (
       SELECT r.id
       FROM Rooms r
       JOIN Hostels h ON r."hostelId" = h.id
       WHERE h."managerId" = $2
     )
     RETURNING *`, [id, managerId]);
    return result.rows[0] || null;
};
exports.seatService = {
    postSeatIntoDB,
    getAllSeatFromDB,
    updateSeatIntoDB,
    deleteSeatFromDB,
};
//# sourceMappingURL=seat.service.js.map