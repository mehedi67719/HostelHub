"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authRoute = void 0;
const express_1 = require("express");
const auth_controller_1 = require("./auth.controller");
const auth_1 = __importDefault(require("../../middleware/auth"));
const router = (0, express_1.Router)();
router.post("/login", auth_controller_1.authController.loginUser);
router.post("/google/login", auth_controller_1.authController.googleLogin);
router.post("/refresh", auth_controller_1.authController.refreshToken);
router.post("/logout", auth_controller_1.authController.logoutUser);
router.get("/me", (0, auth_1.default)(), auth_controller_1.authController.User);
exports.authRoute = router;
//# sourceMappingURL=auth.route.js.map