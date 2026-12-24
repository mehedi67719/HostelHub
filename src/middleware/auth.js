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
const express_1 = require("express");
const jsonwebtoken_1 = __importStar(require("jsonwebtoken"));
const inex_1 = __importDefault(require("../config/inex"));
const db_1 = require("../db");
const auth = (...allowedRoles) => {
    return async (req, res, next) => {
        try {
            const authHeader = req.headers.authorization;
            if (!authHeader || !authHeader.startsWith("Bearer ")) {
                return res.status(401).json({
                    success: false,
                    message: "Unauthorized access!",
                });
            }
            const token = authHeader.split(" ")[1];
            const decode = jsonwebtoken_1.default.verify(token, inex_1.default.jwt_secret);
            const user = await db_1.pool.query(`SELECT id, name, email, role, is_blocked FROM Users WHERE email = $1`, [decode.email]);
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
        }
        catch (error) {
            return res.status(401).json({
                success: false,
                message: "Invalid or expired token!",
            });
        }
    };
};
exports.default = auth;
//# sourceMappingURL=auth.js.map