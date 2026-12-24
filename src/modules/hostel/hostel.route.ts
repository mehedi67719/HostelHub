import { Router } from "express";
import { hostelController } from "./hostel.controller";
import auth from "../../middleware/auth";

const router=Router()


router.post("/",auth("manager"),hostelController.postHostel)
router.patch("/:id",auth("manager"),hostelController.updateHostel)
router.delete("/:id",auth("manager"),hostelController.deleteHostel)
router.get("/",hostelController.getAllHostel)
router.get("/:id",hostelController.getSingleHostel)



export const  hosterRoute=router