import { Router } from "express";
import { applicationController } from "./application.controller";
import auth from "../../middleware/auth";

const router=Router()

router.get("/",auth("manager"),applicationController.getApplications)
router.patch("/:id/approve",auth("manager"),applicationController.approveApplication)
router.patch("/:id/reject",auth("manager"),applicationController.rejectApplication)
router.patch("/:id/complete",auth("manager"),applicationController.completeApplication)


export const applicationRoute=router;