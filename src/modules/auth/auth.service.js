"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authService = void 0;
const db_1 = require("../../db");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const crypto_1 = __importDefault(require("crypto"));
const jsonwebtoken_1 = __importStar(require("jsonwebtoken"));
const inex_1 = __importDefault(require("../../config/inex"));
const google_auth_library_1 = require("google-auth-library");
const googleClient = new google_auth_library_1.OAuth2Client(process.env.GOOGLE_CLIENT_ID);
const hashToken = (token) => crypto_1.default.createHash("sha256").update(token).digest("hex");
const signAccessToken = (payload) => jsonwebtoken_1.default.sign(payload, inex_1.default.jwt_secret, {
    expiresIn: inex_1.default.access_token_expires_in,
});
const signRefreshToken = (payload) => jsonwebtoken_1.default.sign({ ...payload, jti: crypto_1.default.randomUUID() }, inex_1.default.jwt_refresh_secret, {
    expiresIn: inex_1.default.refresh_token_expires_in,
});
const storeRefreshToken = async (userId, refreshToken) => {
    const decoded = jsonwebtoken_1.default.decode(refreshToken);
    const expiresAt = decoded?.exp
        ? new Date(decoded.exp * 1000)
        : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await db_1.pool.query(`INSERT INTO RefreshTokens ("userId", token_hash, expires_at)
     VALUES ($1, $2, $3)`, [userId, hashToken(refreshToken), expiresAt]);
};
const revokeAllUserRefreshTokens = async (userId) => {
    await db_1.pool.query(`UPDATE RefreshTokens SET revoked = TRUE WHERE "userId" = $1 AND revoked = FALSE`, [userId]);
};
const issueTokenPair = async (user) => {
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
const loginUserIntoDb = async (payload) => {
    const { email, password } = payload;
    // console.log(email)
    const user = await db_1.pool.query(`
        SELECT * FROM Users WHERE email=$1
        `, [email.toLowerCase().trim()]);
    // console.log(user.rows[0])
    if (user.rowCount === 0 || !user.rows[0].password) {
        throw new Error("Invalid credentials!");
    }
    const matchPassword = await bcryptjs_1.default.compare(password, user.rows[0].password);
    if (!matchPassword) {
        throw new Error("Invalid credentials!");
    }
    if (user.rows[0].is_blocked === true) {
        throw new Error("the user is blocked!");
    }
    const { accessToken, refreshToken } = await issueTokenPair(user.rows[0]);
    //   console.log(accessToken);
    delete user.rows[0].password;
    return { accessToken, refreshToken, user: user.rows[0] };
};
const googleLoginIntoDb = async (credential) => {
    const ticket = await googleClient.verifyIdToken({
        idToken: credential,
        audience: process.env.GOOGLE_CLIENT_ID,
    });
    const googleUser = ticket.getPayload();
    if (!googleUser ||
        !googleUser.sub ||
        !googleUser.email ||
        !googleUser.email_verified) {
        throw new Error("Invalid Google account!");
    }
    const googleId = googleUser.sub;
    const email = googleUser.email.toLowerCase().trim();
    const name = googleUser.name || "Google User";
    let result = await db_1.pool.query(`SELECT * FROM Users WHERE google_id = $1`, [googleId]);
    let user;
    if (result.rows.length > 0) {
        user = result.rows[0];
        if (user.email.toLowerCase() !== email) {
            throw new Error("Google account email mismatch!");
        }
    }
    else {
        result = await db_1.pool.query(`SELECT * FROM Users WHERE email = $1`, [email]);
        if (result.rows.length > 0) {
            user = result.rows[0];
            if (user.google_id && user.google_id !== googleId) {
                throw new Error("Google account already linked!");
            }
            result = await db_1.pool.query(`UPDATE Users
         SET google_id = $1,
             auth_provider = CASE
               WHEN password IS NULL THEN 'google'
               ELSE 'both'
             END,
             is_email_verified = TRUE,
             updated_at = NOW()
         WHERE id = $2
         RETURNING *`, [googleId, user.id]);
            user = result.rows[0];
        }
        else {
            result = await db_1.pool.query(`INSERT INTO Users
         (name, email, google_id, role, is_email_verified, auth_provider)
         VALUES ($1, $2, $3, 'Student', TRUE, 'google')
         RETURNING *`, [name, email, googleId]);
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
const refreshAccessToken = async (incomingToken) => {
    const decoded = jsonwebtoken_1.default.verify(incomingToken, inex_1.default.jwt_refresh_secret);
    const tokenHash = hashToken(incomingToken);
    const client = await db_1.pool.connect();
    try {
        await client.query("BEGIN");
        const tokenResult = await client.query(`SELECT * FROM RefreshTokens
       WHERE token_hash = $1
       FOR UPDATE`, [tokenHash]);
        if (tokenResult.rowCount === 0) {
            throw new Error("Invalid refresh token!");
        }
        const storedToken = tokenResult.rows[0];
        if (storedToken.revoked) {
            await client.query(`UPDATE RefreshTokens SET revoked = TRUE WHERE "userId" = $1`, [storedToken.userId]);
            await client.query("COMMIT");
            throw new Error("Refresh token has been revoked!");
        }
        if (new Date(storedToken.expires_at).getTime() <= Date.now()) {
            await client.query(`UPDATE RefreshTokens SET revoked = TRUE WHERE id = $1`, [storedToken.id]);
            await client.query("COMMIT");
            throw new Error("Refresh token has expired!");
        }
        const userResult = await client.query(`SELECT id, name, email, role, is_blocked, is_email_verified, auth_provider, created_at
       FROM Users
       WHERE id = $1 AND email = $2`, [storedToken.userId, decoded.email]);
        if (userResult.rowCount === 0) {
            throw new Error("User not found!");
        }
        const user = userResult.rows[0];
        if (user.is_blocked === true) {
            await client.query(`UPDATE RefreshTokens SET revoked = TRUE WHERE "userId" = $1`, [user.id]);
            await client.query("COMMIT");
            throw new Error("User is blocked!");
        }
        await client.query(`UPDATE RefreshTokens SET revoked = TRUE WHERE id = $1`, [storedToken.id]);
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
        const newDecoded = jsonwebtoken_1.default.decode(newRefreshToken);
        const newExpiresAt = newDecoded?.exp
            ? new Date(newDecoded.exp * 1000)
            : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
        await client.query(`INSERT INTO RefreshTokens ("userId", token_hash, expires_at)
       VALUES ($1, $2, $3)`, [user.id, hashToken(newRefreshToken), newExpiresAt]);
        await client.query("COMMIT");
        return {
            accessToken: newAccessToken,
            refreshToken: newRefreshToken,
            user,
        };
    }
    catch (error) {
        await client.query("ROLLBACK").catch(() => undefined);
        throw error;
    }
    finally {
        client.release();
    }
};
const logoutUserFromDb = async (incomingToken) => {
    if (!incomingToken) {
        return;
    }
    await db_1.pool.query(`UPDATE RefreshTokens SET revoked = TRUE WHERE token_hash = $1`, [hashToken(incomingToken)]);
};
exports.authService = {
    loginUserIntoDb,
    googleLoginIntoDb,
    refreshAccessToken,
    logoutUserFromDb,
    revokeAllUserRefreshTokens,
};
//# sourceMappingURL=auth.service.js.map