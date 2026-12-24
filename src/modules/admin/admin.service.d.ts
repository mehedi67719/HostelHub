declare const getAllUsersFromDB: () => Promise<any[]>;
declare const updateUserRoleIntoDB: (id: string, role: string) => Promise<any>;
declare const blockUserIntoDB: (id: string) => Promise<any>;
declare const unblockUserIntoDB: (id: string) => Promise<any>;
declare const getAdminStatsFromDB: () => Promise<any>;
export declare const adminService: {
    getAllUsersFromDB: typeof getAllUsersFromDB;
    updateUserRoleIntoDB: typeof updateUserRoleIntoDB;
    blockUserIntoDB: typeof blockUserIntoDB;
    unblockUserIntoDB: typeof unblockUserIntoDB;
    getAdminStatsFromDB: typeof getAdminStatsFromDB;
};
export {};
//# sourceMappingURL=admin.service.d.ts.map