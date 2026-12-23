
import { Request, Response } from "express";
import { bookingService } from "./booking.service";




const postBooking = async (req: Request, res: Response) => {
  try {
    const user = req.user;

    // console.log(req.user)

    if (!user || user.role !== "Student") {
      return res.status(403).json({
        success: false,
        message: "Only students can create bookings!",
      });
    }

    const { seatId } = req.body;

    if (!seatId) {
      return res.status(400).json({
        success: false,
        message: "Seat ID is required!",
      });
    }

    const result = await bookingService.postBookingIntoDB(
      String(user.id),
      String(seatId)
    );

    return res.status(201).json({
      success: true,
      message: "Booking application submitted successfully!",
      data: result,
    });

  } catch (error: any) {
    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "This seat already has an active booking!",
      });
    }

    return res.status(400).json({
      success: false,
      message: error.message || "Booking failed!",
    });
  }
};



const getMyBookings = async (req: Request, res: Response) => {
  try {
    const user = req.user;

    if (!user || user.role !== "Student") {
      return res.status(403).json({
        success: false,
        message: "Only students can view their bookings!",
      });
    }

    const result = await bookingService.getMyBookingsFromDB(
      String(user.id)
    );

    return res.status(200).json({
      success: true,
      message: "My bookings retrieved successfully!",
      data: result,
    });

  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};



const cancelBooking = async (req: Request, res: Response) => {
  try {
    const user = req.user;
    const { id } = req.params;

    if (!user || user.role !== "Student") {
      return res.status(403).json({
        success: false,
        message: "Only students can cancel bookings!",
      });
    }

    if (typeof id !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID!",
      });
    }

    const result = await bookingService.cancelBookingFromDB(
      id,
      String(user.id)
    );

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Booking not found or cannot be cancelled!",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Booking cancelled successfully!",
      data: result,
    });

  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};






export const bookingController = {
  postBooking,
  getMyBookings,
  cancelBooking
};
