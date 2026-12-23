
import { Request, Response } from "express";
import { adminService } from "./admin.service";



const getAllUsers = async (req: Request, res: Response) => {
  try {
    if (req.user?.role !== "Admin") {
      return res.status(403).json({
        success: false,
        message: "Only admin can access users!",
      });
    }

    const result = await adminService.getAllUsersFromDB();

    return res.status(200).json({
      success: true,
      message: "Users retrieved successfully!",
      data: result,
    });

  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};



const updateUserRole = async (req: Request, res: Response) => {
  try {
    const user = req.user;
    const { id } = req.params;
    const { role } = req.body;

    if (user?.role !== "Admin") {
      return res.status(403).json({
        success: false,
        message: "Only admin can update user role!",
      });
    }

    if (typeof id !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID!",
      });
    }

    if (!["Student", "Manager", "Admin"].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid role!",
      });
    }

  
    if (String(user.id) === id) {
      return res.status(400).json({
        success: false,
        message: "You cannot change your own role!",
      });
    }

    const result = await adminService.updateUserRoleIntoDB(id, role);

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "User not found!",
      });
    }

    return res.status(200).json({
      success: true,
      message: "User role updated successfully!",
      data: result,
    });

  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


const blockUser = async (req: Request, res: Response) => {
  try {
    const user = req.user;
    const { id } = req.params;

    if (user?.role !== "Admin") {
      return res.status(403).json({
        success: false,
        message: "Only admin can block users!",
      });
    }

    if (typeof id !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID!",
      });
    }

    if (String(user.id) === id) {
      return res.status(400).json({
        success: false,
        message: "You cannot block yourself!",
      });
    }

    const result = await adminService.blockUserIntoDB(id);

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "User not found!",
      });
    }

    return res.status(200).json({
      success: true,
      message: "User blocked successfully!",
      data: result,
    });

  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


const unblockUser = async (req: Request, res: Response) => {
  try {
    const user = req.user;
    const { id } = req.params;

    if (user?.role !== "Admin") {
      return res.status(403).json({
        success: false,
        message: "Only admin can unblock users!",
      });
    }

    if (typeof id !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID!",
      });
    }

    const result = await adminService.unblockUserIntoDB(id);

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "User not found!",
      });
    }

    return res.status(200).json({
      success: true,
      message: "User unblocked successfully!",
      data: result,
    });

  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};



const getAdminStats = async (req: Request, res: Response) => {
  try {
    if (req.user?.role !== "Admin") {
      return res.status(403).json({
        success: false,
        message: "Only admin can access statistics!",
      });
    }

    const result = await adminService.getAdminStatsFromDB();

    return res.status(200).json({
      success: true,
      message: "Dashboard statistics retrieved successfully!",
      data: result,
    });

  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


export const adminController = {
  getAllUsers,
  updateUserRole,
  blockUser,
  unblockUser,
  getAdminStats,
};
