const { PrismaClient } = require('@prisma/client');
const axios = require('axios');
const prisma = new PrismaClient();

async function run() {
  const org = await prisma.organization.findFirst();
  if (!org) {
    console.log('No org found');
    return;
  }
  
  const payload = {
    full_name: "Test User Lead",
    email: "test_lead24@example.com",
    phone_number: "+918903541503", // This matches their own whatsapp number so it tests perfectly!
    company_name: "Demo Tester LLC",
    campaign_name: "Test Webhook Injection"
  };

  try {
    const res = await axios.post(`http://localhost:5000/api/v1/webhooks/meta/${org.id}`, payload);
    console.log("SUCCESSFULLY INJECTED LEAD! STATUS:", res.status);
  } catch (err) {
    console.error("FAILED TO INJECT", err.message);
  }
}

run();
