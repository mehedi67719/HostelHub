"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.paymentController = void 0;
const express_1 = require("express");
const zod_1 = require("zod");
const payment_service_1 = require("./payment.service");
const checkoutSchema = zod_1.z.object({
    bookingId: zod_1.z
        .union([zod_1.z.string().min(1), zod_1.z.number().int().positive()])
        .transform(String),
});
const createCheckoutSession = async (req, res) => {
    try {
        const user = req.user;
        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized access!",
            });
        }
        const parsed = checkoutSchema.safeParse(req.body);
        if (!parsed.success) {
            return res.status(400).json({
                success: false,
                message: parsed.error.issues[0]?.message || "Booking ID is required!",
            });
        }
        const result = await payment_service_1.paymentService.createCheckoutSession(String(user.id), parsed.data.bookingId);
        return res.status(200).json({
            success: true,
            message: "Stripe checkout session created successfully!",
            data: result,
        });
    }
    catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message || "Failed to create checkout session!",
        });
    }
};
const webhookHandler = async (req, res) => {
    try {
        const signature = req.headers["stripe-signature"];
        if (!signature || typeof signature !== "string") {
            return res.status(400).json({
                success: false,
                message: "Missing Stripe signature header!",
            });
        }
        const result = await payment_service_1.paymentService.handleWebhookEvent(req.body, signature);
        return res.status(200).json(result);
    }
    catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message || "Webhook verification failed!",
        });
    }
};
const verifySession = async (req, res) => {
    try {
        const user = req.user;
        const { sessionId } = req.params;
        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized access!",
            });
        }
        if (typeof sessionId !== "string" || !sessionId.trim()) {
            return res.status(400).json({
                success: false,
                message: "Invalid session ID!",
            });
        }
        const result = await payment_service_1.paymentService.verifyCheckoutSession(String(user.id), sessionId);
        return res.status(200).json({
            success: true,
            message: "Payment session verified!",
            data: result,
        });
    }
    catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message || "Failed to verify payment session!",
        });
    }
};
const getMyPayments = async (req, res) => {
    try {
        const user = req.user;
        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized access!",
            });
        }
        const result = await payment_service_1.paymentService.getMyPaymentsFromDB(String(user.id));
        return res.status(200).json({
            success: true,
            message: "My payments retrieved successfully!",
            data: result,
        });
    }
    catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || "Failed to fetch payments!",
        });
    }
};
const getAllPayments = async (_req, res) => {
    try {
        const result = await payment_service_1.paymentService.getAllPaymentsFromDB();
        return res.status(200).json({
            success: true,
            message: "All payments retrieved successfully!",
            data: result,
        });
    }
    catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || "Failed to fetch payments!",
        });
    }
};
exports.paymentController = {
    createCheckoutSession,
    webhookHandler,
    verifySession,
    getMyPayments,
    getAllPayments,
};
//# sourceMappingURL=payment.controller.js.map