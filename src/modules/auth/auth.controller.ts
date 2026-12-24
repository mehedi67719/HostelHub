import { Request, Response } from "express";
import { z } from "zod";
import config from "../../config/inex";
import { authService } from "./auth.service";

const REFRESH_COOKIE_NAME = "hostelhub_refresh_token";

const getRefreshCookieOptions = () => {
  const isProd = config.node_env === "production";
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: (isProd ? "none" : "lax") as "none" | "lax",
    path: "/",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  };
};

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(1, "Password is required."),
});

const googleLoginSchema = z.object({
  credential: z.string().min(1, "Google credential is required."),
});

const loginUser = async (req: Request, res: Response) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: parsed.error.issues[0]?.message || "Invalid input!",
      });
    }

    const result = await authService.loginUserIntoDb(parsed.data);

    res.cookie(
      REFRESH_COOKIE_NAME,
      result.refreshToken,
      getRefreshCookieOptions()
    );

    return res.status(200).json({
      success: true,
      message: "User login successfully",
      data: {
        accessToken: result.accessToken,
        user: result.user,
      },
    });
  } catch (err: any) {
    const message = err?.message || "Login failed!";
    const status = message.toLowerCase().includes("blocked") ? 403 : 401;
    return res.status(status).json({
      success: false,
      message,
    });
  }
};



const googleLogin = async (req: Request, res: Response) => {
  try {
    const parsed = googleLoginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: parsed.error.issues[0]?.message || "Invalid Google credential!",
      });
    }

    const result = await authService.googleLoginIntoDb(parsed.data.credential);

    res.cookie(
      REFRESH_COOKIE_NAME,
      result.refreshToken,
      getRefreshCookieOptions()
    );

    return res.status(200).json({
      success: true,
      message: "Google login successfully",
      data: {
        accessToken: result.accessToken,
        user: result.user,
      },
    });
  } catch (err: any) {
    const message = err?.message || "Google login failed!";
    const status = message.toLowerCase().includes("blocked") ? 403 : 401;
    return res.status(status).json({
      success: false,
      message,
    });
  }
};


const refreshToken = async (req: Request, res: Response) => {
  try {
    const incomingToken = req.cookies?.[REFRESH_COOKIE_NAME];

    if (!incomingToken) {
      return res.status(401).json({
        success: false,
        message: "Refresh token missing!",
      });
    }

    const result = await authService.refreshAccessToken(incomingToken);

    res.cookie(
      REFRESH_COOKIE_NAME,
      result.refreshToken,
      getRefreshCookieOptions()
    );

    return res.status(200).json({
      success: true,
      message: "Token refreshed successfully!",
      data: {
        accessToken: result.accessToken,
        user: result.user,
      },
    });
  } catch (err: any) {
    res.clearCookie(REFRESH_COOKIE_NAME, {
      httpOnly: true,
      secure: config.node_env === "production",
      sameSite: (config.node_env === "production" ? "none" : "lax") as
        | "none"
        | "lax",
      path: "/",
    });
    const message = err?.message || "Invalid or expired refresh token!";
    const status = message.toLowerCase().includes("blocked") ? 403 : 401;
    return res.status(status).json({
      success: false,
      message,
    });
  }
};


const logoutUser = async (req: Request, res: Response) => {
  try {
    const incomingToken = req.cookies?.[REFRESH_COOKIE_NAME];
    await authService.logoutUserFromDb(incomingToken);

    res.clearCookie(REFRESH_COOKIE_NAME, {
      httpOnly: true,
      secure: config.node_env === "production",
      sameSite: (config.node_env === "production" ? "none" : "lax") as
        | "none"
        | "lax",
      path: "/",
    });

    return res.status(200).json({
      success: true,
      message: "Logged out successfully!",
    });
  } catch (err: any) {
    return res.status(500).json({
      success: false,
      message: err?.message || "Logout failed!",
    });
  }
};



const User = async (req: Request, res: Response) => {
  try {
    const result = req.user;

    res.status(200).json({
      success: true,
      message: "User data fetched successfully!",
      data: result,
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Data could not be fetched!",
    });
  }
};

export const authController = {
  loginUser,
  googleLogin,
  refreshToken,
  logoutUser,
  User,
};