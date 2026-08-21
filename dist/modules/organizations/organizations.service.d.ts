export declare class OrganizationsService {
    static getOrganization(id: string): Promise<{
        settings: {
            id: string;
            organizationId: string;
            createdAt: Date;
            updatedAt: Date;
            value: import("@prisma/client/runtime/library").JsonValue;
            key: string;
        }[];
        subscriptions: {
            id: string;
            organizationId: string;
            createdAt: Date;
            updatedAt: Date;
            status: string;
            plan: string;
            billingCycle: string;
            renewalDate: Date;
            razorpaySubId: string | null;
        }[];
    } & {
        industry: string | null;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        name: string;
        address: string | null;
        timezone: string;
        logoUrl: string | null;
    }>;
    static updateOrganization(id: string, data: any): Promise<{
        industry: string | null;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        name: string;
        address: string | null;
        timezone: string;
        logoUrl: string | null;
    }>;
}
