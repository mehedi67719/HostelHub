"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.roomController = void 0;
const express_1 = require("express");
const zod_1 = require("zod");
const room_service_1 = require("./room.service");
const createRoomSchema = zod_1.z.object({
    hostelId: zod_1.z.union([zod_1.z.string().min(1), zod_1.z.number().int().positive()]).transform(String),
    roomNumber: zod_1.z.string().trim().min(1, "Room number is required.").max(20),
    capacity: zod_1.z.coerce.number().int().positive("Capacity must be at least 1."),
});
const updateRoomSchema = zod_1.z.object({
    roomNumber: zod_1.z.string().trim().min(1).max(20).optional(),
    capacity: zod_1.z.coerce.number().int().positive("Capacity must be at least 1.").optional(),
});
const postRoom = async (req, res) => {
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
                message: "Only managers can create rooms!",
            });
        }
        const parsed = createRoomSchema.safeParse(req.body);
        if (!parsed.success) {
            return res.status(400).json({
                success: false,
                message: parsed.error.issues[0]?.message || "Invalid room data!",
            });
        }
        const result = await room_service_1.roomService.postRoomIntoDB(parsed.data, user.id);
        if (!result) {
            return res.status(403).json({
                success: false,
                message: "Hostel not found or you are not the owner!",
            });
        }
        res.status(201).json({
            success: true,
            message: "Room created successfully!",
            data: result,
        });
    }
    catch (err) {
        res.status(500).json({
            success: false,
            message: err.message || "Failed to create room!",
        });
    }
};
const updateRoom = async (req, res) => {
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
                message: "Only managers can update rooms!",
            });
        }
        const roomId = req.params.id;
        if (typeof roomId !== "string") {
            return res.status(400).json({
                success: false,
                message: "Invalid room ID!",
            });
        }
        const parsed = updateRoomSchema.safeParse(req.body);
        if (!parsed.success) {
            return res.status(400).json({
                success: false,
                message: parsed.error.issues[0]?.message || "Invalid room data!",
            });
        }
        const result = await room_service_1.roomService.updateRoomIntoDB(roomId, user.id, parsed.data);
        if (!result) {
            return res.status(404).json({
                success: false,
                message: "Room not found or you are not the owner!",
            });
        }
        res.status(200).json({
            success: true,
            message: "Room updated successfully!",
            data: result,
        });
    }
    catch (err) {
        res.status(500).json({
            success: false,
            message: err.message || "Failed to update room!",
        });
    }
};
const deleteRoom = async (req, res) => {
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
                message: "Only managers can delete rooms!",
            });
        }
        const roomId = req.params.id;
        if (typeof roomId !== "string") {
            return res.status(400).json({
                success: false,
                message: "Invalid room ID!",
            });
        }
        const result = await room_service_1.roomService.deleteRoomFromDB(roomId, user.id);
        if (!result) {
            return res.status(404).json({
                success: false,
                message: "Room not found or you are not the owner!",
            });
        }
        res.status(200).json({
            success: true,
            message: "Room deleted successfully!",
            data: result,
        });
    }
    catch (err) {
        res.status(500).json({
            success: false,
            message: err.message || "Failed to delete room!",
        });
    }
};
const getAllRoom = async (req, res) => {
    try {
        const result = await room_service_1.roomService.getAllRoomFromDB();
        res.status(200).json({
            success: true,
            message: "All rooms fetched successfully!",
            data: result,
        });
    }
    catch (err) {
        res.status(500).json({
            success: false,
            message: err.message || "Failed to fetch rooms!",
        });
    }
};
const getSingleRoom = async (req, res) => {
    try {
        const roomId = req.params.id;
        if (typeof roomId !== "string") {
            return res.status(400).json({
                success: false,
                message: "Invalid room ID!",
            });
        }
        const result = await room_service_1.roomService.getSingleRoomFromDB(roomId);
        if (!result) {
            return res.status(404).json({
                success: false,
                message: "Room not found!",
            });
        }
        res.status(200).json({
            success: true,
            message: "Room fetched successfully!",
            data: result,
        });
    }
    catch (err) {
        res.status(500).json({
            success: false,
            message: err.message || "Failed to fetch room!",
        });
    }
};
exports.roomController = {
    postRoom,
    updateRoom,
    deleteRoom,
    getAllRoom,
    getSingleRoom
};
//# sourceMappingURL=room.controller.js.map