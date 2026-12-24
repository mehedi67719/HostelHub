"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.roomRoute = void 0;
const express_1 = require("express");
const auth_1 = __importDefault(require("../../middleware/auth"));
const room_controller_1 = require("./room.controller");
const router = (0, express_1.Router)();
router.post("/", (0, auth_1.default)("manager"), room_controller_1.roomController.postRoom);
router.patch("/:id", (0, auth_1.default)("manager"), room_controller_1.roomController.updateRoom);
router.delete("/:id", (0, auth_1.default)("manager"), room_controller_1.roomController.deleteRoom);
router.get("/", room_controller_1.roomController.getAllRoom);
router.get("/:id", room_controller_1.roomController.getSingleRoom);
exports.roomRoute = router;
//# sourceMappingURL=room.route.js.map