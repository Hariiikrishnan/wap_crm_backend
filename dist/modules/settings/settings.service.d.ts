export declare class SettingsService {
    static getSettings(organizationId: string): Promise<{
        id: string;
        organizationId: string;
        createdAt: Date;
        updatedAt: Date;
        value: import("@prisma/client/runtime/library").JsonValue;
        key: string;
    }[]>;
    static updateSetting(organizationId: string, key: string, value: any): Promise<{
        id: string;
        organizationId: string;
        createdAt: Date;
        updatedAt: Date;
        value: import("@prisma/client/runtime/library").JsonValue;
        key: string;
    }>;
}
