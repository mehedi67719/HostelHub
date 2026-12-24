import { Request, Response } from "express";
declare const createCheckoutSession: (req: Request, res: Response) => Promise<Response<any, Record<string, any>>>;
declare const webhookHandler: (req: Request, res: Response) => Promise<Response<any, Record<string, any>>>;
declare const verifySession: (req: Request, res: Response) => Promise<Response<any, Record<string, any>>>;
declare const getMyPayments: (req: Request, res: Response) => Promise<Response<any, Record<string, any>>>;
declare const getAllPayments: (_req: Request, res: Response) => Promise<Response<any, Record<string, any>>>;
export declare const paymentController: {
    createCheckoutSession: typeof createCheckoutSession;
    webhookHandler: typeof webhookHandler;
    verifySession: typeof verifySession;
    getMyPayments: typeof getMyPayments;
    getAllPayments: typeof getAllPayments;
};
export {};
//# sourceMappingURL=payment.controller.d.ts.map