export declare class BillingService {
    static getSubscription(organizationId: string): Promise<{
        invoices: {
            id: string;
            status: string;
            subscriptionId: string;
            amount: number;
            issuedAt: Date;
            paidAt: Date | null;
            razorpayInvId: string | null;
        }[];
    } & {
        id: string;
        organizationId: string;
        createdAt: Date;
        updatedAt: Date;
        status: string;
        plan: string;
        billingCycle: string;
        renewalDate: Date;
        razorpaySubId: string | null;
    }>;
    static createSubscription(organizationId: string, planId: string, customerId: string): Promise<{
        id: string;
        organizationId: string;
        createdAt: Date;
        updatedAt: Date;
        status: string;
        plan: string;
        billingCycle: string;
        renewalDate: Date;
        razorpaySubId: string | null;
    }>;
    static cancelSubscription(organizationId: string, subscriptionId: string): Promise<{
        id: string;
        organizationId: string;
        createdAt: Date;
        updatedAt: Date;
        status: string;
        plan: string;
        billingCycle: string;
        renewalDate: Date;
        razorpaySubId: string | null;
    }>;
}
