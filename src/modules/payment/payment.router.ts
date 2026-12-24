import { Router } from "express";
import auth from "../../middleware/auth";
import { paymentController } from "./payment.controller";

const router = Router();

router.post(
  "/create-checkout-session",
  auth("student"),
  paymentController.createCheckoutSession
);
router.get(
  "/verify/:sessionId",
  auth("student"),
  paymentController.verifySession
);
router.get("/my", auth("student"), paymentController.getMyPayments);
router.get("/all", auth("admin"), paymentController.getAllPayments);

export const paymentRoute = router;
