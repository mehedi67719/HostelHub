import { Router } from "express";
import auth from "../../middleware/auth";
import { adminController } from "./admin.controller";

const router=Router()

router.get("/",auth("admin"),adminController.getAllUsers)
router.patch("/:id/role",auth("admin"),adminController.updateUserRole)
router.patch("/:id/block",auth("admin"),adminController.blockUser)
router.patch("/:id/unblock",auth("admin"),adminController.unblockUser)
router.get("/stats",auth("admin"),adminController.getAdminStats)


export const adminRoute=router;



