import { Request, Response } from "express";
import { hostelService } from "./hostel.service";

const postHostel = async (req: Request, res: Response) => {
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
        message: "Only managers can create hostels!",
      });
    }

    const result = await hostelService.postHostelIntoDB({
      ...req.body,
      managerId: user.id,
    });

    res.status(201).json({
      success: true,
      message: "Hostel created successfully!",
      data: result,
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      message: err.message || "Failed to create hostel!",
    });
  }
};


const updateHostel = async (req: Request, res: Response) => {
  try {

    const hostelId = req.params.id;

    if (typeof hostelId !== "string") {
  return res.status(400).json({
    success: false,
    message: "Invalid hostel ID!",
  });
}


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
        message: "Only managers can update hostels!",
      });
    }

    const result = await hostelService.updateHostelIntoDB(
      hostelId,
      user.id,
      req.body
    );

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Hostel not found or you don't have permission!",
      });
    }

    res.status(200).json({
      success: true,
      message: "Hostel updated successfully!",
      data: result,
    });

  } catch (err: any) {
    res.status(500).json({
      success: false,
      message: err.message || "Failed to update hostel!",
    });
  }
};



const deleteHostel = async (req: Request, res: Response) => {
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
        message: "Only managers can delete hostels!",
      });
    }

    const hostelId = req.params.id;

    if (typeof hostelId !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid hostel ID!",
      });
    }

    const result = await hostelService.deleteHostelFromDB(
      hostelId,
      user.id
    );

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Hostel not found or you don't have permission!",
      });
    }

    res.status(200).json({
      success: true,
      message: "Hostel deleted successfully!",
      data: result,
    });

  } catch (err: any) {
    res.status(500).json({
      success: false,
      message: err.message || "Failed to delete hostel!",
    });
  }
};



const getAllHostel = async (req: Request, res: Response) => {
  try {
    const result = await hostelService.getAllHostelFromDB();

    res.status(200).json({
      success: true,
      message: "All hostels fetched successfully!",
      data: result,
    });

  } catch (err: any) {
    res.status(500).json({
      success: false,
      message: err.message || "Failed to fetch hostels!",
    });
  }
};





const getSingleHostel = async (req: Request, res: Response) => {
  try {
    const hostelId = req.params.id;

    if (typeof hostelId !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid hostel ID!",
      });
    }

    const result = await hostelService.getSingleHostelFromDB(hostelId);

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Hostel not found!",
      });
    }

    res.status(200).json({
      success: true,
      message: "Hostel fetched successfully!",
      data: result,
    });

  } catch (err: any) {
    res.status(500).json({
      success: false,
      message: err.message || "Failed to fetch hostel!",
    });
  }
};



export const hostelController = {
  postHostel,
  updateHostel,
  deleteHostel,
  getAllHostel,
  getSingleHostel
};
