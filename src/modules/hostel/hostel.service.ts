
import { pool } from "../../db";

interface HostelData {
  managerId: string;
  name: string;
  location: string;
  description?: string;
}

const postHostelIntoDB = async (data: HostelData) => {
  const { managerId, name, location, description } = data;

  const result = await pool.query(
    `
    INSERT INTO Hostels
    ("managerId", name, location, description)
    VALUES ($1, $2, $3, $4)
    RETURNING *
    `,
    [managerId, name, location, description ?? null]
  );

  return result.rows[0];
};


const updateHostelIntoDB = async (
  id: string,
  managerId: string,
  data: {
    name?: string;
    location?: string;
    description?: string;
  }
) => {
  const { name, location, description } = data;

  const result = await pool.query(
    `
    UPDATE Hostels
    SET
      name = COALESCE($1, name),
      location = COALESCE($2, location),
      description = COALESCE($3, description),
      updated_at = NOW()
    WHERE id = $4 AND "managerId" = $5
    RETURNING *
    `,
    [name ?? null, location ?? null, description ?? null, id, managerId]
  );

  return result.rows[0] || null;
};



const deleteHostelFromDB = async (
  id: string,
  managerId: string
) => {
  const result = await pool.query(
    `
    DELETE FROM Hostels
    WHERE id = $1 AND "managerId" = $2
    RETURNING *
    `,
    [id, managerId]
  );

  return result.rows[0] || null;
};



const getAllHostelFromDB = async () => {
  const result = await pool.query(`
    SELECT
      h.id,
      h."managerId",
      h.name,
      h.location,
      h.description,
      h.created_at,
      h.updated_at,
      u.name AS manager_name,
      u.email AS manager_email
    FROM Hostels h
    JOIN Users u ON h."managerId" = u.id
    ORDER BY h.id DESC
  `);

  return result.rows;
};



const getSingleHostelFromDB = async (id: string) => {
  const result = await pool.query(
    `
    SELECT
      h.*,
      u.name AS manager_name,
      u.email AS manager_email
    FROM Hostels h
    JOIN Users u ON h."managerId" = u.id
    WHERE h.id = $1
    `,
    [id]
  );

  return result.rows[0] || null;
};



export const hostelService = {
  postHostelIntoDB,
  updateHostelIntoDB,
  deleteHostelFromDB,
  getAllHostelFromDB,
  getSingleHostelFromDB
};
