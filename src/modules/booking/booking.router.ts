import { Router } from "express";
import { bookingController } from "./booking.controller";
import auth from "../../middleware/auth";

const router=Router()

router.post("/",auth("student"),bookingController.postBooking)
router.get("/my",auth("student"),bookingController.getMyBookings)
router.patch("/:id/cancel",auth("student"),bookingController.cancelBooking)


export const bookingRoute=router;