"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AiCreditsService = void 0;
const axios_1 = __importDefault(require("axios"));
class AiCreditsService {
    static getHeaders() {
        const apiKey = process.env.AICREDITS_API_KEY;
        if (!apiKey) {
            throw new Error('AICREDITS_API_KEY is not configured');
        }
        return {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
        };
    }
    static async qualifyLeadAndGenerateReply(leadData, conversationHistory) {
        try {
            const response = await axios_1.default.post('https://api.aicredits.in/v1/chat/completions', {
                model: 'gpt-4o-mini',
                messages: [
                    {
                        role: 'system',
                        content: `You are an expert AI Sales Assistant. Your goal is to qualify a lead by asking a series of conversational questions over WhatsApp.
You must find out: 
1. Requirement (What do they need?)
2. Budget (What is their budget range?)
3. Purchase Timeline (When are they looking to buy?)
4. Interest Level (High, Medium, Low)

Lead Profile:
${JSON.stringify(leadData)}

Instructions:
1. Examine the conversation history.
2. If any of the 4 qualification criteria are missing, generate a polite, short conversational message asking for ONE piece of missing info.
3. If all criteria are met, classify the lead as HOT, WARM, or COLD.
   - HOT: Budget is sufficient, Timeline is fast, Interest is high.
   - WARM: Interest is there but budget/timeline is moderate.
   - COLD: Low interest or budget misfit.
4. Return a JSON object with this exact structure:
{
  "nextMessageToUser": "The message to send to the user, or null if fully qualified and closed.",
  "qualificationStatus": "Needs_More_Info" | "HOT" | "WARM" | "COLD",
  "extractedData": {
    "Requirement": "string or null",
    "Budget": "string or null",
    "Purchase Timeline": "string or null",
    "Interest Level": "string or null"
  },
  "recommendation": "string explaining why we should call or not"
}`
                    },
                    {
                        role: 'user',
                        content: `History:\n${JSON.stringify(conversationHistory)}`
                    }
                ],
                response_format: { type: 'json_object' }
            }, { headers: this.getHeaders() });
            const content = response.data.choices[0].message.content;
            return JSON.parse(content);
        }
        catch (error) {
            console.error('Error generating lead qualification:', error);
            throw error;
        }
    }
    static async summarizeConversation(conversationHistory) {
        try {
            const response = await axios_1.default.post('https://api.aicredits.in/v1/chat/completions', {
                model: 'gpt-4o-mini',
                messages: [
                    {
                        role: 'system',
                        content: 'Summarize the following WhatsApp conversation between a business and a lead. Provide a short 3-sentence summary.',
                    },
                    {
                        role: 'user',
                        content: JSON.stringify(conversationHistory),
                    },
                ],
            }, { headers: this.getHeaders() });
            return response.data.choices[0].message.content;
        }
        catch (error) {
            console.error('Error summarizing conversation:', error);
            throw error;
        }
    }
}
exports.AiCreditsService = AiCreditsService;
//# sourceMappingURL=aicredits.service.js.map