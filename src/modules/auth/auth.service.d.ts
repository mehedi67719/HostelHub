declare const revokeAllUserRefreshTokens: (userId: string) => Promise<void>;
declare const loginUserIntoDb: (payload: {
    email: string;
    password: string;
}) => Promise<{
    accessToken: never;
    refreshToken: never;
    user: any;
}>;
declare const googleLoginIntoDb: (credential: string) => Promise<{
    accessToken: never;
    refreshToken: never;
    user: any;
}>;
declare const refreshAccessToken: (incomingToken: string) => Promise<{
    accessToken: never;
    refreshToken: never;
    user: any;
}>;
declare const logoutUserFromDb: (incomingToken?: string) => Promise<void>;
export declare const authService: {
    loginUserIntoDb: typeof loginUserIntoDb;
    googleLoginIntoDb: typeof googleLoginIntoDb;
    refreshAccessToken: typeof refreshAccessToken;
    logoutUserFromDb: typeof logoutUserFromDb;
    revokeAllUserRefreshTokens: typeof revokeAllUserRefreshTokens;
};
export {};
//# sourceMappingURL=auth.service.d.ts.map