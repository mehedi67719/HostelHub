interface HostelData {
    managerId: string;
    name: string;
    location: string;
    description?: string;
}
declare const postHostelIntoDB: (data: HostelData) => Promise<any>;
declare const updateHostelIntoDB: (id: string, managerId: string, data: {
    name?: string;
    location?: string;
    description?: string;
}) => Promise<any>;
declare const deleteHostelFromDB: (id: string, managerId: string) => Promise<any>;
export interface HostelQueryParams {
    search?: string;
    location?: string;
    sortBy?: string;
    page?: number;
    limit?: number;
}
declare const getAllHostelFromDB: (params?: HostelQueryParams) => Promise<{
    rows: any[];
    meta: {
        page: number;
        limit: number;
        total: any;
        totalPages: number;
        locations: string[];
    };
} | {
    rows: any[];
    meta: null;
}>;
declare const getSingleHostelFromDB: (id: string) => Promise<any>;
export declare const hostelService: {
    postHostelIntoDB: typeof postHostelIntoDB;
    updateHostelIntoDB: typeof updateHostelIntoDB;
    deleteHostelFromDB: typeof deleteHostelFromDB;
    getAllHostelFromDB: typeof getAllHostelFromDB;
    getSingleHostelFromDB: typeof getSingleHostelFromDB;
};
export {};
//# sourceMappingURL=hostel.service.d.ts.map