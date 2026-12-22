import { error } from "node:console";
import { pool } from "../../db";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import config from "../../config/inex";
import { OAuth2Client } from "google-auth-library";


const googleClient = new OAuth2Client(
  process.env.GOOGLE_CLIENT_ID
);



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

  if (user.rows[0].is_blocked === true) {
    throw new Error("the user is blocked!");
  }



const jwtPayload = {
  id: user.rows[0].id,
  name: user.rows[0].name,
  email: user.rows[0].email,
  role: user.rows[0].role,
};



  const accessToken = jwt.sign(jwtPayload, config.jwt_secret, {
    expiresIn: "1d",
  });


//   console.log(accessToken);

delete user.rows[0].password

  return {accessToken , user:user.rows[0]};
};




const googleLoginIntoDb = async (credential: string) => {
  const ticket = await googleClient.verifyIdToken({
    idToken: credential,
    audience: process.env.GOOGLE_CLIENT_ID,
  });

  const googleUser = ticket.getPayload();

  if (
    !googleUser ||
    !googleUser.sub ||
    !googleUser.email ||
    !googleUser.email_verified
  ) {
    throw new Error("Invalid Google account!");
  }

  const googleId = googleUser.sub;
  const email = googleUser.email.toLowerCase().trim();
  const name = googleUser.name || "Google User";

  let result = await pool.query(
    `SELECT * FROM Users WHERE google_id = $1`,
    [googleId]
  );

  let user;

  if (result.rows.length > 0) {
    user = result.rows[0];

    if (user.email.toLowerCase() !== email) {
      throw new Error("Google account email mismatch!");
    }
  } else {
    result = await pool.query(
      `SELECT * FROM Users WHERE email = $1`,
      [email]
    );

    if (result.rows.length > 0) {
      user = result.rows[0];

      if (user.google_id && user.google_id !== googleId) {
        throw new Error("Google account already linked!");
      }

      result = await pool.query(
        `UPDATE Users
         SET google_id = $1,
             auth_provider = CASE
               WHEN password IS NULL THEN 'google'
               ELSE 'both'
             END,
             is_email_verified = TRUE,
             updated_at = NOW()
         WHERE id = $2
         RETURNING *`,
        [googleId, user.id]
      );

      user = result.rows[0];
    } else {
      result = await pool.query(
        `INSERT INTO Users
         (name, email, google_id, role, is_email_verified, auth_provider)
         VALUES ($1, $2, $3, 'Student', TRUE, 'google')
         RETURNING *`,
        [name, email, googleId]
      );

      user = result.rows[0];
    }
  }

  if (user.is_blocked) {
    throw new Error("The user is blocked!");
  }

  const jwtPayload = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };

  const accessToken = jwt.sign(jwtPayload, config.jwt_secret, {
    expiresIn: "1d",
  });

  const { password, ...safeUser } = user;

  return {
    accessToken,
    user: safeUser,
  };
};


export const authService = {
  loginUserIntoDb,
  googleLoginIntoDb
};
