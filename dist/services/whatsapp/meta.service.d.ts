export declare class MetaWhatsAppService {
    private static getHeaders;
    static sendMessage(phoneNumberId: string, to: string, message: string, systemToken?: string): Promise<any>;
    static sendTemplate(phoneNumberId: string, to: string, templateName: string, languageCode: string, components: any[], systemToken?: string): Promise<any>;
}
