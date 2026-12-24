
import { Request, Response } from "express";
import { applicationService } from "./application.service";



const getApplications = async (req: Request, res: Response) => {
  try {
    const user = req.user;

    if (!user || user.role !== "Manager") {
      return res.status(403).json({
        success: false,
        message: "Only managers can view applications!",
      });
    }

    const result = await applicationService.getApplicationsFromDB(
      String(user.id)
    );

    return res.status(200).json({
      success: true,
      message: "Applications retrieved successfully!",
      data: result,
    });

  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message || "Something went wrong!",
    });
  }
};



const approveApplication = async (req: Request, res: Response) => {
  try {
    const user = req.user;
    const { id } = req.params;

    if (!user || user.role !== "Manager") {
      return res.status(403).json({
        success: false,
        message: "Only managers can approve applications!",
      });
    }

    if (typeof id !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID!",
      });
    }

    const result = await applicationService.approveApplicationIntoDB(
      id,
      String(user.id)
    );

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Application not found or already processed!",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Application approved successfully!",
      data: result,
    });

  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message || "Something went wrong!",
    });
  }
};



const rejectApplication = async (req: Request, res: Response) => {
  try {
    const user = req.user;
    const { id } = req.params;

    if (!user || user.role !== "Manager") {
      return res.status(403).json({
        success: false,
        message: "Only managers can reject applications!",
      });
    }

    if (typeof id !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID!",
      });
    }

    const result = await applicationService.rejectApplicationIntoDB(
      id,
      String(user.id)
    );

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Application not found or already processed!",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Application rejected successfully!",
      data: result,
    });

  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message || "Something went wrong!",
    });
  }
};


const completeApplication = async (req: Request, res: Response) => {
  try {
    const user = req.user;
    const { id } = req.params;

    if (!user || user.role !== "Manager") {
      return res.status(403).json({
        success: false,
        message: "Only managers can complete applications!",
      });
    }

    if (typeof id !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID!",
      });
    }

    const result = await applicationService.completeApplicationIntoDB(
      id,
      String(user.id)
    );

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Application not found or not in Approved status!",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Application completed successfully!",
      data: result,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message || "Something went wrong!",
    });
  }
};


export const applicationController = {
  getApplications,
  approveApplication,
  rejectApplication,
  completeApplication,
};
