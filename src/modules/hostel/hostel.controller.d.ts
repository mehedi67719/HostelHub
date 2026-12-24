import { Request, Response } from "express";
declare const postHostel: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
declare const updateHostel: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
declare const deleteHostel: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
declare const getAllHostel: (req: Request, res: Response) => Promise<void>;
declare const getSingleHostel: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const hostelController: {
    postHostel: typeof postHostel;
    updateHostel: typeof updateHostel;
    deleteHostel: typeof deleteHostel;
    getAllHostel: typeof getAllHostel;
    getSingleHostel: typeof getSingleHostel;
};
export {};
//# sourceMappingURL=hostel.controller.d.ts.map