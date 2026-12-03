import { SITE_URL } from '@/lib/constants';

export const COMPANY_INFO = {
  name: 'AeroTurbineSpare',
  phone: '',
  emails: {
    sales: 'sales@aeroturbinespare.com',
    contact: 'contact@aeroturbinespare.com',
  },
  address: '12436 FM 1960 Rd W Unit #1480, Houston, TX 77065, USA',
  website: SITE_URL,
};

export const QUICK_SUGGESTIONS = [
  { label: '🔍 Search Parts', payload: 'I need to find a part' },
  { label: '📋 Request Quote', payload: 'How do I request a quote?' },
  { label: '📞 Contact Info', payload: 'What is your phone number?' },
  { label: '📄 Documentation', payload: 'What documents are available for a part?' },
  { label: '🚚 Shipping Info', payload: 'Do you ship internationally?' },
  { label: '⚡ Urgent Requirement', payload: 'I have an urgent sourcing requirement' },
];

export const FAQ_RESPONSES: Record<string, { answer: string; category: string }> = {
  'how to request quote': {
    answer: 'Submit an RFQ with the part number, equipment model, quantity, destination, and application details. Availability, pricing, lead time, and documentation are confirmed during quote review.\n\nVisit /rfq to send your request.',
    category: 'rfq',
  },
  'shipping': {
    answer: 'Provide your destination with the RFQ so shipping options and any applicable export requirements can be reviewed for your request.',
    category: 'shipping',
  },
  'return policy': {
    answer: 'Review the terms for the order before purchase. Return options depend on the specific order; contact sales@aeroturbinespare.com with questions.',
    category: 'general',
  },
  'payment methods': {
    answer: 'Payment methods and terms are confirmed with the quote or order. Contact the sales team with questions about a specific requirement.',
    category: 'general',
  },
};

export const GREETING_MESSAGE = 'Hello! Welcome to AeroTurbineSpare. How can I help you today? You can ask about parts, quotes, and sourcing requirements.';
export const BOT_NAME = 'AeroBot';
