'use client';

import { MessageCircle } from 'lucide-react';
import { useSiteConfig } from '@/hooks/useSiteConfig';

interface WhatsAppInquiryLinkProps {
  part?: string;
  label?: string;
  className?: string;
}

export default function WhatsAppInquiryLink({
  part,
  label = 'Ask our sourcing team on WhatsApp',
  className = '',
}: WhatsAppInquiryLinkProps) {
  const { config } = useSiteConfig();
  const number = config.chat?.whatsappNumber?.replace(/\D/g, '');
  const requestedPart = part?.trim().slice(0, 200);
  const message = requestedPart
    ? `Hello, I couldn't find "${requestedPart}" in the online product range. Please check sourcing options and confirm availability, lead time, and quote. Turbine model: ____; quantity: ____.`
    : 'Hello, I am looking for a hard-to-source gas turbine part. Please check sourcing options and confirm availability, lead time, and quote. Part number or description: ____; turbine model: ____; quantity: ____.';
  const href = number
    ? `https://wa.me/${number}?text=${encodeURIComponent(message)}`
    : '/contact';

  return (
    <a
      href={href}
      target={number ? '_blank' : undefined}
      rel={number ? 'noopener noreferrer' : undefined}
      className={className}
    >
      <MessageCircle className="w-4 h-4" />
      {label}
    </a>
  );
}
