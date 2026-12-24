"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.applicationController = void 0;
const express_1 = require("express");
const application_service_1 = require("./application.service");
const getApplications = async (req, res) => {
    try {
        const user = req.user;
        if (!user || user.role !== "Manager") {
            return res.status(403).json({
                success: false,
                message: "Only managers can view applications!",
            });
        }
        const result = await application_service_1.applicationService.getApplicationsFromDB(String(user.id));
        return res.status(200).json({
            success: true,
            message: "Applications retrieved successfully!",
            data: result,
        });
    }
    catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || "Something went wrong!",
        });
    }
};
const approveApplication = async (req, res) => {
    try {
        const user = req.user;
        const { id } = req.params;
        if (!user || user.role !== "Manager") {
            return res.status(403).json({
                success: false,
                message: "Only managers can approve applications!",
            });
        }
        if (typeof id !== "string") {
            return res.status(400).json({
                success: false,
                message: "Invalid application ID!",
            });
        }
        const result = await application_service_1.applicationService.approveApplicationIntoDB(id, String(user.id));
        if (!result) {
            return res.status(404).json({
                success: false,
                message: "Application not found or already processed!",
            });
        }
        return res.status(200).json({
            success: true,
            message: "Application approved successfully!",
            data: result,
        });
    }
    catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || "Something went wrong!",
        });
    }
};
const rejectApplication = async (req, res) => {
    try {
        const user = req.user;
        const { id } = req.params;
        if (!user || user.role !== "Manager") {
            return res.status(403).json({
                success: false,
                message: "Only managers can reject applications!",
            });
        }
        if (typeof id !== "string") {
            return res.status(400).json({
                success: false,
                message: "Invalid application ID!",
            });
        }
        const result = await application_service_1.applicationService.rejectApplicationIntoDB(id, String(user.id));
        if (!result) {
            return res.status(404).json({
                success: false,
                message: "Application not found or already processed!",
            });
        }
        return res.status(200).json({
            success: true,
            message: "Application rejected successfully!",
            data: result,
        });
    }
    catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || "Something went wrong!",
        });
    }
};
const completeApplication = async (req, res) => {
    try {
        const user = req.user;
        const { id } = req.params;
        if (!user || user.role !== "Manager") {
            return res.status(403).json({
                success: false,
                message: "Only managers can complete applications!",
            });
        }
        if (typeof id !== "string") {
            return res.status(400).json({
                success: false,
                message: "Invalid application ID!",
            });
        }
        const result = await application_service_1.applicationService.completeApplicationIntoDB(id, String(user.id));
        if (!result) {
            return res.status(404).json({
                success: false,
                message: "Application not found or not in Approved status!",
            });
        }
        return res.status(200).json({
            success: true,
            message: "Application completed successfully!",
            data: result,
        });
    }
    catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || "Something went wrong!",
        });
    }
};
exports.applicationController = {
    getApplications,
    approveApplication,
    rejectApplication,
    completeApplication,
};
//# sourceMappingURL=application.controller.js.map