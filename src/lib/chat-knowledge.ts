import type { KnowledgeBaseItem, KBCategory } from '@/types/chat';

const STORAGE_KEY = 'ats_knowledge_base';

const DEFAULT_KB: KnowledgeBaseItem[] = [
  {
    id: 'kb-1',
    category: 'rfq',
    question: 'How do I request a quote?',
    answer: 'Submit an RFQ with the part number, equipment model, quantity, destination, and application details. Availability, pricing, lead time, and documentation are confirmed during quote review.\n\nVisit /rfq to send your request.',
    keywords: ['quote', 'rfq', 'request', 'price', 'how to order', 'buy part'],
    priority: 10,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'kb-2',
    category: 'quality',
    question: 'Are you ISO certified?',
    answer: 'Please request current certification documents and their scope directly before relying on any certification claim. Documentation and inspection records vary by part and sourcing option.',
    keywords: ['iso', 'certified', 'as9120', 'quality', 'certification', 'standard'],
    priority: 8,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'kb-3',
    category: 'contact',
    question: 'What is your phone number and email?',
    answer: 'Email sales@aeroturbinespare.com or use the contact page for general inquiries. Include a part number and equipment details where relevant.',
    keywords: ['phone', 'email', 'contact', 'call', 'address', 'location', 'reach'],
    priority: 7,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'kb-4',
    category: 'shipping',
    question: 'Do you ship internationally?',
    answer: 'Provide your destination with the RFQ so shipping options and any applicable export requirements can be reviewed for your request.',
    keywords: ['shipping', 'international', 'delivery', 'ship', 'freight', 'global', 'worldwide'],
    priority: 6,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'kb-5',
    category: 'parts',
    question: 'What if my part is not listed in the product range?',
    answer: 'If a part is not listed, submit an RFQ with the part number, equipment model, quantity, and any alternate references. Sourcing depends on the specific requirement and availability.\n\nContact sales@aeroturbinespare.com or submit an RFQ at /rfq.',
    keywords: ['not found', 'not listed', 'missing', 'unavailable', 'can\'t find', 'search'],
    priority: 5,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'kb-6',
    category: 'general',
    question: 'What payment methods do you accept?',
    answer: 'Payment methods and terms are confirmed with the quote or order. Contact the sales team with questions about a specific requirement.',
    keywords: ['payment', 'pay', 'credit card', 'wire', 'net 30', 'invoice', 'method'],
    priority: 4,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'kb-7',
    category: 'general',
    question: 'What is your return policy?',
    answer: 'Review the terms for the order before purchase. Return options depend on the specific order; contact sales@aeroturbinespare.com with questions.',
    keywords: ['return', 'refund', 'guarantee', 'satisfaction', 'exchange', 'warranty'],
    priority: 3,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

const LEGACY_DEFAULT_ANSWERS: Record<string, string> = {
  'kb-1': 'You can submit a Request for Quote (RFQ) in 3 easy steps:\n\n1. **Browse our product range** to find the part you need\n2. Click "Request Quote" on the part page\n3. Fill in quantity, urgency, and shipping details\n\nVisit /rfq to start now. We guarantee a quote within **24 business hours**!',
  'kb-2': 'Yes! AeroTurbineSpare is **ISO 9001** and **AS9120B** certified. We maintain strict quality control with 100% inspection on every order and a zero-counterfeit policy. CAGE Code: 8ATR9.',
  'kb-3': 'You can reach us at:\n\n📧 **RFQ Email:** sales@aeroturbinespare.com\n📧 **General Inquiries:** contact@aeroturbinespare.com\n📧 **Quality:** support@aeroturbinespare.com\n\n📍 **Address:** 12436 FM 1960 Rd W Unit #1480, Houston, TX 77065, USA\n\nWe offer 24/7 support for AOG (Aircraft on Ground) emergencies.',
  'kb-4': 'Yes! We ship to **150+ countries worldwide**.\n\n- **Standard:** 5-10 business days\n- **Express:** 2-3 business days\n- **Urgent/AOG:** Same-day dispatch available\n\nWe partner with FedEx, DHL, and UPS for reliable global delivery.',
  'kb-5': 'If you don\'t find the part you need, don\'t worry! Submit an RFQ with your requirements and our team will source it for you. We have access to **5 Million+ parts** and a global network of 1,200+ OEM manufacturers and suppliers.\n\nContact us at sales@aeroturbinespare.com or submit an RFQ at /rfq.',
  'kb-6': 'We accept the following payment methods:\n\n- 💳 **Credit Card** (Visa, Mastercard, Amex)\n- 🏦 **Wire Transfer** (preferred for B2B)\n- 📄 **Net 30 Terms** (for qualified companies)\n- 📑 **Letter of Credit** (for large orders)',
  'kb-7': 'All parts come with our **100% satisfaction guarantee**. If a part does not meet specifications, please contact us within **14 days of delivery**. Conditions apply based on part condition (New, Used, Refurbished) and certification status.\n\nContact our quality team at support@aeroturbinespare.com for return authorization.',
};

export function getKnowledgeBase(): KnowledgeBaseItem[] {
  if (typeof window === 'undefined') return DEFAULT_KB;
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const items = JSON.parse(stored) as KnowledgeBaseItem[];
      const migrated = items.map((item) => {
        const defaultItem = DEFAULT_KB.find(
          (entry) => entry.id === item.id && entry.question === item.question,
        );
        if (defaultItem && item.answer === LEGACY_DEFAULT_ANSWERS[item.id]) {
          return { ...item, answer: defaultItem.answer, updatedAt: new Date().toISOString() };
        }
        return item;
      });
      if (migrated.some((item, index) => item.answer !== items[index].answer)) {
        saveKnowledgeBase(migrated);
      }
      return migrated;
    }
  } catch { /* ignore */ }
  return DEFAULT_KB;
}

export function saveKnowledgeBase(items: KnowledgeBaseItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch { /* ignore */ }
}

export function searchKnowledgeBase(query: string): KnowledgeBaseItem | null {
  const items = getKnowledgeBase().filter((i) => i.isActive);
  const lower = query.toLowerCase();

  let bestMatch: KnowledgeBaseItem | null = null;
  let bestScore = 0;

  for (const item of items) {
    let score = 0;

    const qScore = item.question.toLowerCase().includes(lower) ? 15 : 0;
    score += qScore;

    const questionWords = item.question.toLowerCase().split(/\s+/);
    const queryWords = lower.split(/\s+/);
    const wordMatches = queryWords.filter((w) => questionWords.some((qw) => qw.includes(w) || w.includes(qw))).length;
    score += wordMatches * 3;

    const kwMatches = item.keywords.filter((kw) => lower.includes(kw.toLowerCase())).length;
    score += kwMatches * 5;

    if (score > bestScore) {
      bestScore = score;
      bestMatch = item;
    }
  }

  return bestScore >= 5 ? bestMatch : null;
}
