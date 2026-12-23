import { Router } from "express";
import { applicationController } from "./application.controller";
import auth from "../../middleware/auth";

const router=Router()

router.get("/",auth,applicationController.getApplications)
router.patch("/:id/approve",auth,applicationController.approveApplication)
router.patch("/:id/reject",auth,applicationController.rejectApplication)


export const applicationRoute=router;