import { Request, Response } from "express";
import { seatService } from "./seat.service";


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

    const result = await seatService.postSeatIntoDB(req.body, user.id);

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

    const result = await seatService.updateSeatIntoDB(
      seatId,
      user.id,
      req.body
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