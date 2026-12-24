interface RoomData {
    hostelId: string;
    roomNumber: string;
    capacity: number;
}
interface UpdateRoomData {
    roomNumber?: string;
    capacity?: number;
}
declare const postRoomIntoDB: (data: RoomData, managerId: string) => Promise<any>;
declare const updateRoomIntoDB: (id: string, managerId: string, data: UpdateRoomData) => Promise<any>;
declare const deleteRoomFromDB: (id: string, managerId: string) => Promise<any>;
declare const getAllRoomFromDB: () => Promise<any[]>;
declare const getSingleRoomFromDB: (id: string) => Promise<any>;
export declare const roomService: {
    postRoomIntoDB: typeof postRoomIntoDB;
    updateRoomIntoDB: typeof updateRoomIntoDB;
    deleteRoomFromDB: typeof deleteRoomFromDB;
    getAllRoomFromDB: typeof getAllRoomFromDB;
    getSingleRoomFromDB: typeof getSingleRoomFromDB;
};
export {};
//# sourceMappingURL=room.service.d.ts.map