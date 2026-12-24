interface SeatData {
    roomId: string;
    seatNumber: string;
    price: number;
}
interface UpdateSeatData {
    seatNumber?: string;
    price?: number;
    status?: string;
}
declare const postSeatIntoDB: (data: SeatData, managerId: string) => Promise<any>;
declare const getAllSeatFromDB: () => Promise<any[]>;
declare const updateSeatIntoDB: (id: string, managerId: string, data: UpdateSeatData) => Promise<any>;
declare const deleteSeatFromDB: (id: string, managerId: string) => Promise<any>;
export declare const seatService: {
    postSeatIntoDB: typeof postSeatIntoDB;
    getAllSeatFromDB: typeof getAllSeatFromDB;
    updateSeatIntoDB: typeof updateSeatIntoDB;
    deleteSeatFromDB: typeof deleteSeatFromDB;
};
export {};
//# sourceMappingURL=seat.service.d.ts.map