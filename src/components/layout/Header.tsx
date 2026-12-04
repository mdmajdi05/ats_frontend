'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import {
  Search, Menu, X, ChevronDown, LogOut, User, LayoutDashboard,
  Phone, Shield, Settings, BookOpen, Package, Plane, Zap,
  Truck, Wrench, Star, Award, FileText, Factory, Radio,
  HelpCircle, ArrowRight, Layers, Clock, Bell,
  ShieldCheck, Globe, BadgeCheck, ChevronRight,
  LucidePlaneTakeoff,
  ShoppingBasketIcon,
  Plug,
  Cpu,
  Rocket, Anchor, Grid3X3, List, Hash,
  Flame, Gauge, Activity, Fuel, Thermometer, SlidersHorizontal, Crosshair,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useSiteConfig } from '@/hooks/useSiteConfig';
import Button from '@/components/ui/Button';
import NotificationBadge from '@/components/notifications/NotificationBadge';
import AeroLogo from '@/components/branding/AeroLogo';
import ThemeToggle from '@/components/ui/ThemeToggle';
import CountrySwitcher from '@/components/layout/CountrySwitcher';
import { cn } from '@/lib/utils';
import toast from 'react-hot-toast';
import type { NavCategory, Industry, NavCategoryTree } from '@/types';
import { request } from '@/lib/api-client';

const COMPANY_MENU = {
  label: 'Company',
  href: '/about',
  sections: [
    {
      title: 'About AeroTurbineSpare',
      items: [
        { label: 'About Us', href: '/about', icon: Factory, desc: 'Our story, mission & global reach' },
        { label: 'Quality Assurance', href: '/quality', icon: ShieldCheck, desc: 'Information about product documentation and sourcing' },
        { label: 'Contact Us', href: '/contact', icon: Phone, desc: 'Talk to a parts specialist today' },
      ],
    },
    {
      title: 'Resources',
      items: [
        { label: 'Industry Blog', href: '/blog', icon: BookOpen, desc: 'Aerospace insights & MRO guides' },
        { label: 'Terms & Conditions', href: '/terms', icon: FileText, desc: 'Legal terms of service' },
        { label: 'Privacy Policy', href: '/privacy', icon: Shield, desc: 'How we protect your data' },
        { label: 'FAQ / Help', href: '/contact', icon: HelpCircle, desc: 'Common questions answered' },
      ],
    },
  ],
  featured: {
    label: 'Parts Sourcing',
    desc: 'Submit a part number and equipment details to request sourcing information.',
    href: "https://mail.google.com/mail/?view=cm&fs=1&to=sales@aeroturbinespare.com?su=Gas%20Turbine%20Parts%20Quote%20Request&body=Hi%20AeroTurbineSpare%2C%0A%0AI%20need%20a%20quote%20for%3A%0A%0APart%20Number%3A%0AQuantity%3A%0AThank%20you.",
    cta: 'Request a Quote',
    badge: 'Request Review',
  },
};

const SIMPLE_NAV = [
  { label: 'Rare Parts', href: '/rare-parts', highlight: false },
  { label: 'Sell Inventory', href: '/inventory', highlight: false },
  { label: 'Request Quote', href: "https://mail.google.com/mail/?view=cm&fs=1&to=sales@aeroturbinespare.com&su=Gas%20Turbine%20Parts%20Quote%20Request&body=Hi%20AeroTurbineSpare%2C%0A%0AI%20need%20a%20quote%20for%3A%0A%0APart%20Number%3A%0AQuantity%3A%0AThank%20you.", highlight: false },
];

// ─────────────────────────────────────────────────────────────

