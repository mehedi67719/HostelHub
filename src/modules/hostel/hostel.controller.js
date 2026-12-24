"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.hostelController = void 0;
const express_1 = require("express");
const zod_1 = require("zod");
const hostel_service_1 = require("./hostel.service");
const createHostelSchema = zod_1.z.object({
    name: zod_1.z.string().trim().min(2, "Hostel name is required.").max(150),
    location: zod_1.z.string().trim().min(2, "Location is required.").max(255),
    description: zod_1.z.string().trim().max(2000).optional(),
});
const updateHostelSchema = zod_1.z.object({
    name: zod_1.z.string().trim().min(2).max(150).optional(),
    location: zod_1.z.string().trim().min(2).max(255).optional(),
    description: zod_1.z.string().trim().max(2000).optional(),
});
const postHostel = async (req, res) => {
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
                message: "Only managers can create hostels!",
            });
        }
        const parsed = createHostelSchema.safeParse(req.body);
        if (!parsed.success) {
            return res.status(400).json({
                success: false,
                message: parsed.error.issues[0]?.message || "Invalid hostel data!",
            });
        }
        const result = await hostel_service_1.hostelService.postHostelIntoDB({
            ...parsed.data,
            managerId: user.id,
        });
        res.status(201).json({
            success: true,
            message: "Hostel created successfully!",
            data: result,
        });
    }
    catch (err) {
        res.status(500).json({
            success: false,
            message: err.message || "Failed to create hostel!",
        });
    }
};
const updateHostel = async (req, res) => {
    try {
        const hostelId = req.params.id;
        if (typeof hostelId !== "string") {
            return res.status(400).json({
                success: false,
                message: "Invalid hostel ID!",
            });
        }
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
                message: "Only managers can update hostels!",
            });
        }
        const parsed = updateHostelSchema.safeParse(req.body);
        if (!parsed.success) {
            return res.status(400).json({
                success: false,
                message: parsed.error.issues[0]?.message || "Invalid hostel data!",
            });
        }
        const result = await hostel_service_1.hostelService.updateHostelIntoDB(hostelId, user.id, parsed.data);
        if (!result) {
            return res.status(404).json({
                success: false,
                message: "Hostel not found or you don't have permission!",
            });
        }
        res.status(200).json({
            success: true,
            message: "Hostel updated successfully!",
            data: result,
        });
    }
    catch (err) {
        res.status(500).json({
            success: false,
            message: err.message || "Failed to update hostel!",
        });
    }
};
const deleteHostel = async (req, res) => {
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
                message: "Only managers can delete hostels!",
            });
        }
        const hostelId = req.params.id;
        if (typeof hostelId !== "string") {
            return res.status(400).json({
                success: false,
                message: "Invalid hostel ID!",
            });
        }
        const result = await hostel_service_1.hostelService.deleteHostelFromDB(hostelId, user.id);
        if (!result) {
            return res.status(404).json({
                success: false,
                message: "Hostel not found or you don't have permission!",
            });
        }
        res.status(200).json({
            success: true,
            message: "Hostel deleted successfully!",
            data: result,
        });
    }
    catch (err) {
        res.status(500).json({
            success: false,
            message: err.message || "Failed to delete hostel!",
        });
    }
};
const getAllHostel = async (req, res) => {
    try {
        const search = typeof req.query.search === "string" ? req.query.search : undefined;
        const location = typeof req.query.location === "string" ? req.query.location : undefined;
        const sortBy = typeof req.query.sortBy === "string" ? req.query.sortBy : undefined;
        const page = typeof req.query.page === "string" ? Number(req.query.page) : undefined;
        const limit = typeof req.query.limit === "string" ? Number(req.query.limit) : undefined;
        const result = await hostel_service_1.hostelService.getAllHostelFromDB({
            search,
            location,
            sortBy,
            page: Number.isFinite(page) ? page : undefined,
            limit: Number.isFinite(limit) ? limit : undefined,
        });
        res.status(200).json({
            success: true,
            message: "All hostels fetched successfully!",
            data: result.rows,
            ...(result.meta ? { meta: result.meta } : {}),
        });
    }
    catch (err) {
        res.status(500).json({
            success: false,
            message: err.message || "Failed to fetch hostels!",
        });
    }
};
const getSingleHostel = async (req, res) => {
    try {
        const hostelId = req.params.id;
        if (typeof hostelId !== "string") {
            return res.status(400).json({
                success: false,
                message: "Invalid hostel ID!",
            });
        }
        const result = await hostel_service_1.hostelService.getSingleHostelFromDB(hostelId);
        if (!result) {
            return res.status(404).json({
                success: false,
                message: "Hostel not found!",
            });
        }
        res.status(200).json({
            success: true,
            message: "Hostel fetched successfully!",
            data: result,
        });
    }
    catch (err) {
        res.status(500).json({
            success: false,
            message: err.message || "Failed to fetch hostel!",
        });
    }
};
exports.hostelController = {
    postHostel,
    updateHostel,
    deleteHostel,
    getAllHostel,
    getSingleHostel
};
//# sourceMappingURL=hostel.controller.js.map