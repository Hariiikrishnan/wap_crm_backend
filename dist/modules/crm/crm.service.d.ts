export declare class CrmService {
    static addNote(organizationId: string, userId: string, data: any): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        leadId: string;
        userId: string;
        content: string;
    }>;
    static addCallLog(organizationId: string, userId: string, data: any): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        leadId: string;
        userId: string;
        callDate: Date;
        duration: number | null;
        outcome: string;
        remarks: string | null;
    }>;
    static createFollowUp(organizationId: string, userId: string, data: any): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        notes: string | null;
        leadId: string;
        status: string;
        userId: string;
        dueDate: Date;
        taskType: string;
    }>;
    static updateFollowUp(organizationId: string, followUpId: string, data: any): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        notes: string | null;
        leadId: string;
        status: string;
        userId: string;
        dueDate: Date;
        taskType: string;
    }>;
    static listFollowUps(organizationId: string, userId?: string): Promise<({
        lead: {
            name: string;
            currentStatus: string;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        notes: string | null;
        leadId: string;
        status: string;
        userId: string;
        dueDate: Date;
        taskType: string;
    })[]>;
}
