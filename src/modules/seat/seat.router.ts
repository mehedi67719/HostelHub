import { Router } from "express";
import { seatController } from "./seat.controller";
import auth from "../../middleware/auth";


const router = Router();

router.post("/", auth("manager"), seatController.postSeat);
router.get("/", seatController.getAllSeat);
router.patch("/:id", auth("manager"), seatController.updateSeat);
router.delete("/:id", auth("manager"), seatController.deleteSeat);

export const seatRoute = router;