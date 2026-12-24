import express, { Request, Response } from "express";
import cookieParser from "cookie-parser";
import config from "./config/inex";
import { userRoute } from "./modules/user/user.route";
import { authRoute } from "./modules/auth/auth.route";
import logger from "./middleware/logger";
import { hosterRoute } from "./modules/hostel/hostel.route";
import { roomRoute } from "./modules/room/room.route";
import { seatRoute } from "./modules/seat/seat.router";
import { bookingRoute } from "./modules/booking/booking.router";
import { applicationRoute } from "./modules/application/application.router";
import { adminRoute } from "./modules/admin/admin.router";
import { paymentRoute } from "./modules/payment/payment.router";
import { paymentController } from "./modules/payment/payment.controller";
import cors from "cors"



 const app = express();

const allowedOrigins = config.client_url
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
  })
);
app.use(cookieParser());

app.post(
  "/api/v1/payment/webhook",
  express.raw({ type: "application/json" }),
  paymentController.webhookHandler
);

app.use(express.json());
app.use(express.text());
app.use(express.urlencoded({ extended: true }));
app.use(logger)







app.use("/api/v1/users",userRoute)
app.use("/api/v1/auth",authRoute)
app.use("/api/v1/hostel",hosterRoute)
app.use("/api/v1/room",roomRoute)
app.use("/api/v1/seats",seatRoute)
app.use("/api/v1/booking",bookingRoute)
app.use("/api/v1/manager/application",applicationRoute)
app.use("/api/v1/admin",adminRoute)
app.use("/api/v1/payment",paymentRoute)




app.get("/", (req: Request, res: Response) => {
  // res.send('Hello World!')
  res.status(200).json({
    success: true,
    message: "this is root route",
    author: "Mehedi Hassan",
  });
});


export default app