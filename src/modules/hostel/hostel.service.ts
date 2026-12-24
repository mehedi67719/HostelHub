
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



export interface HostelQueryParams {
  search?: string;
  location?: string;
  sortBy?: string;
  page?: number;
  limit?: number;
}

const getAllHostelFromDB = async (params: HostelQueryParams = {}) => {
  const conditions: string[] = [];
  const values: unknown[] = [];

  const search = params.search?.trim();
  if (search) {
    values.push(`%${search}%`);
    const idx = values.length;
    conditions.push(
      `(h.name ILIKE $${idx} OR h.location ILIKE $${idx} OR COALESCE(h.description, '') ILIKE $${idx} OR u.name ILIKE $${idx})`
    );
  }

  const location = params.location?.trim();
  if (location && location.toLowerCase() !== "all") {
    values.push(location);
    conditions.push(`LOWER(TRIM(h.location)) = LOWER(TRIM($${values.length}))`);
  }

  const whereClause =
    conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  let orderClause = "ORDER BY h.id DESC";
  switch (params.sortBy) {
    case "oldest":
      orderClause = "ORDER BY h.created_at ASC, h.id ASC";
      break;
    case "name_asc":
      orderClause = "ORDER BY LOWER(h.name) ASC";
      break;
    case "name_desc":
      orderClause = "ORDER BY LOWER(h.name) DESC";
      break;
    case "available_desc":
      orderClause = "ORDER BY available_seats DESC, h.id DESC";
      break;
    case "price_asc":
      orderClause = "ORDER BY min_seat_price ASC NULLS LAST, h.id DESC";
      break;
    case "newest":
    default:
      orderClause = "ORDER BY h.created_at DESC, h.id DESC";
      break;
  }

  const baseSelect = `
    SELECT
      h.id,
      h."managerId",
      h.name,
      h.location,
      h.description,
      h.created_at,
      h.updated_at,
      u.name AS manager_name,
      u.email AS manager_email,
      COALESCE(COUNT(DISTINCT r.id), 0)::int AS room_count,
      COALESCE(
        COUNT(DISTINCT s.id) FILTER (
          WHERE s.status = 'Available'
            AND NOT EXISTS (
              SELECT 1 FROM Bookings b
              WHERE b."seatId" = s.id
                AND b.status IN ('Pending', 'Paid', 'Approved')
            )
        ),
        0
      )::int AS available_seats,
      MIN(s.price) FILTER (
        WHERE s.status = 'Available'
          AND NOT EXISTS (
            SELECT 1 FROM Bookings b
            WHERE b."seatId" = s.id
              AND b.status IN ('Pending', 'Paid', 'Approved')
          )
      ) AS min_seat_price
    FROM Hostels h
    JOIN Users u ON h."managerId" = u.id
    LEFT JOIN Rooms r ON r."hostelId" = h.id
    LEFT JOIN Seats s ON s."roomId" = r.id
    ${whereClause}
    GROUP BY h.id, u.name, u.email
    ${orderClause}
  `;

  if (params.page !== undefined || params.limit !== undefined) {
    const countResult = await pool.query(
      `SELECT COUNT(*)::int AS total
       FROM Hostels h
       JOIN Users u ON h."managerId" = u.id
       ${whereClause}`,
      values
    );
    const total = countResult.rows[0]?.total ?? 0;
    const limit = Math.min(Math.max(Number(params.limit) || 9, 1), 100);
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const page = Math.min(Math.max(Number(params.page) || 1, 1), totalPages);
    const offset = (page - 1) * limit;

    const paginatedValues = [...values, limit, offset];
    const result = await pool.query(
      `${baseSelect} LIMIT $${paginatedValues.length - 1} OFFSET $${paginatedValues.length}`,
      paginatedValues
    );

    const locationsResult = await pool.query(
      `SELECT DISTINCT TRIM(location) AS location
       FROM Hostels
       WHERE location IS NOT NULL AND TRIM(location) <> ''
       ORDER BY TRIM(location) ASC`
    );

    return {
      rows: result.rows,
      meta: {
        page,
        limit,
        total,
        totalPages,
        locations: locationsResult.rows.map((r) => r.location as string),
      },
    };
  }

  const result = await pool.query(baseSelect, values);
  return {
    rows: result.rows,
    meta: null,
  };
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
