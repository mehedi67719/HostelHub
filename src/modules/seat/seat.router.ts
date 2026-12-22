import { Router } from "express";
import { seatController } from "./seat.controller";
import auth from "../../middleware/auth";


const router = Router();

router.post("/", auth, seatController.postSeat);
router.get("/", seatController.getAllSeat);
router.patch("/:id", auth, seatController.updateSeat);
router.delete("/:id", auth, seatController.deleteSeat);

export const seatRoute = router;