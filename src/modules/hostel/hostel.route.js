"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.hosterRoute = void 0;
const express_1 = require("express");
const hostel_controller_1 = require("./hostel.controller");
const auth_1 = __importDefault(require("../../middleware/auth"));
const router = (0, express_1.Router)();
router.post("/", (0, auth_1.default)("manager"), hostel_controller_1.hostelController.postHostel);
router.patch("/:id", (0, auth_1.default)("manager"), hostel_controller_1.hostelController.updateHostel);
router.delete("/:id", (0, auth_1.default)("manager"), hostel_controller_1.hostelController.deleteHostel);
router.get("/", hostel_controller_1.hostelController.getAllHostel);
router.get("/:id", hostel_controller_1.hostelController.getSingleHostel);
exports.hosterRoute = router;
//# sourceMappingURL=hostel.route.js.map