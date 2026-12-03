'use client';

import { useCallback } from 'react';
import { useChat } from './useChat';
import { useSiteConfig } from './useSiteConfig';
import { detectIntent, type Intent } from '@/lib/chat-intents';
import { searchKnowledgeBase } from '@/lib/chat-knowledge';
import { COMPANY_INFO, QUICK_SUGGESTIONS, BOT_NAME } from '@/lib/chat-data';
import type { ChatMessage, QuickReply } from '@/types/chat';

let msgCounter = 0;
function genId() { return `msg-${++msgCounter}-${Date.now()}`; }
function now() { return new Date().toISOString(); }

function buildMessage(
  text: string,
  quickReplies?: QuickReply[],
  extra?: Partial<ChatMessage>,
): ChatMessage {
  return {
    id: genId(),
    conversationId: 'pending',
    sender: 'bot',
    type: 'text',
    text,
    quickReplies,
    createdAt: now(),
    ...extra,
  };
}

const DEFAULT_SUGGESTIONS: QuickReply[] = QUICK_SUGGESTIONS.map((s) => ({
  label: s.label,
  payload: s.payload,
}));

const PART_SEARCH_REPLIES: QuickReply[] = [
  { label: '🔍 Search by NSN', payload: 'I want to search by NSN' },
  { label: '🔍 Search by Part Number', payload: 'I want to search by part number' },
  { label: '📋 Browse Products', payload: 'Show me the product range' },
];

