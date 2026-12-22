import { pool } from "../../db";



interface RoomData {
  hostelId: string;
  roomNumber: string;
  capacity: number;
}


interface UpdateRoomData {
  roomNumber?: string;
  capacity?: number;
}


const postRoomIntoDB = async (data: RoomData, managerId: string) => {
  const { hostelId, roomNumber, capacity } = data;

  const result = await pool.query(
    `INSERT INTO Rooms ("hostelId", "roomNumber", capacity)
     SELECT h.id, $2, $3
     FROM Hostels h
     WHERE h.id = $1 AND h."managerId" = $4
     RETURNING *`,
    [hostelId, roomNumber, capacity, managerId]
  );

  return result.rows[0] || null;
};



const updateRoomIntoDB = async (
  id: string,
  managerId: string,
  data: UpdateRoomData
) => {
  const { roomNumber, capacity } = data;

  const result = await pool.query(
  `UPDATE Rooms
   SET "roomNumber" = COALESCE($1, "roomNumber"),
       capacity = COALESCE($2, capacity)
   WHERE id = $3
   AND "hostelId" IN (
     SELECT id FROM Hostels
     WHERE "managerId" = $4
   )
   RETURNING *`,
  [roomNumber ?? null, capacity ?? null, id, managerId]
);

return result.rows[0] || null;

  return result.rows[0] || null;
};



const deleteRoomFromDB = async (id: string, managerId: string) => {
  const result = await pool.query(
    `DELETE FROM Rooms
     WHERE id = $1
     AND "hostelId" IN (
       SELECT id FROM Hostels
       WHERE "managerId" = $2
     )
     RETURNING *`,
    [id, managerId]
  );

  return result.rows[0] || null;
};



const getAllRoomFromDB = async () => {
  const result = await pool.query(`
    SELECT r.*, h.name AS hostel_name, h.location
    FROM Rooms r
    JOIN Hostels h ON r."hostelId" = h.id
    ORDER BY r.id DESC
  `);

  return result.rows;
};


const getSingleRoomFromDB = async (id: string) => {
  const result = await pool.query(
    `SELECT r.*, h.name AS hostel_name, h.location
     FROM Rooms r
     JOIN Hostels h ON r."hostelId" = h.id
     WHERE r.id = $1`,
    [id]
  );

  return result.rows[0] || null;
};


export const roomService={
    postRoomIntoDB,
    updateRoomIntoDB,
    deleteRoomFromDB,
    getAllRoomFromDB,
    getSingleRoomFromDB
}