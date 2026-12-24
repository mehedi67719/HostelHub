import { Request, Response } from "express";
declare const getAllUsers: (req: Request, res: Response) => Promise<Response<any, Record<string, any>>>;
declare const updateUserRole: (req: Request, res: Response) => Promise<Response<any, Record<string, any>>>;
declare const blockUser: (req: Request, res: Response) => Promise<Response<any, Record<string, any>>>;
declare const unblockUser: (req: Request, res: Response) => Promise<Response<any, Record<string, any>>>;
declare const getAdminStats: (req: Request, res: Response) => Promise<Response<any, Record<string, any>>>;
export declare const adminController: {
    getAllUsers: typeof getAllUsers;
    updateUserRole: typeof updateUserRole;
    blockUser: typeof blockUser;
    unblockUser: typeof unblockUser;
    getAdminStats: typeof getAdminStats;
};
export {};
//# sourceMappingURL=admin.controller.d.ts.map