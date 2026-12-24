"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = __importDefault(require("dotenv"));
const path_1 = __importDefault(require("path"));
dotenv_1.default.config({
    path: path_1.default.join(process.cwd(), '.env')
});
const config = {
    port: process.env.PORT,
    node_env: process.env.NODE_ENV || "development",
    client_url: process.env.CLIENT_URL || "http://localhost:3000",
    connection_string: process.env.DATABASE_URL,
    jwt_secret: process.env.JWT_SECRET,
    jwt_refresh_secret: (process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET),
    access_token_expires_in: process.env.ACCESS_TOKEN_EXPIRES_IN || "15m",
    refresh_token_expires_in: process.env.REFRESH_TOKEN_EXPIRES_IN || "7d",
    google_client_id: process.env.GOOGLE_CLIENT_ID,
    stripe_secret_key: process.env.STRIPE_SECRET_KEY,
    stripe_webhook_secret: process.env.STRIPE_WEBHOOK_SECRET
};
exports.default = config;
//# sourceMappingURL=inex.js.map