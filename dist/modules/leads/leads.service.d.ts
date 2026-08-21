import { Prisma } from '@prisma/client';
export declare class LeadsService {
    static createLead(organizationId: string, createdById: string, data: any): Promise<{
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
    static listLeads(organizationId: string, query: any): Promise<{
        data: ({
            assignments: ({
                user: {
                    firstName: string;
                    lastName: string;
                    id: string;
                };
            } & {
                id: string;
                leadId: string;
                userId: string;
                assignedAt: Date;
                active: boolean;
            })[];
        } & {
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
        })[];
        total: number;
        page: number;
        limit: number;
    }>;
    static getLeadById(organizationId: string, leadId: string): Promise<{
        notes: ({
            user: {
                firstName: string;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
            leadId: string;
            userId: string;
            content: string;
        })[];
        assignments: ({
            user: {
                firstName: string;
                lastName: string;
                id: string;
            };
        } & {
            id: string;
            leadId: string;
            userId: string;
            assignedAt: Date;
            active: boolean;
        })[];
        timelines: {
            id: string;
            createdAt: Date;
            description: string | null;
            action: string;
            leadId: string;
        }[];
    } & {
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
    static updateLead(organizationId: string, leadId: string, data: any, userId: string): Promise<{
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
    static assignLead(organizationId: string, leadId: string, userId: string): Promise<{
        id: string;
        leadId: string;
        userId: string;
        assignedAt: Date;
        active: boolean;
    }>;
    static bulkUpdate(organizationId: string, leadIds: string[], data: any): Promise<Prisma.BatchPayload>;
    static deleteLead(organizationId: string, leadId: string): Promise<{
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
    static processCsvUpload(organizationId: string, createdById: string, fileBuffer: Buffer): Promise<unknown>;
    static getMessages(organizationId: string, leadId: string): Promise<{
        id: string;
        createdAt: Date;
        content: string;
        conversationId: string;
        sender: string;
        receiver: string;
        direction: string;
        messageType: string;
        deliveryStatus: string;
    }[]>;
    static sendMessage(organizationId: string, leadId: string, text: string, sender: string): Promise<{
        id: string;
        createdAt: Date;
        content: string;
        conversationId: string;
        sender: string;
        receiver: string;
        direction: string;
        messageType: string;
        deliveryStatus: string;
    }>;
}
