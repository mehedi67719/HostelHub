"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.userController = void 0;
const express_1 = require("express");
const zod_1 = require("zod");
const user_service_1 = require("./user.service");
const registerSchema = zod_1.z.object({
    name: zod_1.z.string().trim().min(2, "Name must be at least 2 characters.").max(100),
    email: zod_1.z.string().trim().email("Enter a valid email address."),
    password: zod_1.z.string().min(6, "Password must be at least 6 characters.").max(128),
});
const createUser = async (req, res) => {
    try {
        const parsed = registerSchema.safeParse(req.body);
        if (!parsed.success) {
            return res.status(400).json({
                success: false,
                message: parsed.error.issues[0]?.message || "Invalid input!",
            });
        }
        const result = await user_service_1.userService.createUserintoDB(parsed.data);
        res.status(201).json({
            success: true,
            message: "profile created successfully",
            data: result.rows[0]
        });
    }
    catch (err) {
        if (err?.code === "23505") {
            return res.status(409).json({
                success: false,
                message: "An account with this email already exists!",
            });
        }
        res.status(500).json({
            success: false,
            message: err?.message,
            error: err
        });
    }
};
exports.userController = {
    createUser
};
//# sourceMappingURL=user.controller.js.map