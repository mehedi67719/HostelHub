"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.seatController = void 0;
const express_1 = require("express");
const zod_1 = require("zod");
const seat_service_1 = require("./seat.service");
const createSeatSchema = zod_1.z.object({
    roomId: zod_1.z.union([zod_1.z.string().min(1), zod_1.z.number().int().positive()]).transform(String),
    seatNumber: zod_1.z.string().trim().min(1, "Seat number is required.").max(20),
    price: zod_1.z.coerce.number().min(0, "Price cannot be negative."),
});
const updateSeatSchema = zod_1.z.object({
    seatNumber: zod_1.z.string().trim().min(1).max(20).optional(),
    price: zod_1.z.coerce.number().min(0).optional(),
    status: zod_1.z.enum(["Available", "Booked", "Maintenance"]).optional(),
});
const postSeat = async (req, res) => {
    try {
        const user = req.user;
        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized access!",
            });
        }
        if (user.role !== "Manager") {
            return res.status(403).json({
                success: false,
                message: "Only managers can create seats!",
            });
        }
        const parsed = createSeatSchema.safeParse(req.body);
        if (!parsed.success) {
            return res.status(400).json({
                success: false,
                message: parsed.error.issues[0]?.message || "Invalid seat data!",
            });
        }
        const result = await seat_service_1.seatService.postSeatIntoDB(parsed.data, user.id);
        if (!result) {
            return res.status(404).json({
                success: false,
                message: "Room not found or you are not the owner!",
            });
        }
        res.status(201).json({
            success: true,
            message: "Seat created successfully!",
            data: result,
        });
    }
    catch (err) {
        res.status(500).json({
            success: false,
            message: err.message || "Failed to create seat!",
        });
    }
};
const getAllSeat = async (req, res) => {
    try {
        const result = await seat_service_1.seatService.getAllSeatFromDB();
        res.status(200).json({
            success: true,
            message: "All seats fetched successfully!",
            data: result,
        });
    }
    catch (err) {
        res.status(500).json({
            success: false,
            message: err.message || "Failed to fetch seats!",
        });
    }
};
const updateSeat = async (req, res) => {
    try {
        const user = req.user;
        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized access!",
            });
        }
        if (user.role !== "Manager") {
            return res.status(403).json({
                success: false,
                message: "Only managers can update seats!",
            });
        }
        const seatId = req.params.id;
        if (typeof seatId !== "string") {
            return res.status(400).json({
                success: false,
                message: "Invalid seat ID!",
            });
        }
        const parsed = updateSeatSchema.safeParse(req.body);
        if (!parsed.success) {
            return res.status(400).json({
                success: false,
                message: parsed.error.issues[0]?.message || "Invalid seat data!",
            });
        }
        const result = await seat_service_1.seatService.updateSeatIntoDB(seatId, user.id, parsed.data);
        if (!result) {
            return res.status(404).json({
                success: false,
                message: "Seat not found or you are not the owner!",
            });
        }
        res.status(200).json({
            success: true,
            message: "Seat updated successfully!",
            data: result,
        });
    }
    catch (err) {
        res.status(500).json({
            success: false,
            message: err.message || "Failed to update seat!",
        });
    }
};
const deleteSeat = async (req, res) => {
    try {
        const user = req.user;
        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized access!",
            });
        }
        if (user.role !== "Manager") {
            return res.status(403).json({
                success: false,
                message: "Only managers can delete seats!",
            });
        }
        const seatId = req.params.id;
        if (typeof seatId !== "string") {
            return res.status(400).json({
                success: false,
                message: "Invalid seat ID!",
            });
        }
        const result = await seat_service_1.seatService.deleteSeatFromDB(seatId, user.id);
        if (!result) {
            return res.status(404).json({
                success: false,
                message: "Seat not found or you are not the owner!",
            });
        }
        res.status(200).json({
            success: true,
            message: "Seat deleted successfully!",
            data: result,
        });
    }
    catch (err) {
        res.status(500).json({
            success: false,
            message: err.message || "Failed to delete seat!",
        });
    }
};
exports.seatController = {
    postSeat,
    getAllSeat,
    updateSeat,
    deleteSeat,
};
//# sourceMappingURL=seat.controller.js.map