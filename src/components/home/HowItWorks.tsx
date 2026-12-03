import { Search, FileText, CheckCircle, Package } from 'lucide-react';

const STEPS = [
  {
    icon: Search,
    step: '01',
    title: 'Search or Submit RFQ',
    desc: 'Search by part number or share the turbine model, quantity, and application details.',
  },
  {
    icon: FileText,
    step: '02',
    title: 'Review Quote Details',
    desc: 'Confirm current pricing, availability, lead time, and documentation for the specific requirement.',
  },
  {
    icon: CheckCircle,
    step: '03',
    title: 'Review & Accept',
    desc: 'Check fitment, supporting documents, shipping details, and terms before ordering.',
  },
  {
    icon: Package,
    step: '04',
    title: 'Confirm Delivery Options',
    desc: 'Provide your destination to review shipping options for the order.',
  },
];

export default function HowItWorks() {
  return (
    <section className="py-20 bg-bg">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-14">
          <div className="inline-flex items-center gap-2 text-brand text-sm font-semibold uppercase tracking-wider mb-3">
            <span className="w-6 h-px bg-brand" /> Simple Process <span className="w-6 h-px bg-brand" />
          </div>
          <p className="text-3xl lg:text-4xl font-bold text-text">How It Works</p>
          <p className="text-text-muted mt-3 max-w-2xl mx-auto">
            Share a clear part requirement, review the quote details, and confirm the order information before purchase.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {STEPS.map(({ icon: Icon, step, title, desc }, i) => (
            <div key={step} className="relative">
              {i < STEPS.length - 1 && (
                <div className="hidden lg:block absolute top-8 left-[calc(100%-24px)] w-12 h-px bg-silver-dark z-0" />
              )}
              <div className="relative bg-white rounded-2xl p-6 border border-silver hover:shadow-lg hover:-translate-y-1 hover:border-orange/30 transition-all duration-300 card-lift">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-orange/10 flex items-center justify-center flex-shrink-0 group-hover:bg-orange transition-colors duration-300">
                    <Icon className="w-5.5 h-5.5 text-orange" />
                  </div>
                  <span className="text-4xl font-black text-[#6B7280] leading-none">{step}</span>
                </div>
                <h3 className="font-bold text-text mt-4 mb-2">{title}</h3>
                <p className="text-sm text-text-muted leading-relaxed">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
