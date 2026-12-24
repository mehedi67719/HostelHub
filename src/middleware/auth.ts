
import { NextFunction, Request, Response } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import config from "../config/inex";
import { pool } from "../db";

const auth = (...allowedRoles: string[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const authHeader = req.headers.authorization;

      if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized access!",
        });
      }

      const token = authHeader.split(" ")[1];

      const decode = jwt.verify(token, config.jwt_secret) as JwtPayload;

      const user = await pool.query(
        `SELECT id, name, email, role, is_blocked FROM Users WHERE email = $1`,
        [decode.email]
      );

      if (user.rowCount === 0) {
        return res.status(401).json({
          success: false,
          message: "User not found!",
        });
      }

      const currentUser = user.rows[0];

      if (currentUser.is_blocked === true) {
        return res.status(403).json({
          success: false,
          message: "User is blocked!",
        });
      }

      if (allowedRoles.length > 0) {
        const normalizedAllowed = allowedRoles.map((r) => r.toLowerCase());
        if (!normalizedAllowed.includes(String(currentUser.role).toLowerCase())) {
          return res.status(403).json({
            success: false,
            message: "Forbidden: you do not have permission to access this resource!",
          });
        }
      }

      req.user = {
        id: currentUser.id,
        name: currentUser.name,
        email: currentUser.email,
        role: currentUser.role,
      };

      next();
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired token!",
      });
    }
  };
};

export default auth;
