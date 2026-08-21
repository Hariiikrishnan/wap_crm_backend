export declare class AnalyticsService {
    static getDashboardMetrics(organizationId: string): Promise<{
        totalLeads: number;
        qualifiedLeads: number;
        newLeads: number;
        hotLeads: number;
        conversionRate: string;
    }>;
    static getLeadSourceDistribution(organizationId: string): Promise<{
        source: string;
        count: number;
    }[]>;
    static getQualificationDistribution(organizationId: string): Promise<{
        status: string;
        count: number;
    }[]>;
    static getSalesPerformance(organizationId: string): Promise<{
        userId: string;
        name: string;
        activeLeads: number;
    }[]>;
    static getLeadTrafficTrends(organizationId: string): Promise<{
        month: string;
        leads: number;
        qualified: number;
    }[]>;
}
