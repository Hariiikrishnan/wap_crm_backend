import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
import { AiCreditsService } from './aicredits.service';
import { whatsappQueue } from '../../queues/whatsapp.queue';
import { getIO } from '../../utils/socket';
import logger from '../../utils/logger';

export class QualificationService {
  static async handleIncomingMessage(organizationId: string, leadPhone: string, messageText: string, whatsappPhoneId: string) {
    logger.info(`Handling incoming message from ${leadPhone}`);
    
    // 1. Get or Create Lead
    let lead = await prisma.lead.findFirst({
      where: { organizationId, phone: leadPhone }
    });

    if (!lead) {
      lead = await prisma.lead.create({
        data: {
          organizationId,
          name: 'Unknown WhatsApp Lead',
          phone: leadPhone,
          leadSource: 'WhatsApp Inbound',
          currentStatus: 'New'
        }
      });
      await prisma.leadTimeline.create({
        data: { leadId: lead.id, action: 'Created', description: 'Lead auto-created from inbound WhatsApp.' }
      });
      try { getIO().to(`org-${organizationId}`).emit('new-lead', { source: 'WhatsApp', lead }); } catch (e) {}
    }

    // 2. Get or Create Conversation
    let convo = await prisma.conversation.findFirst({
      where: { organizationId, leadId: lead.id }
    });

    if (!convo) {
      convo = await prisma.conversation.create({
        data: { organizationId, leadId: lead.id, whatsappPhone: whatsappPhoneId }
      });
    }

    // 3. Save incoming user message
    await prisma.message.create({
      data: {
        conversationId: convo.id,
        sender: 'Lead',
        receiver: whatsappPhoneId,
        direction: 'Inbound',
        messageType: 'Text',
        content: messageText
      }
    });

    // Cancel Follow-Up Sequences (if user replied, the sequence stops - based on flowchart)
    await prisma.followUp.updateMany({
      where: { leadId: lead.id, status: 'Pending', taskType: 'WhatsApp_Sequence' },
      data: { status: 'Completed', notes: 'Lead replied, auto-sequence aborted.' }
    });
    
    // 4. If lead is already qualified, skip AI
    if (lead.qualificationStatus && ['HOT', 'WARM', 'COLD'].includes(lead.qualificationStatus)) {
      return; 
    }

    // 5. Gather History
    const history = await prisma.message.findMany({
      where: { conversationId: convo.id },
      orderBy: { createdAt: 'asc' },
      take: 20
    });

    const aiHistory = history.map(h => ({
      role: h.direction === 'Inbound' ? 'user' : 'assistant',
      content: h.content
    }));

    // 6. Call AI Engine for dynamic runtime decision
    const result = await AiCreditsService.qualifyLeadAndGenerateReply(lead, aiHistory);

    // 7. Extract Qualification Answers
    if (result.extractedData) {
      for (const [question, answer] of Object.entries(result.extractedData)) {
        if (answer) {
          const existingQual = await prisma.leadQualification.findFirst({
            where: { leadId: lead.id, question }
          });
          if (existingQual) {
            if (existingQual.answer !== answer) {
              await prisma.leadQualification.update({
                where: { id: existingQual.id },
                data: { answer: answer as string }
              });
            }
          } else {
            await prisma.leadQualification.create({
              data: { leadId: lead.id, question, answer: answer as string }
            });
          }
        }
      }
    }

    // 8. Update lead status if fully qualified
    if (result.qualificationStatus && result.qualificationStatus !== 'Needs_More_Info') {
      await prisma.lead.update({
        where: { id: lead.id },
        data: {
          qualificationStatus: result.qualificationStatus,
          currentStatus: 'Qualified'
        }
      });
      await prisma.leadTimeline.create({
         data: { leadId: lead.id, action: 'Qualified', description: `AI qualified lead as ${result.qualificationStatus}` }
      });
      try { getIO().to(`org-${organizationId}`).emit('lead-qualified', { leadId: lead.id, status: result.qualificationStatus }); } catch (e) {}

      if (result.qualificationStatus === 'COLD') {
          await prisma.leadTimeline.create({ data: { leadId: lead.id, action: 'Status Changed', description: `Marked as Unqualified by AI` } });
      }
    }

    // 9. Send response back to user
    if (result.nextMessageToUser) {
      await prisma.message.create({
        data: {
          conversationId: convo.id,
          sender: 'Bot',
          receiver: leadPhone,
          direction: 'Outbound',
          messageType: 'Text',
          content: result.nextMessageToUser
        }
      });

      await whatsappQueue.add('whatsapp-reply', {
        provider: 'meta',
        from: whatsappPhoneId,
        to: leadPhone,
        message: result.nextMessageToUser
      });
    }
  }

  static async initiateCallSilentSequence(organizationId: string, leadId: string) {
      // Background worker will schedule delays to trigger the Day 1, Day 2, Day 4, Day 6 Sequence
      // This is triggered manually by the sales team clicking "Call Silent" on the Dashboard
      await whatsappQueue.add('whatsapp-sequence', {
          organizationId,
          leadId,
          day: 1
      }, { delay: 1000 * 60 * 60 * 24 }); // 24 hours delay
  }
}
