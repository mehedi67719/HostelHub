import { error } from "node:console";
import { pool } from "../../db";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import config from "../../config/inex";

const loginUserIntoDb = async (payload: {
  email: string;
  password: string;
}) => {
  const { email, password } = payload;

  // console.log(email)

  const user = await pool.query(
    `
        SELECT * FROM Users WHERE email=$1
        `,
    [email],
  );

  // console.log(user.rows[0])

  if (user.rowCount === 0) {
    throw new Error("Invalid credentials!");
  }

  const matchPassword = await bcrypt.compare(password, user.rows[0].password);

  if (!matchPassword) {
    throw new Error("Invalid credentials!");
  }

  if (user.rows[0].isBlocked === true) {
    throw new Error("the user is blocked!");
  }



  const jwtPayload = {
    id: user.rows[0].id,
    name: user.rows[0].name,
    email: user.rows[0].email,
  };



  const accessToken = jwt.sign(jwtPayload, config.jwt_secret, {
    expiresIn: "1d",
  });


//   console.log(accessToken);

delete user.rows[0].password

  return {accessToken , user:user.rows[0]};
};

export const authService = {
  loginUserIntoDb,
};
