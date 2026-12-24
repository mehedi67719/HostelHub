"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authController = void 0;
const express_1 = require("express");
const zod_1 = require("zod");
const inex_1 = __importDefault(require("../../config/inex"));
const auth_service_1 = require("./auth.service");
const REFRESH_COOKIE_NAME = "hostelhub_refresh_token";
const getRefreshCookieOptions = () => {
    const isProd = inex_1.default.node_env === "production";
    return {
        httpOnly: true,
        secure: isProd,
        sameSite: (isProd ? "none" : "lax"),
        path: "/",
        maxAge: 7 * 24 * 60 * 60 * 1000,
    };
};
const loginSchema = zod_1.z.object({
    email: zod_1.z.string().trim().email("Enter a valid email address."),
    password: zod_1.z.string().min(1, "Password is required."),
});
const googleLoginSchema = zod_1.z.object({
    credential: zod_1.z.string().min(1, "Google credential is required."),
});
const loginUser = async (req, res) => {
    try {
        const parsed = loginSchema.safeParse(req.body);
        if (!parsed.success) {
            return res.status(400).json({
                success: false,
                message: parsed.error.issues[0]?.message || "Invalid input!",
            });
        }
        const result = await auth_service_1.authService.loginUserIntoDb(parsed.data);
        res.cookie(REFRESH_COOKIE_NAME, result.refreshToken, getRefreshCookieOptions());
        return res.status(200).json({
            success: true,
            message: "User login successfully",
            data: {
                accessToken: result.accessToken,
                user: result.user,
            },
        });
    }
    catch (err) {
        const message = err?.message || "Login failed!";
        const status = message.toLowerCase().includes("blocked") ? 403 : 401;
        return res.status(status).json({
            success: false,
            message,
        });
    }
};
const googleLogin = async (req, res) => {
    try {
        const parsed = googleLoginSchema.safeParse(req.body);
        if (!parsed.success) {
            return res.status(400).json({
                success: false,
                message: parsed.error.issues[0]?.message || "Invalid Google credential!",
            });
        }
        const result = await auth_service_1.authService.googleLoginIntoDb(parsed.data.credential);
        res.cookie(REFRESH_COOKIE_NAME, result.refreshToken, getRefreshCookieOptions());
        return res.status(200).json({
            success: true,
            message: "Google login successfully",
            data: {
                accessToken: result.accessToken,
                user: result.user,
            },
        });
    }
    catch (err) {
        const message = err?.message || "Google login failed!";
        const status = message.toLowerCase().includes("blocked") ? 403 : 401;
        return res.status(status).json({
            success: false,
            message,
        });
    }
};
const refreshToken = async (req, res) => {
    try {
        const incomingToken = req.cookies?.[REFRESH_COOKIE_NAME];
        if (!incomingToken) {
            return res.status(401).json({
                success: false,
                message: "Refresh token missing!",
            });
        }
        const result = await auth_service_1.authService.refreshAccessToken(incomingToken);
        res.cookie(REFRESH_COOKIE_NAME, result.refreshToken, getRefreshCookieOptions());
        return res.status(200).json({
            success: true,
            message: "Token refreshed successfully!",
            data: {
                accessToken: result.accessToken,
                user: result.user,
            },
        });
    }
    catch (err) {
        res.clearCookie(REFRESH_COOKIE_NAME, {
            httpOnly: true,
            secure: inex_1.default.node_env === "production",
            sameSite: (inex_1.default.node_env === "production" ? "none" : "lax"),
            path: "/",
        });
        const message = err?.message || "Invalid or expired refresh token!";
        const status = message.toLowerCase().includes("blocked") ? 403 : 401;
        return res.status(status).json({
            success: false,
            message,
        });
    }
};
const logoutUser = async (req, res) => {
    try {
        const incomingToken = req.cookies?.[REFRESH_COOKIE_NAME];
        await auth_service_1.authService.logoutUserFromDb(incomingToken);
        res.clearCookie(REFRESH_COOKIE_NAME, {
            httpOnly: true,
            secure: inex_1.default.node_env === "production",
            sameSite: (inex_1.default.node_env === "production" ? "none" : "lax"),
            path: "/",
        });
        return res.status(200).json({
            success: true,
            message: "Logged out successfully!",
        });
    }
    catch (err) {
        return res.status(500).json({
            success: false,
            message: err?.message || "Logout failed!",
        });
    }
};
const User = async (req, res) => {
    try {
        const result = req.user;
        res.status(200).json({
            success: true,
            message: "User data fetched successfully!",
            data: result,
        });
    }
    catch (err) {
        res.status(500).json({
            success: false,
            message: "Data could not be fetched!",
        });
    }
};
exports.authController = {
    loginUser,
    googleLogin,
    refreshToken,
    logoutUser,
    User,
};
//# sourceMappingURL=auth.controller.js.map