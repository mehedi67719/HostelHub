"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.userService = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const db_1 = require("../../db");
const createUserintoDB = async (payload) => {
    // console.log(payload)
    const { name, email, password } = payload;
    const hashpassword = await bcryptjs_1.default.hash(password, 10);
    const result = await db_1.pool.query(`
    INSERT INTO Users(name,email,password,role) VALUES
    ($1,$2,$3,'Student') RETURNING *
    `, [name.trim(), email.toLowerCase().trim(), hashpassword]);
    delete result.rows[0].password;
    return result;
};
exports.userService = {
    createUserintoDB
};
//# sourceMappingURL=user.service.js.map