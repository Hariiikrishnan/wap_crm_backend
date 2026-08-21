import dotenv from 'dotenv';
dotenv.config();

import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
import { QualificationService } from '../src/services/ai/qualification.service';

async function run() {
  try {
    console.log('🔗 Connecting to local database...');
    
    // Find the newest organization (the one the user just registered)
    let org = await prisma.organization.findFirst({
      orderBy: { createdAt: 'desc' }
    });

    if (!org) {
      org = await prisma.organization.create({
        data: { name: 'Test Org', timezone: 'UTC' }
      });
      console.log('✅ Created mock organization for testing.');
    }

    const testPhone = '15559998888';
    const whatsappPhoneId = 'MOCK_WHATSAPP_ID';
    
    console.log('\n=============================================');
    console.log('📲 SIMULATING FIRST INCOMING WHATSAPP MESSAGE');
    console.log('=============================================');
    const msg1 = 'Hi, I need a new CRM for my sales team.';
    console.log(`User  💬: "${msg1}"`);
    console.log('🤖 AI is thinking...');
    
    await QualificationService.handleIncomingMessage(org.id, testPhone, msg1, whatsappPhoneId);
    
    let lead = await prisma.lead.findFirst({ where: { phone: testPhone } });
    let dbQuals = await prisma.leadQualification.findMany({ where: { leadId: lead?.id } });
    
    console.log('\n📊 Current AI State:');
    console.log(`Status: ${lead?.qualificationStatus || 'Needs_More_Info'}`);
    console.log('Data Extracted:', dbQuals.map(q => `[${q.question}: ${q.answer}]`).join(', '));
    
    console.log('\n=============================================');
    console.log('📲 SIMULATING SECOND WHATSAPP MESSAGE (Answers)');
    console.log('=============================================');
    const msg2 = 'My budget is around $200 a month. We want to start next week and are very interested!';
    console.log(`User  💬: "${msg2}"`);
    console.log('🤖 AI is qualifying...');
    
    await QualificationService.handleIncomingMessage(org.id, testPhone, msg2, whatsappPhoneId);
    
    let updatedLead = await prisma.lead.findFirst({ where: { phone: testPhone } });
    let dbQuals2 = await prisma.leadQualification.findMany({ where: { leadId: updatedLead?.id } });
    
    console.log('\n🔥 FINAL QUALIFICATION RESULTS:');
    console.log(`Status: ${updatedLead?.qualificationStatus}`);
    console.log('Data Extracted:');
    dbQuals2.forEach(q => console.log(` - ${q.question}: ${q.answer}`));
    
    console.log('\n✅ Local AI Simulation Complete!');

  } catch (err) {
    console.error('Error during test:', err);
  } finally {
    process.exit(0);
  }
}

run();