export function useChatBot() {
  const { addMessage, setTyping, setConversation, messages } = useChat();
  const { config } = useSiteConfig();

  const getBotName = useCallback(() => {
    return config?.chat?.botName || BOT_NAME;
  }, [config]);

  const processUserMessage = useCallback(async (text: string, pageUrl?: string, pageTitle?: string) => {
    const { intent, confidence } = detectIntent(text);

    setTyping(true);

    await new Promise((r) => setTimeout(r, 600 + Math.random() * 400));

    let reply: ChatMessage;

    // First, check knowledge base
    const kbMatch = searchKnowledgeBase(text);
    if (kbMatch && intent === 'unknown') {
      reply = buildMessage(kbMatch.answer, [
        { label: '👍 That helps!', payload: 'thanks' },
        { label: '❓ Ask something else', payload: 'help' },
      ]);
      addMessage(reply);
      setTyping(false);
      return reply;
    }

    // Intent-based responses
    switch (intent) {
      case 'greeting':
        reply = buildMessage(
          `Hello! 👋 Welcome to **${COMPANY_INFO.name}**. I'm ${getBotName()}, your AI assistant. How can I help you today?`,
          DEFAULT_SUGGESTIONS,
        );
        break;

      case 'part_search_nsn':
      case 'part_search_partno':
      case 'part_search_cage':
      case 'part_search_general':
        reply = buildMessage(
          `I can help you find parts! You can search by:\n\n` +
          `🔹 **NSN** (National Stock Number)\n` +
          `🔹 **Part Number**\n` +
          `🔹 **CAGE Code**\n` +
          `🔹 **Manufacturer**\n\n` +
          `Try using the search bar at the top of the page, or visit our **products** at [/products](/products).`,
          PART_SEARCH_REPLIES,
        );
        break;

      case 'rfq_help':
        reply = buildMessage(
          `📋 **Request for Quote (RFQ) Process:**\n\n` +
          `1️⃣ Find your part in our [products](/products)\n` +
          `2️⃣ Click "Request Quote" on the part page\n` +
          `3️⃣ Fill in quantity, destination, and application details\n` +
          `4️⃣ Review availability, pricing, lead time, and documentation in the quote\n\n` +
          `👉 [Start an RFQ Now](/rfq)\n\n` +
          `Or you can email us directly at sales@aeroturbinespare.com`,
          [
            { label: '📝 Start RFQ', payload: 'I want to start an RFQ' },
            { label: '📞 Call Us', payload: 'What is your phone number?' },
            { label: '⏱️ Urgent RFQ', payload: 'I need an urgent quote' },
          ],
        );
        break;

      case 'rfq_start':
        reply = buildMessage(
          `Great! Let's get you started with a quote.\n\n` +
          `👉 [Click here to submit an RFQ](/rfq)\n\n` +
          `You can also email your requirements to **sales@aeroturbinespare.com**.`,
          [
            { label: '🚀 Go to RFQ Page', payload: 'Open RFQ page' },
          ],
        );
        break;

      case 'company_info':
        reply = buildMessage(
          `**${COMPANY_INFO.name}** provides a product range for gas turbine and aerospace parts sourcing.\n\n` +
          `Browse by platform, component category, or part reference. Submit an RFQ to confirm details for a specific requirement.`,
          [
            { label: '📍 Location', payload: 'Where are you located?' },
            { label: '📋 Request a Quote', payload: 'How do I request a quote?' },
          ],
        );
        break;

      case 'contact_info':
        reply = buildMessage(
          `📧 **RFQ:** sales@aeroturbinespare.com\n` +
          `📧 **General:** contact@aeroturbinespare.com\n\n` +
          `📍 **Address:** ${COMPANY_INFO.address}`,
          [
            { label: '📝 Submit RFQ', payload: 'How do I request a quote?' },
          ],
        );
        break;

      case 'certifications':
        reply = buildMessage(
          `Certification and documentation requirements can vary by part and sourcing option. Request current certificates, their scope, and any part-specific records before placing an order.\n\n` +
          `[Review part fitment and documentation guidance](/quality)`,
          [
            { label: '🔍 View Guidance', payload: 'Show quality page' },
            { label: '📋 Submit RFQ', payload: 'How do I request a quote?' },
          ],
        );
        break;

      case 'urgent_help':
        reply = buildMessage(
          `For an urgent requirement, submit an RFQ with the part number, equipment model, quantity, and needed-by date. Response and sourcing timelines depend on the requirement.\n\n` +
          `👉 [Submit an RFQ](/rfq?urgency=urgent)`,
          [
            { label: '🚀 Urgent RFQ', payload: 'Submit urgent RFQ' },
          ],
        );
        break;

      case 'blog_help':
        reply = buildMessage(
          `📖 **Check out our blog!**\n\n` +
          `We share aerospace insights, MRO guides, industry news, and more.\n\n` +
          `👉 [Visit our Blog](/blog)`,
          [
            { label: '📖 Open Blog', payload: 'Open blog page' },
            { label: '🔍 Search Parts', payload: 'I need to find a part' },
          ],
        );
        break;

      case 'quality_info':
        reply = buildMessage(
          `**Part fitment and documentation**\n\n` +
          `State any inspection, certification, or traceability requirements in your RFQ and confirm what supporting documentation is available for the specific part.\n\n` +
          `👉 [Review sourcing guidance](/quality)`,
          [
            { label: '🔍 View Guidance', payload: 'Open quality page' },
            { label: '📄 Request Details', payload: 'What documents are available for a part?' },
          ],
        );
        break;

      case 'pricing_info':
        reply = buildMessage(
          `Pricing depends on the specific part and quantity. Include the part number, equipment model, and application details in your request.\n\n` +
          `To get an accurate quote:\n\n` +
          `1️⃣ Find your part in our [products](/products)\n` +
          `2️⃣ Click "Request Quote"\n` +
          `3️⃣ Review the quote details before ordering\n\n` +
          `👉 [Submit an RFQ](/rfq) for a personalized quote.`,
          [
            { label: '📝 Get Quote', payload: 'How do I request a quote?' },
            { label: '🔍 Search Parts', payload: 'I need to find a part' },
          ],
        );
        break;

      case 'thank_you':
        reply = buildMessage(
          `You're welcome! 😊 Is there anything else I can help you with?`,
          DEFAULT_SUGGESTIONS,
        );
        break;

      case 'human_handoff':
        reply = buildMessage(
          `I'll connect you with our team. In the meantime, you can:\n\n` +
          `📧 **Email us:** contact@aeroturbinespare.com\n\n` +
          `Submit an RFQ with your part and application details for review.`,
          [
            { label: '📧 Send Email', payload: 'Send email' },
            { label: '📝 Submit RFQ', payload: 'How do I request a quote?' },
          ],
        );
        break;

      default:
        if (kbMatch) {
          reply = buildMessage(kbMatch.answer, [
            { label: '👍 Thanks!', payload: 'thanks' },
            { label: '❓ Something else', payload: 'help' },
          ]);
        } else {
          reply = buildMessage(
            `I'm not sure I understand. Let me connect you with our team, or you can try one of these options:\n\n` +
            `📧 **Email us:** contact@aeroturbinespare.com\n`,
            DEFAULT_SUGGESTIONS,
          );
        }
        break;
    }

    addMessage(reply);
    setTyping(false);
    return reply;
  }, [addMessage, setTyping, getBotName]);

  const sendWelcomeMessage = useCallback(() => {
    const welcome = buildMessage(
      `Hello! 👋 Welcome to **${COMPANY_INFO.name}**. I'm ${getBotName()}, your AI assistant. How can I help you today?`,
      DEFAULT_SUGGESTIONS,
    );
    addMessage(welcome);
    return welcome;
  }, [addMessage, getBotName]);

  return { processUserMessage, sendWelcomeMessage };
}
