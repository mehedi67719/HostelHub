import { pool } from "../../db";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import jwt, { JwtPayload, SignOptions } from "jsonwebtoken";
import config from "../../config/inex";
import { OAuth2Client } from "google-auth-library";


const googleClient = new OAuth2Client(
  process.env.GOOGLE_CLIENT_ID
);

const hashToken = (token: string) =>
  crypto.createHash("sha256").update(token).digest("hex");

const signAccessToken = (payload: {
  id: string;
  name: string;
  email: string;
  role: string;
}) =>
  jwt.sign(payload, config.jwt_secret, {
    expiresIn: config.access_token_expires_in as SignOptions["expiresIn"],
  });

const signRefreshToken = (payload: {
  id: string;
  email: string;
}) =>
  jwt.sign(
    { ...payload, jti: crypto.randomUUID() },
    config.jwt_refresh_secret,
    {
      expiresIn: config.refresh_token_expires_in as SignOptions["expiresIn"],
    }
  );

const storeRefreshToken = async (userId: string, refreshToken: string) => {
  const decoded = jwt.decode(refreshToken) as JwtPayload | null;
  const expiresAt = decoded?.exp
    ? new Date(decoded.exp * 1000)
    : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  await pool.query(
    `INSERT INTO RefreshTokens ("userId", token_hash, expires_at)
     VALUES ($1, $2, $3)`,
    [userId, hashToken(refreshToken), expiresAt]
  );
};

const revokeAllUserRefreshTokens = async (userId: string) => {
  await pool.query(
    `UPDATE RefreshTokens SET revoked = TRUE WHERE "userId" = $1 AND revoked = FALSE`,
    [userId]
  );
};

const issueTokenPair = async (user: {
  id: string;
  name: string;
  email: string;
  role: string;
}) => {
  const jwtPayload = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };

  const accessToken = signAccessToken(jwtPayload);
  const refreshToken = signRefreshToken({
    id: String(user.id),
    email: user.email,
  });

  await storeRefreshToken(String(user.id), refreshToken);

  return { accessToken, refreshToken };
};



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
    [email.toLowerCase().trim()],
  );

  // console.log(user.rows[0])

  if (user.rowCount === 0 || !user.rows[0].password) {
    throw new Error("Invalid credentials!");
  }

  const matchPassword = await bcrypt.compare(password, user.rows[0].password);

  if (!matchPassword) {
    throw new Error("Invalid credentials!");
  }

  if (user.rows[0].is_blocked === true) {
    throw new Error("the user is blocked!");
  }

  const { accessToken, refreshToken } = await issueTokenPair(user.rows[0]);


//   console.log(accessToken);

delete user.rows[0].password

  return {accessToken, refreshToken, user:user.rows[0]};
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

  const { accessToken, refreshToken } = await issueTokenPair(user);

  const { password, ...safeUser } = user;

  return {
    accessToken,
    refreshToken,
    user: safeUser,
  };
};


const refreshAccessToken = async (incomingToken: string) => {
  const decoded = jwt.verify(
    incomingToken,
    config.jwt_refresh_secret
  ) as JwtPayload;

  const tokenHash = hashToken(incomingToken);

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const tokenResult = await client.query(
      `SELECT * FROM RefreshTokens
       WHERE token_hash = $1
       FOR UPDATE`,
      [tokenHash]
    );

    if (tokenResult.rowCount === 0) {
      throw new Error("Invalid refresh token!");
    }

    const storedToken = tokenResult.rows[0];

    if (storedToken.revoked) {
      await client.query(
        `UPDATE RefreshTokens SET revoked = TRUE WHERE "userId" = $1`,
        [storedToken.userId]
      );
      await client.query("COMMIT");
      throw new Error("Refresh token has been revoked!");
    }

    if (new Date(storedToken.expires_at).getTime() <= Date.now()) {
      await client.query(
        `UPDATE RefreshTokens SET revoked = TRUE WHERE id = $1`,
        [storedToken.id]
      );
      await client.query("COMMIT");
      throw new Error("Refresh token has expired!");
    }

    const userResult = await client.query(
      `SELECT id, name, email, role, is_blocked, is_email_verified, auth_provider, created_at
       FROM Users
       WHERE id = $1 AND email = $2`,
      [storedToken.userId, decoded.email]
    );

    if (userResult.rowCount === 0) {
      throw new Error("User not found!");
    }

    const user = userResult.rows[0];

    if (user.is_blocked === true) {
      await client.query(
        `UPDATE RefreshTokens SET revoked = TRUE WHERE "userId" = $1`,
        [user.id]
      );
      await client.query("COMMIT");
      throw new Error("User is blocked!");
    }

    await client.query(
      `UPDATE RefreshTokens SET revoked = TRUE WHERE id = $1`,
      [storedToken.id]
    );

    const newAccessToken = signAccessToken({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    });

    const newRefreshToken = signRefreshToken({
      id: String(user.id),
      email: user.email,
    });

    const newDecoded = jwt.decode(newRefreshToken) as JwtPayload | null;
    const newExpiresAt = newDecoded?.exp
      ? new Date(newDecoded.exp * 1000)
      : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    await client.query(
      `INSERT INTO RefreshTokens ("userId", token_hash, expires_at)
       VALUES ($1, $2, $3)`,
      [user.id, hashToken(newRefreshToken), newExpiresAt]
    );

    await client.query("COMMIT");

    return {
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
      user,
    };
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }
};

const logoutUserFromDb = async (incomingToken?: string) => {
  if (!incomingToken) {
    return;
  }
  await pool.query(
    `UPDATE RefreshTokens SET revoked = TRUE WHERE token_hash = $1`,
    [hashToken(incomingToken)]
  );
};


export const authService = {
  loginUserIntoDb,
  googleLoginIntoDb,
  refreshAccessToken,
  logoutUserFromDb,
  revokeAllUserRefreshTokens,
};
