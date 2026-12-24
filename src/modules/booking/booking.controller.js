"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.bookingController = void 0;
const express_1 = require("express");
const booking_service_1 = require("./booking.service");
const postBooking = async (req, res) => {
    try {
        const user = req.user;
        // console.log(req.user)
        if (!user || user.role !== "Student") {
            return res.status(403).json({
                success: false,
                message: "Only students can create bookings!",
            });
        }
        const { seatId } = req.body;
        if (!seatId) {
            return res.status(400).json({
                success: false,
                message: "Seat ID is required!",
            });
        }
        const result = await booking_service_1.bookingService.postBookingIntoDB(String(user.id), String(seatId));
        return res.status(201).json({
            success: true,
            message: "Booking application submitted successfully!",
            data: result,
        });
    }
    catch (error) {
        if (error.code === "23505") {
            return res.status(409).json({
                success: false,
                message: "This seat already has an active booking!",
            });
        }
        return res.status(400).json({
            success: false,
            message: error.message || "Booking failed!",
        });
    }
};
const getMyBookings = async (req, res) => {
    try {
        const user = req.user;
        if (!user || user.role !== "Student") {
            return res.status(403).json({
                success: false,
                message: "Only students can view their bookings!",
            });
        }
        const result = await booking_service_1.bookingService.getMyBookingsFromDB(String(user.id));
        return res.status(200).json({
            success: true,
            message: "My bookings retrieved successfully!",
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
const cancelBooking = async (req, res) => {
    try {
        const user = req.user;
        const { id } = req.params;
        if (!user || user.role !== "Student") {
            return res.status(403).json({
                success: false,
                message: "Only students can cancel bookings!",
            });
        }
        if (typeof id !== "string") {
            return res.status(400).json({
                success: false,
                message: "Invalid booking ID!",
            });
        }
        const result = await booking_service_1.bookingService.cancelBookingFromDB(id, String(user.id));
        if (!result) {
            return res.status(404).json({
                success: false,
                message: "Booking not found or cannot be cancelled!",
            });
        }
        return res.status(200).json({
            success: true,
            message: "Booking cancelled successfully!",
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
exports.bookingController = {
    postBooking,
    getMyBookings,
    cancelBooking
};
//# sourceMappingURL=booking.controller.js.map