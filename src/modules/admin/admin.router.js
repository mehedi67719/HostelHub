"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.adminRoute = void 0;
const express_1 = require("express");
const auth_1 = __importDefault(require("../../middleware/auth"));
const admin_controller_1 = require("./admin.controller");
const router = (0, express_1.Router)();
router.get("/", (0, auth_1.default)("admin"), admin_controller_1.adminController.getAllUsers);
router.patch("/:id/role", (0, auth_1.default)("admin"), admin_controller_1.adminController.updateUserRole);
router.patch("/:id/block", (0, auth_1.default)("admin"), admin_controller_1.adminController.blockUser);
router.patch("/:id/unblock", (0, auth_1.default)("admin"), admin_controller_1.adminController.unblockUser);
router.get("/stats", (0, auth_1.default)("admin"), admin_controller_1.adminController.getAdminStats);
exports.adminRoute = router;
//# sourceMappingURL=admin.router.js.map