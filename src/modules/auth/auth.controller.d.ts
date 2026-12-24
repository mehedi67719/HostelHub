import { Request, Response } from "express";
declare const loginUser: (req: Request, res: Response) => Promise<Response<any, Record<string, any>>>;
declare const googleLogin: (req: Request, res: Response) => Promise<Response<any, Record<string, any>>>;
declare const refreshToken: (req: Request, res: Response) => Promise<Response<any, Record<string, any>>>;
declare const logoutUser: (req: Request, res: Response) => Promise<Response<any, Record<string, any>>>;
declare const User: (req: Request, res: Response) => Promise<void>;
export declare const authController: {
    loginUser: typeof loginUser;
    googleLogin: typeof googleLogin;
    refreshToken: typeof refreshToken;
    logoutUser: typeof logoutUser;
    User: typeof User;
};
export {};
//# sourceMappingURL=auth.controller.d.ts.map