export default React.memo(function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [openMobile, setOpenMobile] = useState<string | null>(null);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [logoImgError, setLogoImgError] = useState(false);
  const [navTree, setNavTree] = useState<NavCategoryTree | null>(null);
  const [navLoading, setNavLoading] = useState(true);
  // Which section row is hovered inside the open mega menu
  const [activeSection, setActiveSection] = useState(0);
  const router = useRouter();
  const pathname = usePathname();
  const headerRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { user, logout, isAdmin, isSuperAdmin } = useAuth();
  const { config: siteConfig } = useSiteConfig();

  // Reset error flag whenever the logo URL changes
  useEffect(() => { setLogoImgError(false); }, [siteConfig.logoImageUrl]);

  // Close menus on route change
  useEffect(() => {
    setMobileOpen(false);
    setOpenMenu(null);
    setUserMenuOpen(false);
  }, [pathname]);

  // Scroll shadow
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Fetch nav category tree
  useEffect(() => {
    (async () => {
      try {
        const res = await request<{ success: boolean; data: NavCategoryTree }>('/nav-categories');
        if (res?.data) setNavTree(res.data);
      } catch { /* use fallback */ }
      finally { setNavLoading(false); }
    })();
  }, []);

  // Outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Clear any pending timer on unmount
  useEffect(() => {
    return () => {
      if (closeTimer.current) clearTimeout(closeTimer.current);
    };
  }, []);

  const scheduleClose = useCallback(() => {
    closeTimer.current = setTimeout(() => setOpenMenu(null), 400);
  }, []);

  const cancelClose = useCallback(() => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
  }, []);

  // Close the mega menu immediately (used when any link inside is clicked)
  const closeMenu = useCallback(() => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpenMenu(null);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (search.trim()) {
      router.push(`/products?search=${encodeURIComponent(search.trim())}`);
      setSearch('');
    }
  };

  const handleLogout = async () => {
    await logout();
    toast.success('Logged out successfully');
    router.push('/');
  };

  const toggleMobileSection = (label: string) =>
    setOpenMobile((prev) => (prev === label ? null : label));

  const hasDynamic = navTree?.productCategories?.length ? true : false;

  const CATALOG_MENU = {
    label: 'Parts & Products',
    href: '/products',
    sections: [
      {
        title: 'Featured LM Platforms',
        items: [
          { label: 'LM2500 Turbine Parts', href: '/categories/lm2500', icon: Flame, desc: 'Browse components for the LM2500 platform' },
          { label: 'LM6000 Turbine Parts', href: '/categories/lm6000', icon: Flame, desc: 'LM6000 gas generator & power turbine spares' },
          { label: 'LM9000 Turbine Parts', href: '/categories/lm9000', icon: Flame, desc: 'LM9000 hot section & rotating components' },
          { label: 'LMS100 Turbine Parts', href: '/categories/lms100', icon: Flame, desc: 'LMS100 intercooled gas turbine spares' },
          { label: 'LM500/LM1600 Turbine Parts', href: '/categories/lm500', icon: Flame, desc: 'LM500 & LM1600 marine & industrial parts' },
        ],
      },
      {
        title: 'GE LM Series',
        items: [
          { label: 'LM2500', href: '/categories/lm2500', icon: Plane, desc: 'Aero-derivative gas turbine — 30 MW class' },
          { label: 'LM6000', href: '/categories/lm6000', icon: Plane, desc: 'Aero-derivative gas turbine — 45 MW class' },
          { label: 'LM9000', href: '/categories/lm9000', icon: Plane, desc: 'Next-gen aero-derivative — 65+ MW class' },
          { label: 'LMS100', href: '/categories/lms100', icon: Plane, desc: 'Intercooled gas turbine — 100 MW class' },
          { label: 'LM500', href: '/categories/lm500', icon: Plane, desc: 'Marine & industrial — 5 MW class' },
          { label: 'LM1600', href: '/categories/lm1600', icon: Plane, desc: 'Marine & industrial — 15 MW class' },
          { label: 'All LM Series Parts', href: '/categories/lm-series', icon: Layers, desc: 'Complete LM series inventory' },
        ],
      },
      {
        title: 'Parts by Manufacturer',
        items: [
          { label: 'GE Frame 5 | 6 | 7 | 9', href: '/categories/ge-frame-5-6-7-9', icon: Settings, desc: 'Heavy-duty gas turbine frames' },
          { label: 'Siemens SGT | SGT-A | SGT-PAC', href: '/categories/siemens', icon: Settings, desc: 'Siemens gas turbine spare parts' },
          { label: 'Alstom', href: '/categories/alstom', icon: Settings, desc: 'Alstom gas turbine components' },
          { label: 'Ansaldo Energia', href: '/categories/ansaldo', icon: Settings, desc: 'Ansaldo AE series turbine parts' },
          { label: 'Solar Turbines', href: '/categories/solar-turbines', icon: Settings, desc: 'Solar Taurus, Titan, Mars spares' },
          { label: 'Bently Nevada', href: '/categories/bently-nevada', icon: Radio, desc: 'Vibration monitoring & protection' },
          { label: 'GE Modules', href: '/categories/ge-modules', icon: Cpu, desc: 'Mark V, VI, VIe control modules' },
          { label: 'All Manufacturers', href: '/brands', icon: Grid3X3, desc: 'Browse every brand & platform' },
        ],
      },
      {
        title: 'Turbine Parts & Controls',
        items: [
          { label: 'Turbine Blades & Nozzles', href: '/categories/blades-nozzles', icon: Activity, desc: 'Stage 1-4 blades, vanes & nozzle assemblies' },
          { label: 'Combustion Components', href: '/categories/combustion', icon: Flame, desc: 'Liners, cross-fire tubes, end caps & fuel nozzles' },
          { label: 'Fuel Systems', href: '/categories/fuel-systems', icon: Fuel, desc: 'Fuel pumps, valves, manifolds & metering units' },
          { label: 'Control Systems (Mark V, VI, VIe)', href: '/categories/control-systems', icon: Cpu, desc: 'Speedtronic control panels & I/O modules' },
          { label: 'Bearings & Seals', href: '/categories/bearings-seals', icon: Thermometer, desc: 'Journal bearings, thrust bearings & seal assemblies' },
          { label: 'Sensors & Instrumentation', href: '/categories/sensors', icon: Activity, desc: 'Thermocouples, speed sensors, pressure transmitters' },
          { label: 'Accessory Components', href: '/categories/accessories', icon: Package, desc: 'Gaskets, oil coolers, filters & coupling hubs' },
        ],
      },
      {
        title: 'Smart Procurement Tools',
        items: [
          { label: 'Search by NSN Number', href: '/products?filter=nsn', icon: Hash, desc: '13-digit NATO stock number lookup' },
          { label: 'Search by CAGE Code', href: '/products?filter=cage', icon: BadgeCheck, desc: 'Manufacturer CAGE code search' },
          { label: 'Advanced Filter Search', href: '/products?advanced=1', icon: SlidersHorizontal, desc: 'Multi-field filter with boolean search' },
          { label: 'Request a Quote', href: "https://mail.google.com/mail/?view=cm&fs=1&to=sales@aeroturbinespare.com&su=Gas%20Turbine%20Parts%20Quote%20Request&body=Hi%20AeroTurbineSpare%2C%0A%0AI%20need%20a%20quote%20for%3A%0A%0APart%20Number%3A%0AQuantity%3A%0AThank%20you.", icon: FileText, desc: 'Submit part and equipment details for quote review' },
          { label: 'Cross-Reference Tool', href: '/cross-reference', icon: Search, desc: 'Find equivalent parts across OEMs' },
          { label: 'Sell Us Your Inventory', href: '/inventory', icon: ShoppingBasketIcon, desc: 'Submit an inventory list for review' },
          { label: 'View All Categories', href: '/categories', icon: Grid3X3, desc: 'Browse turbine component categories' },
        ],
      },
    ],
    featured: {
      label: 'Need a Part Fast?',
      desc: 'Flag your RFQ as urgent and get a priority response within 4 hours — even outside business hours.',
      href: 'https://mail.google.com/mail/?view=cm&fs=1&to=sales@aeroturbinespare.com&su=Gas%20Turbine%20Parts%20Quote%20Request&body=Hi%20AeroTurbineSpare%2C%0A%0AI%20need%20a%20quote%20for%3A%0A%0APart%20Number%3A%0AQuantity%3A%0AThank%20you.',
      cta: 'Submit Urgent RFQ',
      badge: '4-hr Response',
    },
  };

  const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
    plane: Plane, shield: Shield, car: Package, heart: Package,
    cpu: Cpu, radio: Radio, settings: Settings, landing: LucidePlaneTakeoff,
    anchor: Anchor, turbine: Wrench, plug: Plug, zap: Zap,
    wrench: Wrench, circle: Package, crosshair: Radio, sun: Package,
    tool: Wrench, activity: Package,
  };

  const INDUSTRIES_MENU = {
    label: 'Industries',
    href: '/industries',
    sections: (() => {
      const fallback: Record<string, { label: string; href: string; icon: typeof Package; desc: string }[]> = {
        'Core Sectors': [
          { label: 'Power Generation', href: '/industries/power-generation', icon: Zap, desc: 'Gas turbine parts for baseload, peaking & combined-cycle plants' },
          { label: 'Oil & Gas', href: '/industries/oil-gas', icon: Fuel, desc: 'LM2500 & LM6000 aeroderivative parts for compression & power' },
          { label: 'Marine & Offshore', href: '/industries/marine-offshore', icon: Anchor, desc: 'Marine propulsion & offshore platform turbine systems' },
          { label: 'Utilities & Cogeneration', href: '/industries/utilities-cogeneration', icon: Zap, desc: 'Fleet-wide parts for 7F, 9F, SGT5-4000F & GT26 operators' },
        ],
        'Specialized Sectors': [
          { label: 'Industrial Manufacturing', href: '/industries/industrial-manufacturing', icon: Factory, desc: 'Captive power & cogeneration turbine components' },
          { label: 'Government & Defense Power', href: '/industries/government-defense-power', icon: Shield, desc: 'Find parts by NSN, CAGE code, or part number' },
        ],
      };

      if (hasDynamic && navTree?.industries?.length) {
        const allInds = navTree.industries.slice(0, 8).map((ind) => {
          const IconComp = iconMap[ind.icon ?? ''] || Package;
          return { label: ind.name, href: `/industries/${ind.slug}`, icon: IconComp, desc: ind.description || 'Industry vertical' };
        });
        const half = Math.ceil(allInds.length / 2);
        return [
          { title: 'Core Sectors', items: allInds.slice(0, half) },
          { title: 'Specialized Sectors', items: allInds.slice(half) },
        ];
      }

      return Object.entries(fallback).map(([title, items]) => ({ title, items }));
    })(),
    featured: {
      label: 'Browse Products',
      desc: 'Explore turbine components by manufacturer, platform, and category.',
      href: '/products',
      cta: 'Browse Parts',
      badge: 'Platform Products',
    },
  };

  const MEGA_MENUS = [CATALOG_MENU, INDUSTRIES_MENU, COMPANY_MENU] as const;
  type MegaMenuData = typeof CATALOG_MENU | typeof INDUSTRIES_MENU | typeof COMPANY_MENU;

  return (
    <div className='sticky top-0 z-50'>
      {/* ── Top bar ──────────────────────────────────────── */}
      <div className=" bg-[#060F1A] text-[#C0C9D5] text-[11px] hidden lg:block">
        <div className="max-w-7xl mx-auto px-4 flex justify-between items-center h-8  ">
          <div className="flex items-center gap-2 xl:gap-4">
            <CountrySwitcher />
            <span className="hidden xl:inline">
              Gas turbine and aerospace parts sourcing
            </span>
            <span className="hidden xl:flex items-center gap-1.5">
              <Clock className="w-3 h-3" />
              Request a Quote
            </span>
          </div>
          <div className="flex items-center gap-4 xl:gap-5">
            <span className="flex items-center gap-1.5 whitespace-nowrap">
              <span className="w-1.5 h-1.5 rounded-full bg-[#00A651] animate-pulse flex-shrink-0" />
              <span className="hidden xl:inline">Browse by platform</span>
              <span className="xl:hidden">Browse parts</span>
            </span>
            <span className="hidden xl:flex items-center gap-1.5 whitespace-nowrap">
              <Truck className="w-3 h-3 flex-shrink-0" />
              Quote-based sourcing
            </span>
            <span className="hidden xl:flex items-center gap-1.5 whitespace-nowrap">
              <Star className="w-3 h-3 fill-[#4F46E5] text-[#4F46E5] flex-shrink-0" />
              Product documentation requests
            </span>
          </div>
        </div>
      </div>

      {/* ── Main header ───────────────────────────────────── */}
      <header
        ref={headerRef}
        className={cn(
          'bg-white border-b border-[#E8EDF2] transition-shadow duration-200 overflow-visible',
          scrolled && 'shadow-lg'
        )}
      >
        <div className="max-w-7xl mx-auto px-2">
          <div className="flex items-center justify-between h-16 lg:h-[70px] gap-4">

            {/* Logo — image / AeroLogo controlled by Admin Branding panel */}
            <Link
              href={siteConfig.logoLink || '/'}
              className="flex items-center flex-shrink-0 relative -my-4"
            >
              <AeroLogo
                src={siteConfig.logoImageUrl && !logoImgError ? siteConfig.logoImageUrl : '/logo.png'}
                alt={siteConfig.logoText || 'AeroTurbineSpare Logo'}
                size={siteConfig.logoHeight || 96}
                showText={false}
                animated={false}
                onImgError={() => setLogoImgError(true)}
              />
            </Link>

            {/* Search — desktop */}
            <form onSubmit={handleSearch} className="hidden lg:flex flex-1 max-w-2xl">
              <div className="relative w-full">
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by Part Number, NSN, CAGE Code, or Description..."
                  className="w-full pl-5 pr-14 py-3 rounded-xl border border-silver-dark bg-bg text-sm text-text focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/30 focus:border-[#4F46E5] transition-all placeholder:text-text-muted/60"
                  aria-label="Search parts"
                />
                <button
                  type="submit"
                  className="absolute right-0 top-0 h-full px-4 bg-[#4F46E5] text-white rounded-r-xl hover:bg-[#4338CA] transition-colors flex items-center gap-1.5 text-xs font-medium"
                  aria-label="Search"
                >
                  <Search className="w-4 h-4" />
                </button>
              </div>
            </form>

            {/* Desktop auth + CTA */}
            <div className="hidden lg:flex items-center gap-2">
              {/* <ThemeToggle /> */}
              {user ? (
                <>
                  <Link href="/notifications" className="relative p-2 rounded-xl hover:bg-[#E8EDF2] transition-colors" aria-label="Notifications">
                    <Bell className="w-5 h-5 text-[#4A4A6A]" />
                    <NotificationBadge className="absolute -top-0.5 -right-0.5" />
                  </Link>
                  <div className="relative">
                    <button
                      onClick={() => setUserMenuOpen((p) => !p)}
                      className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-[#E8EDF2] transition-colors text-sm font-medium text-[#1A1A2E]"
                      aria-expanded={userMenuOpen}
                    >
                      <div className={cn(
                        'w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs text-white',
                        isSuperAdmin() ? 'bg-purple-600' : isAdmin() ? 'bg-[#0A1628]' : 'bg-[#4F46E5]'
                      )}>
                        {user.fullName?.charAt(0).toUpperCase()}
                      </div>
                      <div className="text-left">
                        <div className="text-xs font-semibold max-w-28 truncate">{user.fullName}</div>
                        <div className={cn(
                          'text-[10px] font-medium',
                          isSuperAdmin() ? 'text-purple-600' : isAdmin() ? 'text-[#0A1628]' : 'text-[#4F46E5]'
                        )}>
                          {user.role}
                        </div>
                      </div>
                      <ChevronDown className="w-3.5 h-3.5 text-[#4A4A6A]" />
                    </button>

                    {userMenuOpen && (
                      <div
                        className="absolute right-0 top-full mt-1.5 w-60 bg-white rounded-2xl shadow-2xl border border-[#E8EDF2] py-2 z-50"
                        onClick={(e) => {
                          // Close the dropdown when any link inside it is clicked
                          if ((e.target as HTMLElement).closest('a')) setUserMenuOpen(false);
                        }}
                      >
                        <div className="px-4 py-3 border-b border-[#E8EDF2]">
                          <div className="text-sm font-semibold text-[#1A1A2E]">{user.fullName}</div>
                          <div className="text-xs text-[#4A4A6A] truncate">{user.email}</div>
                          <span className={cn(
                            'inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider',
                            isSuperAdmin() ? 'bg-purple-100 text-purple-700' :
                              isAdmin() ? 'bg-[#0A1628]/10 text-[#0A1628]' :
                                'bg-[#4F46E5]/10 text-[#4F46E5]'
                          )}>
                            {user.role}
                          </span>
                        </div>

                        <UserMenuItem href="/dashboard" icon={LayoutDashboard} label="My Dashboard" />
                        <UserMenuItem href="/dashboard/profile" icon={User} label="Profile Settings" />

                        {(isAdmin() || isSuperAdmin()) && (
                          <>
                            <div className="my-1 border-t border-[#E8EDF2]" />
                            <div className="px-4 py-1.5">
                              <span className="text-[10px] font-bold uppercase tracking-widest text-[#4A4A6A]">Administration</span>
                            </div>
                            <UserMenuItem href="/admin" icon={Settings} label="Admin Dashboard" accent />
                          </>
                        )}

                        {isSuperAdmin() && (
                          <UserMenuItem href="/superadmin" icon={Shield} label="Super Admin Panel" superAccent />
                        )}

                        <div className="my-1 border-t border-[#E8EDF2]" />
                        <button
                          onClick={handleLogout}
                          className="flex items-center gap-2.5 px-4 py-2.5 text-sm hover:bg-red-50 hover:text-red-600 transition-colors text-[#4A4A6A] w-full text-left rounded-xl mx-0"
                        >
                          <LogOut className="w-4 h-4" />
                          Sign Out
                        </button>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <Link href="/login" className="text-sm font-medium text-[#4A4A6A] hover:text-[#0A1628] transition-colors">
                    Sign In
                  </Link>
                  <Link href="https://mail.google.com/mail/?view=cm&fs=1&to=sales@aeroturbinespare.com&su=Gas%20Turbine%20Parts%20Quote%20Request&body=Hi%20AeroTurbineSpare%2C%0A%0AI%20need%20a%20quote%20for%3A%0A%0APart%20Number%3A%0AQuantity%3A%0AThank%20you." target="_blank">
                    <Button variant="orange" size="md">Get Quote</Button>
                  </Link>
                </>
              )}
            </div>

            {/* Mobile toggle */}
            <button
              className="lg:hidden p-3 rounded-xl text-text-muted hover:bg-silver transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center"
              onClick={() => setMobileOpen((p) => !p)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

          {/* ── Desktop mega-nav bar ──────────────────────── */}
          <nav className="hidden lg:flex items-center justify-center gap-0.5 h-11 border-t border-[#E8EDF2]/70 relative">
            <Link href="/" className="px-4 h-11 flex items-center text-sm font-medium transition-colors rounded-t-lg text-text-muted hover:text-navy hover:bg-silver/60">Home</Link>

            {/* Mega menu items: sections as rows on the left, hovered section's details on the right */}
            {MEGA_MENUS.map((menu) => {
              const sections = (menu as MegaMenuData).sections;
              const current = sections[Math.min(activeSection, sections.length - 1)];

              return (
                <div
                  key={menu.label}
                  onMouseEnter={() => { cancelClose(); setOpenMenu(menu.label); setActiveSection(0); }}
                  onMouseLeave={scheduleClose}
                >
                  <button
                    className={cn(
                      'flex items-center gap-1 px-4 h-11 text-sm font-medium transition-colors rounded-t-lg',
                      openMenu === menu.label
                        ? 'text-[#4F46E5] bg-[#FFF5EE]'
                        : 'text-text-muted hover:text-navy hover:bg-silver/60'
                    )}
                    aria-expanded={openMenu === menu.label}
                  >
                    {menu.label}
                    <ChevronDown className={cn('w-3.5 h-3.5 transition-transform duration-200', openMenu === menu.label && 'rotate-180')} />
                  </button>

                  {/* Mega dropdown panel */}
                  <div
                    className={cn(
                      'absolute top-full left-0 bg-white rounded-b-2xl rounded-tr-2xl shadow-2xl border border-[#E8EDF2] z-50',
                      'transition-all duration-200 origin-top-left',
                      openMenu === menu.label
                        ? 'opacity-100 scale-100 pointer-events-auto -translate-y-0.5'
                        : 'opacity-0 scale-95 pointer-events-none -translate-y-2'
                    )}
                    style={{ width: 'min(900px, calc(100vw - 2rem))' }}
                    onClick={(e) => {
                      // Close the panel when any link inside it is clicked
                      // (section rows on the left are buttons, so they only switch sections)
                      if ((e.target as HTMLElement).closest('a')) closeMenu();
                    }}
                  >
                    <div className="flex">
                      {/* LEFT: properties listed row-wise */}
                      <ul className="w-64 shrink-0 p-3 space-y-1 bg-[#F5F7FA] border-r border-[#E8EDF2] rounded-bl-2xl">
                        {sections.map((section, idx) => (
                          <li key={section.title}>
                            <button
                              type="button"
                              onMouseEnter={() => setActiveSection(idx)}
                              onFocus={() => setActiveSection(idx)}
                              onClick={() => setActiveSection(idx)}
                              className={cn(
                                'w-full flex items-center justify-between gap-2 px-4 py-3 rounded-xl text-sm font-medium text-left transition-colors',
                                activeSection === idx
                                  ? 'bg-white text-[#4F46E5] shadow-sm'
                                  : 'text-[#1A1A2E] hover:bg-white/70'
                              )}
                            >
                              <span className="truncate">{section.title}</span>
                              <ChevronRight
                                className={cn(
                                  'w-4 h-4 flex-shrink-0 transition-transform',
                                  activeSection === idx ? 'text-[#4F46E5] translate-x-0.5' : 'text-[#4A4A6A]'
                                )}
                              />
                            </button>
                          </li>
                        ))}
                      </ul>

                      {/* RIGHT: details of the hovered property */}
                      <div className="flex-1 min-w-0 p-5 overflow-y-auto max-h-[440px]">
                        <h3 className="text-[11px] font-bold uppercase tracking-widest text-[#4A4A6A] mb-3">
                          {current.title}
                        </h3>
                        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                          {current.items.map((item) => (
                            <li key={item.href + item.label}>
                              <Link
                                href={item.href}
                                className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-[#F5F7FA] group transition-colors"
                              >
                                <div className="w-8 h-8 rounded-lg bg-[#E8EDF2] flex items-center justify-center flex-shrink-0 group-hover:bg-[#4F46E5]/10 transition-colors">
                                  <item.icon className="w-4 h-4 text-[#4A4A6A] group-hover:text-[#4F46E5] transition-colors" />
                                </div>
                                <div className="min-w-0">
                                  <div className="text-sm font-medium text-[#1A1A2E] group-hover:text-[#4F46E5] transition-colors leading-tight">
                                    {item.label}
                                  </div>
                                  <div className="text-xs text-[#4A4A6A] mt-0.5 leading-snug line-clamp-2">
                                    {item.desc}
                                  </div>
                                </div>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Featured promo panel (kept disabled, as in your original)
                      <div className="w-44 shrink-0 bg-gradient-to-br from-[#0A1628] to-[#0B1A33] rounded-r-2xl rounded-bl-none p-5 flex flex-col justify-between">
                        <div>
                          <span className="inline-block bg-[#4F46E5] text-white text-[10px] font-bold px-2 py-0.5 rounded-full mb-3 uppercase tracking-wider">
                            {(menu as MegaMenuData).featured.badge}
                          </span>
                          <h4 className="text-white font-bold text-sm leading-snug mb-2">
                            {(menu as MegaMenuData).featured.label}
                          </h4>
                          <p className="text-[#C0C9D5] text-xs leading-relaxed">
                            {(menu as MegaMenuData).featured.desc}
                          </p>
                        </div>
                        <Link
                          href={(menu as MegaMenuData).featured.href}
                          className="mt-4 flex items-center gap-1.5 text-[#4F46E5] text-xs font-semibold hover:text-white transition-colors group"
                        >
                          {(menu as MegaMenuData).featured.cta}
                          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                        </Link>
                      </div> */}
                    </div>

                    {/* Bottom trust bar */}
                    <div className="px-6 py-3 bg-[#F5F7FA] rounded-b-2xl border-t border-[#E8EDF2] flex items-center gap-6">
                      {[
                        { icon: ShieldCheck, label: 'Part-number search' },
                        { icon: Award, label: 'Browse by platform' },
                        { icon: Clock, label: 'Request-based sourcing' },
                        { icon: Globe, label: 'Documentation requests' },
                      ].map(({ icon: Icon, label }) => (
                        <span key={label} className="flex items-center gap-1.5 text-[10px] text-[#4A4A6A] font-medium">
                          <Icon className="w-3.5 h-3.5 text-[#00A651]" />
                          {label}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Simple nav links */}
            {SIMPLE_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                target="_blank"
                className={cn(
                  'px-4 h-11 flex items-center text-sm font-medium transition-colors rounded-t-lg',
                  item.highlight
                    ? 'text-white bg-[#4F46E5] hover:bg-[#4338CA] rounded-lg'
                    : 'text-text-muted hover:text-navy hover:bg-silver/60'
                )}
              >
                {item.label}
              </Link>
            ))}
            <Link href="/categories" className={cn(
              'px-4 h-11 flex items-center text-sm font-medium transition-colors rounded-t-lg text-text-muted hover:text-navy hover:bg-silver/60'
            )}>Categories</Link>
            <Link href="/brands" className={cn(
              'px-4 h-11 flex items-center text-sm font-medium transition-colors rounded-t-lg text-text-muted hover:text-navy hover:bg-silver/60'
            )}>Brands</Link>
            <Link href="/about" className={cn(
              'px-4 h-11 flex items-center text-sm font-medium transition-colors rounded-t-lg text-text-muted hover:text-navy hover:bg-silver/60'
            )}>About</Link>
            <Link href="/blog" className={cn(
              'px-4 h-11 flex items-center text-sm font-medium transition-colors rounded-t-lg text-text-muted hover:text-navy hover:bg-silver/60'
            )}>Blog</Link>
            <Link href="/contact" className={cn(
              'px-4 h-11 flex items-center text-sm font-medium transition-colors rounded-t-lg text-text-muted hover:text-navy hover:bg-silver/60'
            )}>Contact</Link>

            {/* Admin shortcuts (visible to admin+) */}
            {user && isAdmin() && (
              <div className="ml-auto flex items-center gap-1">
                <Link
                  href="/admin"
                  className="flex items-center gap-1.5 px-3 h-8 text-xs font-medium text-[#0A1628] bg-[#E8EDF2] hover:bg-[#C0C9D5] rounded-lg transition-colors"
                >
                  <Settings className="w-3.5 h-3.5" />
                  Admin
                </Link>
                {isSuperAdmin() && (
                  <Link
                    href="/superadmin"
                    className="flex items-center gap-1.5 px-3 h-8 text-xs font-medium text-white bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors"
                  >
                    <Shield className="w-3.5 h-3.5" />
                    SuperAdmin
                  </Link>
                )}
              </div>
            )}
          </nav>
        </div>

        {/* ── Mobile menu ───────────────────────────────────── */}
        <div
          className={cn(
            'lg:hidden border-t border-[#E8EDF2] bg-white overflow-hidden transition-all duration-300',
            mobileOpen ? 'max-h-screen opacity-100' : 'max-h-0 opacity-0'
          )}
        >
          <div className="px-4 pb-4 pt-3 space-y-1 overflow-y-auto max-h-[80vh]">
            {/* Mobile search */}
            <form onSubmit={handleSearch} className="relative mb-3">
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search parts..."
                className="w-full pl-4 pr-12 py-3 rounded-xl border border-silver-dark text-sm text-text focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/30"
                aria-label="Search parts"
              />
              <button type="submit" className="absolute right-0 top-0 h-full px-4 bg-[#4F46E5] text-white rounded-r-xl" aria-label="Search parts">
                <Search className="w-4 h-4" />
              </button>
            </form>

            {/* Mega menu items — accordion */}
            {MEGA_MENUS.map((menu) => (
              <div key={menu.label} className="border border-[#E8EDF2] rounded-xl overflow-hidden">
                <button
                  onClick={() => toggleMobileSection(menu.label)}
                  className="w-full flex items-center justify-between px-4 py-3.5 text-sm font-semibold text-[#1A1A2E] hover:bg-[#F5F7FA] transition-colors min-h-[44px]"
                >
                  {menu.label}
                  <ChevronRight className={cn('w-4 h-4 text-[#4A4A6A] transition-transform duration-200', openMobile === menu.label && 'rotate-90')} />
                </button>

                <div className={cn(
                  'overflow-hidden transition-all duration-300',
                  openMobile === menu.label ? 'max-h-[600px]' : 'max-h-0'
                )}>
                  <div className="px-3 pb-3 space-y-3 bg-[#F5F7FA]">
                    {(menu as MegaMenuData).sections.map((section) => (
                      <div key={section.title}>
                        <div className="text-[10px] font-bold uppercase tracking-widest text-[#4A4A6A] px-2 pt-3 pb-1">
                          {section.title}
                        </div>
                        {section.items.map((item) => (
                          <Link
                            key={item.href + item.label}
                            href={item.href}
                            onClick={() => { setMobileOpen(false); setOpenMobile(null); }}
                            className="flex items-center gap-3 px-3 py-3 rounded-lg hover:bg-white transition-colors group min-h-[44px]"
                          >
                            <div className="w-7 h-7 rounded-lg bg-[#E8EDF2] flex items-center justify-center flex-shrink-0 group-hover:bg-[#4F46E5]/10">
                              <item.icon className="w-3.5 h-3.5 text-[#4A4A6A] group-hover:text-[#4F46E5]" />
                            </div>
                            <span className="text-sm text-[#1A1A2E] font-medium">{item.label}</span>
                          </Link>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}

            {/* Simple nav */}
            {SIMPLE_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                target="_blank"
                onClick={() => { setMobileOpen(false); setOpenMobile(null); }}
                className="block px-4 py-3.5 text-sm font-semibold text-[#1A1A2E] hover:bg-[#F5F7FA] rounded-xl border border-[#E8EDF2] transition-colors min-h-[44px] flex items-center"
              >
                {item.label}
              </Link>
            ))}

            {/* Auth section */}
            <div className="pt-2 border-t border-[#E8EDF2] space-y-2">
              {user ? (
                <>
                  <div className="flex items-center gap-3 px-4 py-3 bg-[#F5F7FA] rounded-xl">
                    <div className={cn(
                      'w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm text-white',
                      isSuperAdmin() ? 'bg-purple-600' : isAdmin() ? 'bg-[#0A1628]' : 'bg-[#4F46E5]'
                    )}>
                      {user.fullName?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-[#1A1A2E]">{user.fullName}</div>
                      <div className="text-xs text-[#4A4A6A]">{user.role}</div>
                    </div>
                  </div>
                  <Link href="/dashboard" onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#1A1A2E] hover:bg-[#F5F7FA] rounded-xl transition-colors">
                    <LayoutDashboard className="w-4 h-4 text-[#4A4A6A]" /> My Dashboard
                  </Link>
                  {isAdmin() && (
                    <Link href="/admin" onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#0A1628] hover:bg-[#E8EDF2] rounded-xl transition-colors">
                      <Settings className="w-4 h-4" /> Admin Dashboard
                    </Link>
                  )}
                  {isSuperAdmin() && (
                    <Link href="/superadmin" onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-purple-600 hover:bg-purple-700 rounded-xl transition-colors">
                      <Shield className="w-4 h-4" /> Super Admin
                    </Link>
                  )}
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 rounded-xl transition-colors font-medium"
                  >
                    <LogOut className="w-4 h-4" /> Sign Out
                  </button>
                </>
              ) : (
                <>
                  <Link href="/login" onClick={() => setMobileOpen(false)}
                    className="block px-4 py-3 text-sm font-medium text-center text-[#4A4A6A] hover:bg-[#F5F7FA] rounded-xl border border-[#E8EDF2] transition-colors">
                    Sign In
                  </Link>
                  <Link href="https://mail.google.com/mail/?view=cm&fs=1&to=sales@aeroturbinespare.com&su=Gas%20Turbine%20Parts%20Quote%20Request&body=Hi%20AeroTurbineSpare%2C%0A%0AI%20need%20a%20quote%20for%3A%0A%0APart%20Number%3A%0AQuantity%3A%0AThank%20you." onClick={() => setMobileOpen(false)} target="_blank">
                    <Button variant="orange" size="md" className="w-full">Get Quote</Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </header>
    </div>
  );
});

// ── Utility sub-component ─────────────────────────────────────
function UserMenuItem({
  href, icon: Icon, label, accent, superAccent,
}: {
  href: string;
  icon: React.ElementType;
  label: string;
  accent?: boolean;
  superAccent?: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn(
        'flex items-center gap-2.5 px-4 py-2.5 text-sm transition-colors',
        superAccent ? 'hover:bg-purple-50 hover:text-purple-700 text-purple-600' :
          accent ? 'hover:bg-[#E8EDF2] hover:text-[#0A1628] text-[#0A1628]' :
            'hover:bg-[#E8EDF2] transition-colors text-[#1A1A2E]'
      )}
    >
      <Icon className="w-4 h-4" />
      {label}
    </Link>
  );
}