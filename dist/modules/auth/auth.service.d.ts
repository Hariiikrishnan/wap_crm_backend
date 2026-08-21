export declare class AuthService {
    static registerBusiness(data: any): Promise<{
        user: {
            id: string;
            email: string;
            firstName: string;
            lastName: string;
        };
        organization: {
            industry: string | null;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
            name: string;
            address: string | null;
            timezone: string;
            logoUrl: string | null;
        };
        tokens: {
            accessToken: string;
            refreshToken: string;
        };
    }>;
    static login(data: any): Promise<{
        user: {
            id: string;
            email: string;
            firstName: string;
            lastName: string;
            role: string;
        };
        organization: {
            industry: string | null;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
            name: string;
            address: string | null;
            timezone: string;
            logoUrl: string | null;
        };
        tokens: {
            accessToken: string;
            refreshToken: string;
        };
    }>;
    static refreshToken(refreshToken: string): Promise<{
        accessToken: string;
        refreshToken: string;
    }>;
}
