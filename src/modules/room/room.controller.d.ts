import { Request, Response } from "express";
declare const postRoom: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
declare const updateRoom: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
declare const deleteRoom: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
declare const getAllRoom: (req: Request, res: Response) => Promise<void>;
declare const getSingleRoom: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const roomController: {
    postRoom: typeof postRoom;
    updateRoom: typeof updateRoom;
    deleteRoom: typeof deleteRoom;
    getAllRoom: typeof getAllRoom;
    getSingleRoom: typeof getSingleRoom;
};
export {};
//# sourceMappingURL=room.controller.d.ts.map