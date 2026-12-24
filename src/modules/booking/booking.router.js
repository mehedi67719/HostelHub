"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.bookingRoute = void 0;
const express_1 = require("express");
const booking_controller_1 = require("./booking.controller");
const auth_1 = __importDefault(require("../../middleware/auth"));
const router = (0, express_1.Router)();
router.post("/", (0, auth_1.default)("student"), booking_controller_1.bookingController.postBooking);
router.get("/my", (0, auth_1.default)("student"), booking_controller_1.bookingController.getMyBookings);
router.patch("/:id/cancel", (0, auth_1.default)("student"), booking_controller_1.bookingController.cancelBooking);
exports.bookingRoute = router;
//# sourceMappingURL=booking.router.js.map