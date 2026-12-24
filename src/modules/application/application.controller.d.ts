import { Request, Response } from "express";
declare const getApplications: (req: Request, res: Response) => Promise<Response<any, Record<string, any>>>;
declare const approveApplication: (req: Request, res: Response) => Promise<Response<any, Record<string, any>>>;
declare const rejectApplication: (req: Request, res: Response) => Promise<Response<any, Record<string, any>>>;
declare const completeApplication: (req: Request, res: Response) => Promise<Response<any, Record<string, any>>>;
export declare const applicationController: {
    getApplications: typeof getApplications;
    approveApplication: typeof approveApplication;
    rejectApplication: typeof rejectApplication;
    completeApplication: typeof completeApplication;
};
export {};
//# sourceMappingURL=application.controller.d.ts.map