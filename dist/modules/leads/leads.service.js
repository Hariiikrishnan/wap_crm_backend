"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LeadsService = void 0;
const server_1 = require("../../server");
class LeadsService {
    static async createLead(organizationId, createdById, data) {
        const lead = await server_1.prisma.lead.create({
            data: {
                ...data,
                organizationId,
                createdById,
            },
        });
        await server_1.prisma.leadTimeline.create({
            data: {
                leadId: lead.id,
                action: 'Created',
                description: `Lead created manually`,
            },
        });
        return lead;
    }
    static async listLeads(organizationId, query) {
        const { page = 1, limit = 50, search, status, source } = query;
        const skip = (Number(page) - 1) * Number(limit);
        const where = {
            organizationId,
            deletedAt: null,
            ...(status && { currentStatus: String(status) }),
            ...(source && { leadSource: String(source) }),
            ...(search && {
                OR: [
                    { name: { contains: String(search), mode: 'insensitive' } },
                    { email: { contains: String(search), mode: 'insensitive' } },
                    { phone: { contains: String(search), mode: 'insensitive' } },
                ],
            }),
        };
        const [data, total] = await Promise.all([
            server_1.prisma.lead.findMany({
                where,
                skip,
                take: Number(limit),
                orderBy: { createdAt: 'desc' },
                include: {
                    assignments: {
                        where: { active: true },
                        include: { user: { select: { id: true, firstName: true, lastName: true } } },
                    },
                },
            }),
            server_1.prisma.lead.count({ where }),
        ]);
        return { data, total, page: Number(page), limit: Number(limit) };
    }
    static async getLeadById(organizationId, leadId) {
        return server_1.prisma.lead.findFirst({
            where: { id: leadId, organizationId, deletedAt: null },
            include: {
                assignments: {
                    include: { user: { select: { id: true, firstName: true, lastName: true } } },
                },
                timelines: { orderBy: { createdAt: 'desc' } },
                notes: { orderBy: { createdAt: 'desc' }, include: { user: { select: { firstName: true } } } },
            },
        });
    }
    static async updateLead(organizationId, leadId, data, userId) {
        const lead = await server_1.prisma.lead.update({
            where: { id: leadId, organizationId },
            data,
        });
        if (data.currentStatus) {
            await server_1.prisma.leadTimeline.create({
                data: {
                    leadId,
                    action: 'Status Changed',
                    description: `Status changed to ${data.currentStatus}`,
                },
            });
            await server_1.prisma.leadStatusHistory.create({
                data: {
                    leadId,
                    toStatus: data.currentStatus,
                    changedBy: userId,
                },
            });
            // ============================================
            // MARKETING FLOW: "CALL SILENT" DRIP SEQUENCE
            // ============================================
            if (data.currentStatus === 'Call Silent' && lead.phone) {
                const { whatsappQueue } = require('../../queues/whatsapp.queue');
                const phone = lead.phone;
                // Day 1: Missed You Earlier (Scheduled for Demo: 10s from now)
                whatsappQueue.add('whatsapp-sequence-day1', { provider: 'meta', from: process.env.META_WHATSAPP_PHONE_ID || 'dummy', to: phone, message: "Hi there! We tried calling but missed you earlier. Is this a better time to chat?" }, { delay: 1000 * 10 } // 10 seconds for instant demo effect
                );
                // Day 2: Client Testimonial (Demo: 20s)
                whatsappQueue.add('whatsapp-sequence-day2', { provider: 'meta', from: process.env.META_WHATSAPP_PHONE_ID || 'dummy', to: phone, message: "See how a similar business increased sales by 40% using our CRM platform! [Link]" }, { delay: 1000 * 20 });
                // Day 4: Case Study (Demo: 30s)
                whatsappQueue.add('whatsapp-sequence-day4', { provider: 'meta', from: process.env.META_WHATSAPP_PHONE_ID || 'dummy', to: phone, message: "Our latest case study breaks down exact numbers of AI lead qualification. Have a look!" }, { delay: 1000 * 30 });
                // Day 6: Still Interested? (Demo: 40s)
                whatsappQueue.add('whatsapp-sequence-day6', { provider: 'meta', from: process.env.META_WHATSAPP_PHONE_ID || 'dummy', to: phone, message: "Are you still interested in upgrading your CRM? Reply YES and our team will reach out immediately." }, { delay: 1000 * 40 });
            }
        }
        return lead;
    }
    static async assignLead(organizationId, leadId, userId) {
        // Deactivate current active assignments
        await server_1.prisma.leadAssignment.updateMany({
            where: { leadId, active: true },
            data: { active: false },
        });
        const assignment = await server_1.prisma.leadAssignment.create({
            data: {
                leadId,
                userId,
            },
        });
        await server_1.prisma.leadTimeline.create({
            data: {
                leadId,
                action: 'Assigned',
                description: `Lead assigned to user ${userId}`,
            },
        });
        return assignment;
    }
    static async bulkUpdate(organizationId, leadIds, data) {
        return server_1.prisma.lead.updateMany({
            where: { id: { in: leadIds }, organizationId },
            data,
        });
    }
    static async deleteLead(organizationId, leadId) {
        return server_1.prisma.lead.update({
            where: { id: leadId, organizationId },
            data: { deletedAt: new Date() },
        });
    }
    static async processCsvUpload(organizationId, createdById, fileBuffer) {
        const csv = require('csv-parser');
        const { Readable } = require('stream');
        const results = [];
        const stream = Readable.from(fileBuffer);
        return new Promise((resolve, reject) => {
            stream
                .pipe(csv())
                .on('data', (data) => results.push(data))
                .on('end', async () => {
                try {
                    const leadsToInsert = results.map((row) => {
                        const name = row.name || row.Name || 'Unknown Lead';
                        const email = row.email || row.Email || null;
                        const phone = row['contact number'] || row['Contact Number'] || row.phone || row.Phone || null;
                        const leadSource = row['lead base'] || row['Lead Base'] || 'CSV Upload';
                        const typeStr = (row.type || row.Type || 'Cold').toLowerCase();
                        // Classification Logic based on "type"
                        let qualificationStatus = 'Cold';
                        let priority = 'Low';
                        let leadScore = 10;
                        if (typeStr.includes('hot')) {
                            qualificationStatus = 'Hot';
                            priority = 'High';
                            leadScore = 90;
                        }
                        else if (typeStr.includes('warm')) {
                            qualificationStatus = 'Warm';
                            priority = 'Medium';
                            leadScore = 50;
                        }
                        return {
                            organizationId,
                            createdById,
                            name,
                            email,
                            phone,
                            leadSource,
                            currentStatus: 'New',
                            qualificationStatus,
                            priority,
                            leadScore,
                        };
                    });
                    // Bulk insert
                    const created = await server_1.prisma.lead.createMany({
                        data: leadsToInsert,
                        skipDuplicates: true, // Optional: if you had a unique constraint
                    });
                    resolve({
                        processedCount: results.length,
                        insertedCount: created.count,
                    });
                }
                catch (error) {
                    reject(error);
                }
            })
                .on('error', (error) => {
                reject(error);
            });
        });
    }
    static async getMessages(organizationId, leadId) {
        const lead = await server_1.prisma.lead.findFirst({ where: { id: leadId, organizationId } });
        if (!lead)
            return [];
        const convo = await server_1.prisma.conversation.findFirst({
            where: { leadId },
            include: { messages: { orderBy: { createdAt: 'asc' } } }
        });
        return convo ? convo.messages : [];
    }
    static async sendMessage(organizationId, leadId, text, sender) {
        const lead = await server_1.prisma.lead.findFirst({ where: { id: leadId, organizationId } });
        if (!lead)
            throw new Error('Lead not found');
        let convo = await server_1.prisma.conversation.findFirst({ where: { leadId } });
        if (!convo) {
            convo = await server_1.prisma.conversation.create({
                data: {
                    leadId,
                    organizationId,
                    whatsappPhone: lead.phone || 'UNKNOWN' // Needed per schema
                }
            });
        }
        const msg = await server_1.prisma.message.create({
            data: {
                conversationId: convo.id,
                sender,
                receiver: lead.phone || 'UNKNOWN',
                direction: sender === 'agent' || sender === 'bot' ? 'Outbound' : 'Inbound',
                messageType: 'Text',
                content: text,
            }
        });
        if (sender === 'agent' && lead.phone) {
            const { whatsappQueue } = require('../../queues/whatsapp.queue');
            whatsappQueue.add('whatsapp-reply', {
                provider: 'meta',
                from: process.env.META_WHATSAPP_PHONE_ID || 'dummy',
                to: lead.phone,
                message: text
            });
        }
        return msg;
    }
}
exports.LeadsService = LeadsService;
//# sourceMappingURL=leads.service.js.map