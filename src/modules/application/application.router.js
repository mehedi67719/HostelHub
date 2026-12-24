"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.applicationRoute = void 0;
const express_1 = require("express");
const application_controller_1 = require("./application.controller");
const auth_1 = __importDefault(require("../../middleware/auth"));
const router = (0, express_1.Router)();
router.get("/", (0, auth_1.default)("manager"), application_controller_1.applicationController.getApplications);
router.patch("/:id/approve", (0, auth_1.default)("manager"), application_controller_1.applicationController.approveApplication);
router.patch("/:id/reject", (0, auth_1.default)("manager"), application_controller_1.applicationController.rejectApplication);
router.patch("/:id/complete", (0, auth_1.default)("manager"), application_controller_1.applicationController.completeApplication);
exports.applicationRoute = router;
//# sourceMappingURL=application.router.js.map