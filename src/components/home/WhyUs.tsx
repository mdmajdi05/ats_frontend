import {
  ShieldCheck, Clock, Award, Truck, FileCheck,
  HeadphonesIcon, Search, Globe,
} from 'lucide-react';

const FEATURES = [
  {
    icon: ShieldCheck,
    title: 'Browse by Platform',
    desc: 'Explore turbine components by manufacturer, platform, and part family.',
  },
  {
    icon: Clock,
    title: 'Quote-Based Sourcing',
    desc: 'Request current availability, pricing, and lead-time details for a specific requirement.',
  },
  {
    icon: Award,
    title: 'Part-Number Search',
    desc: 'Use a part number or equipment reference to narrow your product range search.',
  },
  {
    icon: Truck,
    title: 'Request Shipping Details',
    desc: 'Include your destination in the RFQ to discuss shipping and delivery options.',
  },
  {
    icon: Search,
    title: 'Hard-to-Source Requests',
    desc: 'Send details for a part that is not listed and request a sourcing review.',
  },
  {
    icon: HeadphonesIcon,
    title: 'Request Support',
    desc: 'Share the turbine model, part number, quantity, and application details.',
  },
  {
    icon: Globe,
    title: 'Component Categories',
    desc: 'Browse turbine components such as blades, nozzles, liners, and seals.',
  },
  {
    icon: FileCheck,
    title: 'Documentation Questions',
    desc: 'Ask which supporting documents are available for the specific part.',
  },
];

export default function WhyUs() {
  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-14">
          <div className="inline-flex items-center gap-2 text-brand text-sm font-semibold uppercase tracking-wider mb-3">
            <span className="w-6 h-px bg-brand" /> Why AeroTurbineSpare <span className="w-6 h-px bg-brand" />
          </div>
          <h2 className="text-3xl lg:text-4xl font-bold text-text">
            Built for Turbine Procurement Professionals
          </h2>
          <p className="text-text-muted mt-3 max-w-2xl mx-auto">
            Find relevant product listings, provide application details, and confirm fitment and availability before ordering.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="group bg-bg border border-silver rounded-2xl p-6 hover:bg-white hover:border-orange/20 hover:shadow-xl card-lift transition-all duration-300"
              >
                <div className="w-11 h-11 rounded-xl bg-orange/10 flex items-center justify-center mb-4 group-hover:bg-orange group-hover:text-white transition-all duration-300 icon-glow-hover">
                  <Icon className="w-5.5 h-5.5 text-orange group-hover:text-white transition-colors" />
                </div>
                <h3 className="text-sm font-bold text-text mb-2">{f.title}</h3>
                <p className="text-xs text-text-muted leading-relaxed">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
