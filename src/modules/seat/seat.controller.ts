import { Request, Response } from "express";
import { z } from "zod";
import { seatService } from "./seat.service";

const createSeatSchema = z.object({
  roomId: z.union([z.string().min(1), z.number().int().positive()]).transform(String),
  seatNumber: z.string().trim().min(1, "Seat number is required.").max(20),
  price: z.coerce.number().min(0, "Price cannot be negative."),
});

const updateSeatSchema = z.object({
  seatNumber: z.string().trim().min(1).max(20).optional(),
  price: z.coerce.number().min(0).optional(),
  status: z.enum(["Available", "Booked", "Maintenance"]).optional(),
});

const postSeat = async (req: Request, res: Response) => {
  try {
    const user = req.user;

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized access!",
      });
    }

    if (user.role !== "Manager") {
      return res.status(403).json({
        success: false,
        message: "Only managers can create seats!",
      });
    }

    const parsed = createSeatSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: parsed.error.issues[0]?.message || "Invalid seat data!",
      });
    }

    const result = await seatService.postSeatIntoDB(parsed.data, user.id);

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Room not found or you are not the owner!",
      });
    }

    res.status(201).json({
      success: true,
      message: "Seat created successfully!",
      data: result,
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      message: err.message || "Failed to create seat!",
    });
  }
};

const getAllSeat = async (req: Request, res: Response) => {
  try {
    const result = await seatService.getAllSeatFromDB();

    res.status(200).json({
      success: true,
      message: "All seats fetched successfully!",
      data: result,
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      message: err.message || "Failed to fetch seats!",
    });
  }
};

const updateSeat = async (req: Request, res: Response) => {
  try {
    const user = req.user;

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized access!",
      });
    }

    if (user.role !== "Manager") {
      return res.status(403).json({
        success: false,
        message: "Only managers can update seats!",
      });
    }

    const seatId = req.params.id;

    if (typeof seatId !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid seat ID!",
      });
    }

    const parsed = updateSeatSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: parsed.error.issues[0]?.message || "Invalid seat data!",
      });
    }

    const result = await seatService.updateSeatIntoDB(
      seatId,
      user.id,
      parsed.data
    );

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Seat not found or you are not the owner!",
      });
    }

    res.status(200).json({
      success: true,
      message: "Seat updated successfully!",
      data: result,
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      message: err.message || "Failed to update seat!",
    });
  }
};

const deleteSeat = async (req: Request, res: Response) => {
  try {
    const user = req.user;

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized access!",
      });
    }

    if (user.role !== "Manager") {
      return res.status(403).json({
        success: false,
        message: "Only managers can delete seats!",
      });
    }

    const seatId = req.params.id;

    if (typeof seatId !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid seat ID!",
      });
    }

    const result = await seatService.deleteSeatFromDB(seatId, user.id);

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Seat not found or you are not the owner!",
      });
    }

    res.status(200).json({
      success: true,
      message: "Seat deleted successfully!",
      data: result,
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      message: err.message || "Failed to delete seat!",
    });
  }
};

export const seatController = {
  postSeat,
  getAllSeat,
  updateSeat,
  deleteSeat,
};