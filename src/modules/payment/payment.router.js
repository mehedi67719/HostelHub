"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.paymentRoute = void 0;
const express_1 = require("express");
const auth_1 = __importDefault(require("../../middleware/auth"));
const payment_controller_1 = require("./payment.controller");
const router = (0, express_1.Router)();
router.post("/create-checkout-session", (0, auth_1.default)("student"), payment_controller_1.paymentController.createCheckoutSession);
router.get("/verify/:sessionId", (0, auth_1.default)("student"), payment_controller_1.paymentController.verifySession);
router.get("/my", (0, auth_1.default)("student"), payment_controller_1.paymentController.getMyPayments);
router.get("/all", (0, auth_1.default)("admin"), payment_controller_1.paymentController.getAllPayments);
exports.paymentRoute = router;
//# sourceMappingURL=payment.router.js.map