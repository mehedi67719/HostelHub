declare const getApplicationsFromDB: (managerId: string) => Promise<any[]>;
declare const approveApplicationIntoDB: (id: string, managerId: string) => Promise<any>;
declare const rejectApplicationIntoDB: (id: string, managerId: string) => Promise<any>;
declare const completeApplicationIntoDB: (id: string, managerId: string) => Promise<any>;
export declare const applicationService: {
    getApplicationsFromDB: typeof getApplicationsFromDB;
    approveApplicationIntoDB: typeof approveApplicationIntoDB;
    rejectApplicationIntoDB: typeof rejectApplicationIntoDB;
    completeApplicationIntoDB: typeof completeApplicationIntoDB;
};
export {};
//# sourceMappingURL=application.service.d.ts.map