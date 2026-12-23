import { Router } from "express";
import { bookingController } from "./booking.controller";
import auth from "../../middleware/auth";

const router=Router()

router.post("/",auth,bookingController.postBooking)
router.get("/my",auth,bookingController.getMyBookings)
router.patch("/:id/cancel",auth,bookingController.cancelBooking)


export const bookingRoute=router;