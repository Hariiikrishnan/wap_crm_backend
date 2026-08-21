export declare class WebhooksService {
    static processMetaLead(organizationId: string, payload: any): Promise<{
        email: string | null;
        id: string;
        organizationId: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        name: string;
        leadScore: number;
        phone: string | null;
        company: string | null;
        leadSource: string;
        campaign: string | null;
        currentStatus: string;
        qualificationStatus: string | null;
        priority: string;
        createdById: string | null;
    }>;
    static processGoogleLead(organizationId: string, payload: any): Promise<{
        email: string | null;
        id: string;
        organizationId: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        name: string;
        leadScore: number;
        phone: string | null;
        company: string | null;
        leadSource: string;
        campaign: string | null;
        currentStatus: string;
        qualificationStatus: string | null;
        priority: string;
        createdById: string | null;
    }>;
    static verifyMetaSignature(payload: string, signature: string, appSecret: string): boolean;
}
