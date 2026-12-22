import { Router } from "express";
import auth from "../../middleware/auth";
import { roomController } from "./room.controller";

const router=Router();

router.post("/",auth,roomController.postRoom)
router.patch("/:id",auth,roomController.updateRoom)
router.delete("/:id",auth,roomController.deleteRoom)
router.get("/",roomController.getAllRoom)
router.get("/:id",roomController.getSingleRoom)

export const roomRoute=router