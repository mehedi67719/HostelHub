import { Router } from "express";
import auth from "../../middleware/auth";
import { adminController } from "./admin.controller";

const router=Router()

router.get("/",auth,adminController.getAllUsers)
router.patch("/:id/role",auth,adminController.updateUserRole)
router.patch("/:id/block",auth,adminController.blockUser)
router.patch("/:id/unblock",auth,adminController.unblockUser)
router.get("/stats",auth,adminController.getAdminStats)


export const adminRoute=router;



