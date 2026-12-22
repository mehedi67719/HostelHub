
import { NextFunction, Request, Response } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import config from "../config/inex";
import { pool } from "../db";

const auth = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized access!",
      });
    }

    const token = authHeader.split(" ")[1];

    const decode = jwt.verify(
      token,
      config.jwt_secret
    ) as JwtPayload;

    const user = await pool.query(
      `SELECT * FROM Users WHERE email = $1`,
      [decode.email]
    );

    if (user.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found!",
      });
    }

    if (user.rows[0].is_blocked === true) {
      return res.status(403).json({
        success: false,
        message: "User is blocked!",
      });
    }

    req.user = {
      id: user.rows[0].id,
      name: user.rows[0].name,
      email: user.rows[0].email,
      role: user.rows[0].role,
    };

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token!",
    });
  }
};

export default auth;
