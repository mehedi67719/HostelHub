"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.adminService = void 0;
const db_1 = require("../../db");
const getAllUsersFromDB = async () => {
    const result = await db_1.pool.query(`SELECT
       id,
       name,
       email,
       role,
       is_blocked,
       is_email_verified,
       auth_provider,
       created_at
     FROM Users
     ORDER BY id DESC`);
    return result.rows;
};
const updateUserRoleIntoDB = async (id, role) => {
    const result = await db_1.pool.query(`UPDATE Users
     SET role = $1,
         updated_at = NOW()
     WHERE id = $2
     RETURNING id, name, email, role, is_blocked`, [role, id]);
    return result.rows[0] || null;
};
const blockUserIntoDB = async (id) => {
    const result = await db_1.pool.query(`UPDATE Users
     SET is_blocked = TRUE,
         updated_at = NOW()
     WHERE id = $1
     RETURNING id, name, email, role, is_blocked`, [id]);
    if (result.rows[0]) {
        await db_1.pool.query(`UPDATE RefreshTokens SET revoked = TRUE WHERE "userId" = $1`, [id]);
    }
    return result.rows[0] || null;
};
const unblockUserIntoDB = async (id) => {
    const result = await db_1.pool.query(`UPDATE Users
     SET is_blocked = FALSE,
         updated_at = NOW()
     WHERE id = $1
     RETURNING id, name, email, role, is_blocked`, [id]);
    return result.rows[0] || null;
};
const getAdminStatsFromDB = async () => {
    const result = await db_1.pool.query(`SELECT
       (SELECT COUNT(*) FROM Users) AS total_users,

       (SELECT COUNT(*) FROM Users
        WHERE role = 'Student') AS total_students,

       (SELECT COUNT(*) FROM Users
        WHERE role = 'Manager') AS total_managers,

       (SELECT COUNT(*) FROM Users
        WHERE role = 'Admin') AS total_admins,

       (SELECT COUNT(*) FROM Users
        WHERE is_blocked = TRUE) AS blocked_users,

       (SELECT COUNT(*) FROM Hostels) AS total_hostels,

       (SELECT COUNT(*) FROM Rooms) AS total_rooms,

       (SELECT COUNT(*) FROM Seats) AS total_seats,

       (SELECT COUNT(*) FROM Bookings) AS total_bookings,

       (SELECT COUNT(*) FROM Bookings
        WHERE status = 'Pending') AS pending_bookings,

       (SELECT COUNT(*) FROM Bookings
        WHERE status = 'Paid') AS paid_bookings,

       (SELECT COUNT(*) FROM Bookings
        WHERE status = 'Approved') AS approved_bookings,

       (SELECT COUNT(*) FROM Bookings
        WHERE status = 'Completed') AS completed_bookings,

       (SELECT COUNT(*) FROM Bookings
        WHERE status = 'Cancelled') AS cancelled_bookings,

       (SELECT COUNT(*) FROM Bookings
        WHERE status = 'Rejected') AS rejected_bookings,

       (SELECT COUNT(*) FROM Payments) AS total_payments,

       (SELECT COUNT(*) FROM Payments
        WHERE status = 'Succeeded') AS succeeded_payments,

       (SELECT COALESCE(SUM(amount), 0) FROM Payments
        WHERE status = 'Succeeded') AS total_revenue`);
    return result.rows[0];
};
exports.adminService = {
    getAllUsersFromDB,
    updateUserRoleIntoDB,
    blockUserIntoDB,
    unblockUserIntoDB,
    getAdminStatsFromDB,
};
//# sourceMappingURL=admin.service.js.map