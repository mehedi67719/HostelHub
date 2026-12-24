declare const postBookingIntoDB: (studentId: string, seatId: string) => Promise<any>;
declare const getMyBookingsFromDB: (studentId: string) => Promise<any[]>;
declare const cancelBookingFromDB: (id: string, studentId: string) => Promise<any>;
export declare const bookingService: {
    postBookingIntoDB: typeof postBookingIntoDB;
    getMyBookingsFromDB: typeof getMyBookingsFromDB;
    cancelBookingFromDB: typeof cancelBookingFromDB;
};
export {};
//# sourceMappingURL=booking.service.d.ts.map