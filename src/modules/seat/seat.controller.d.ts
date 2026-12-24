import { Request, Response } from "express";
declare const postSeat: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
declare const getAllSeat: (req: Request, res: Response) => Promise<void>;
declare const updateSeat: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
declare const deleteSeat: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const seatController: {
    postSeat: typeof postSeat;
    getAllSeat: typeof getAllSeat;
    updateSeat: typeof updateSeat;
    deleteSeat: typeof deleteSeat;
};
export {};
//# sourceMappingURL=seat.controller.d.ts.map