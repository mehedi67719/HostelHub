import { Request, Response } from "express";
import { z } from "zod";
import { paymentService } from "./payment.service";

const checkoutSchema = z.object({
  bookingId: z
    .union([z.string().min(1), z.number().int().positive()])
    .transform(String),
});

const createCheckoutSession = async (req: Request, res: Response) => {
  try {
    const user = req.user;
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized access!",
      });
    }

    const parsed = checkoutSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: parsed.error.issues[0]?.message || "Booking ID is required!",
      });
    }

    const result = await paymentService.createCheckoutSession(
      String(user.id),
      parsed.data.bookingId
    );

    return res.status(200).json({
      success: true,
      message: "Stripe checkout session created successfully!",
      data: result,
    });
  } catch (error: any) {
    return res.status(400).json({
      success: false,
      message: error.message || "Failed to create checkout session!",
    });
  }
};

const webhookHandler = async (req: Request, res: Response) => {
  try {
    const signature = req.headers["stripe-signature"];
    if (!signature || typeof signature !== "string") {
      return res.status(400).json({
        success: false,
        message: "Missing Stripe signature header!",
      });
    }

    const result = await paymentService.handleWebhookEvent(
      req.body as Buffer,
      signature
    );

    return res.status(200).json(result);
  } catch (error: any) {
    return res.status(400).json({
      success: false,
      message: error.message || "Webhook verification failed!",
    });
  }
};

const verifySession = async (req: Request, res: Response) => {
  try {
    const user = req.user;
    const { sessionId } = req.params;

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized access!",
      });
    }

    if (typeof sessionId !== "string" || !sessionId.trim()) {
      return res.status(400).json({
        success: false,
        message: "Invalid session ID!",
      });
    }

    const result = await paymentService.verifyCheckoutSession(
      String(user.id),
      sessionId
    );

    return res.status(200).json({
      success: true,
      message: "Payment session verified!",
      data: result,
    });
  } catch (error: any) {
    return res.status(400).json({
      success: false,
      message: error.message || "Failed to verify payment session!",
    });
  }
};

const getMyPayments = async (req: Request, res: Response) => {
  try {
    const user = req.user;
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized access!",
      });
    }

    const result = await paymentService.getMyPaymentsFromDB(String(user.id));

    return res.status(200).json({
      success: true,
      message: "My payments retrieved successfully!",
      data: result,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch payments!",
    });
  }
};

const getAllPayments = async (_req: Request, res: Response) => {
  try {
    const result = await paymentService.getAllPaymentsFromDB();

    return res.status(200).json({
      success: true,
      message: "All payments retrieved successfully!",
      data: result,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch payments!",
    });
  }
};

export const paymentController = {
  createCheckoutSession,
  webhookHandler,
  verifySession,
  getMyPayments,
  getAllPayments,
};
