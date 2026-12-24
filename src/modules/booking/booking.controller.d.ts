import { Request, Response } from "express";
declare const postBooking: (req: Request, res: Response) => Promise<Response<any, Record<string, any>>>;
declare const getMyBookings: (req: Request, res: Response) => Promise<Response<any, Record<string, any>>>;
declare const cancelBooking: (req: Request, res: Response) => Promise<Response<any, Record<string, any>>>;
export declare const bookingController: {
    postBooking: typeof postBooking;
    getMyBookings: typeof getMyBookings;
    cancelBooking: typeof cancelBooking;
};
export {};
//# sourceMappingURL=booking.controller.d.ts.map