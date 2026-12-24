"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.adminController = void 0;
const express_1 = require("express");
const admin_service_1 = require("./admin.service");
const getAllUsers = async (req, res) => {
    try {
        if (req.user?.role !== "Admin") {
            return res.status(403).json({
                success: false,
                message: "Only admin can access users!",
            });
        }
        const result = await admin_service_1.adminService.getAllUsersFromDB();
        return res.status(200).json({
            success: true,
            message: "Users retrieved successfully!",
            data: result,
        });
    }
    catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};
const updateUserRole = async (req, res) => {
    try {
        const user = req.user;
        const { id } = req.params;
        const { role } = req.body;
        if (user?.role !== "Admin") {
            return res.status(403).json({
                success: false,
                message: "Only admin can update user role!",
            });
        }
        if (typeof id !== "string") {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID!",
            });
        }
        if (!["Student", "Manager", "Admin"].includes(role)) {
            return res.status(400).json({
                success: false,
                message: "Invalid role!",
            });
        }
        if (String(user.id) === id) {
            return res.status(400).json({
                success: false,
                message: "You cannot change your own role!",
            });
        }
        const result = await admin_service_1.adminService.updateUserRoleIntoDB(id, role);
        if (!result) {
            return res.status(404).json({
                success: false,
                message: "User not found!",
            });
        }
        return res.status(200).json({
            success: true,
            message: "User role updated successfully!",
            data: result,
        });
    }
    catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};
const blockUser = async (req, res) => {
    try {
        const user = req.user;
        const { id } = req.params;
        if (user?.role !== "Admin") {
            return res.status(403).json({
                success: false,
                message: "Only admin can block users!",
            });
        }
        if (typeof id !== "string") {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID!",
            });
        }
        if (String(user.id) === id) {
            return res.status(400).json({
                success: false,
                message: "You cannot block yourself!",
            });
        }
        const result = await admin_service_1.adminService.blockUserIntoDB(id);
        if (!result) {
            return res.status(404).json({
                success: false,
                message: "User not found!",
            });
        }
        return res.status(200).json({
            success: true,
            message: "User blocked successfully!",
            data: result,
        });
    }
    catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};
const unblockUser = async (req, res) => {
    try {
        const user = req.user;
        const { id } = req.params;
        if (user?.role !== "Admin") {
            return res.status(403).json({
                success: false,
                message: "Only admin can unblock users!",
            });
        }
        if (typeof id !== "string") {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID!",
            });
        }
        const result = await admin_service_1.adminService.unblockUserIntoDB(id);
        if (!result) {
            return res.status(404).json({
                success: false,
                message: "User not found!",
            });
        }
        return res.status(200).json({
            success: true,
            message: "User unblocked successfully!",
            data: result,
        });
    }
    catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};
const getAdminStats = async (req, res) => {
    try {
        if (req.user?.role !== "Admin") {
            return res.status(403).json({
                success: false,
                message: "Only admin can access statistics!",
            });
        }
        const result = await admin_service_1.adminService.getAdminStatsFromDB();
        return res.status(200).json({
            success: true,
            message: "Dashboard statistics retrieved successfully!",
            data: result,
        });
    }
    catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};
exports.adminController = {
    getAllUsers,
    updateUserRole,
    blockUser,
    unblockUser,
    getAdminStats,
};
//# sourceMappingURL=admin.controller.js.map