export declare class UsersService {
    static listUsers(organizationId: string): Promise<{
        firstName: string;
        lastName: string;
        email: string;
        id: string;
        createdAt: Date;
        role: {
            id: string;
            name: string;
        };
    }[]>;
    static inviteUser(organizationId: string, data: any): Promise<{
        firstName: string;
        email: string;
        id: string;
    }>;
    static updateUser(organizationId: string, userId: string, data: any): Promise<{
        firstName: string;
        lastName: string;
        email: string;
        id: string;
        role: {
            name: string;
        };
    }>;
    static deactivateUser(organizationId: string, userId: string): Promise<{
        firstName: string;
        lastName: string | null;
        email: string;
        id: string;
        organizationId: string;
        passwordHash: string;
        roleId: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
    }>;
}
