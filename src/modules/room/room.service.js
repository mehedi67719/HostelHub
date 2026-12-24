"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.roomService = void 0;
const db_1 = require("../../db");
const postRoomIntoDB = async (data, managerId) => {
    const { hostelId, roomNumber, capacity } = data;
    const result = await db_1.pool.query(`INSERT INTO Rooms ("hostelId", "roomNumber", capacity)
     SELECT h.id, $2, $3
     FROM Hostels h
     WHERE h.id = $1 AND h."managerId" = $4
     RETURNING *`, [hostelId, roomNumber, capacity, managerId]);
    return result.rows[0] || null;
};
const updateRoomIntoDB = async (id, managerId, data) => {
    const { roomNumber, capacity } = data;
    const result = await db_1.pool.query(`UPDATE Rooms
   SET "roomNumber" = COALESCE($1, "roomNumber"),
       capacity = COALESCE($2, capacity)
   WHERE id = $3
   AND "hostelId" IN (
     SELECT id FROM Hostels
     WHERE "managerId" = $4
   )
   RETURNING *`, [roomNumber ?? null, capacity ?? null, id, managerId]);
    return result.rows[0] || null;
    return result.rows[0] || null;
};
const deleteRoomFromDB = async (id, managerId) => {
    const result = await db_1.pool.query(`DELETE FROM Rooms
     WHERE id = $1
     AND "hostelId" IN (
       SELECT id FROM Hostels
       WHERE "managerId" = $2
     )
     RETURNING *`, [id, managerId]);
    return result.rows[0] || null;
};
const getAllRoomFromDB = async () => {
    const result = await db_1.pool.query(`
    SELECT r.*, h.name AS hostel_name, h.location
    FROM Rooms r
    JOIN Hostels h ON r."hostelId" = h.id
    ORDER BY r.id DESC
  `);
    return result.rows;
};
const getSingleRoomFromDB = async (id) => {
    const result = await db_1.pool.query(`SELECT r.*, h.name AS hostel_name, h.location
     FROM Rooms r
     JOIN Hostels h ON r."hostelId" = h.id
     WHERE r.id = $1`, [id]);
    return result.rows[0] || null;
};
exports.roomService = {
    postRoomIntoDB,
    updateRoomIntoDB,
    deleteRoomFromDB,
    getAllRoomFromDB,
    getSingleRoomFromDB
};
//# sourceMappingURL=room.service.js.map