"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.seatRoute = void 0;
const express_1 = require("express");
const seat_controller_1 = require("./seat.controller");
const auth_1 = __importDefault(require("../../middleware/auth"));
const router = (0, express_1.Router)();
router.post("/", (0, auth_1.default)("manager"), seat_controller_1.seatController.postSeat);
router.get("/", seat_controller_1.seatController.getAllSeat);
router.patch("/:id", (0, auth_1.default)("manager"), seat_controller_1.seatController.updateSeat);
router.delete("/:id", (0, auth_1.default)("manager"), seat_controller_1.seatController.deleteSeat);
exports.seatRoute = router;
//# sourceMappingURL=seat.router.js.map