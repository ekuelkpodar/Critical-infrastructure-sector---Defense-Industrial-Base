// The 38 modules of the Defense Industrial Base Intelligence Atlas (Sector 06), in seven navigation groups.
// The group keys and the shared modules match the other sector atlases so the unified 16-sector platform can merge them.
export type Module = { n: number; href: string; title: string; purpose: string; icon: string };
export type NavGroup = { key: string; title: string; blurb: string; modules: Module[] };

export const NAV: NavGroup[] = [
  { key: "explore", title: "Explore", blurb: "Start here: the sector at a glance, on the map and as a network of ideas.", modules: [
    { n: 1, href: "/overview", title: "National Overview", purpose: "Executive defense industrial base dashboard", icon: "LayoutDashboard" },
    { n: 2, href: "/ecosystem", title: "Industrial Ecosystem", purpose: "Tiers, roles and the organic industrial base", icon: "Network" },
    { n: 3, href: "/atlas", title: "Geographic Atlas", purpose: "State-level industry and procurement statistics", icon: "Map" },
    { n: 4, href: "/graph", title: "Knowledge Graph", purpose: "Interactive semantic relationships", icon: "Share2" },
    { n: 5, href: "/cross-sector", title: "Cross-Sector Dependencies", purpose: "Connections to other infrastructure sectors", icon: "Waypoints" },
  ]},
  { key: "industry", title: "Industry", blurb: "What the defense industrial base builds, who takes part and where the work happens.", modules: [
    { n: 6, href: "/industries", title: "Defense Manufacturing", purpose: "NAICS industries behind defense platforms", icon: "Factory" },
    { n: 7, href: "/capabilities", title: "Capability Encyclopedia", purpose: "Weapon system and capability areas", icon: "Crosshair" },
    { n: 8, href: "/segments/aerospace", title: "Aerospace", purpose: "Military aircraft, engines and rotorcraft", icon: "Plane" },
    { n: 9, href: "/segments/shipbuilding", title: "Shipbuilding", purpose: "Naval ships, submarines and repair", icon: "Anchor" },
    { n: 10, href: "/segments/munitions-energetics", title: "Munitions and Energetics", purpose: "Ammunition, propellants and explosives", icon: "Flame" },
    { n: 11, href: "/segments/missiles-space", title: "Missiles and Space", purpose: "Missiles, interceptors, satellites and launch", icon: "Rocket" },
    { n: 12, href: "/segments/ground-systems", title: "Ground Systems", purpose: "Combat and tactical vehicles", icon: "Truck" },
    { n: 13, href: "/segments/electronics-c4isr", title: "Electronics and C4ISR", purpose: "Sensors, communications and command systems", icon: "Radar" },
    { n: 14, href: "/segments/microelectronics", title: "Microelectronics", purpose: "Trusted chips and advanced packaging", icon: "Cpu" },
    { n: 15, href: "/facilities", title: "Industrial Facility Taxonomy", purpose: "Educational profiles of facility types", icon: "Building2" },
    { n: 16, href: "/organizations", title: "Institutional Ecosystem", purpose: "Agencies, companies, labs and associations", icon: "Landmark" },
  ]},
  { key: "intelligence", title: "Intelligence", blurb: "Procurement, statistics, supply chains and materials - each number with its source.", modules: [
    { n: 17, href: "/procurement", title: "Government Procurement", purpose: "DoD contract obligations and acquisition", icon: "Banknote" },
    { n: 18, href: "/economy", title: "Economic Intelligence", purpose: "Establishments, employment and payroll", icon: "TrendingUp" },
    { n: 19, href: "/statistics", title: "Statistics Explorer", purpose: "Every loaded series, filterable and exportable", icon: "BarChart3" },
    { n: 20, href: "/supply-chain", title: "Supply Chain Intelligence", purpose: "Tier-to-tier value chain relationships", icon: "GitBranch" },
    { n: 21, href: "/raw-materials", title: "Critical Materials", purpose: "Minerals, metals and energetic materials", icon: "Mountain" },
  ]},
  { key: "security", title: "Security and Safety", blurb: "How the base protects information, people, products and operations.", modules: [
    { n: 22, href: "/technology", title: "Industrial Technology", purpose: "Engineering, production and CUI systems", icon: "Wrench" },
    { n: 23, href: "/cyber", title: "Cybersecurity Intelligence", purpose: "Threats to defense contractors, defensively framed", icon: "ShieldAlert" },
    { n: 24, href: "/cyber-defense", title: "Cyber Defense Center", purpose: "Defensive controls and implementation guidance", icon: "ShieldCheck" },
    { n: 25, href: "/cmmc", title: "CMMC Education Center", purpose: "CMMC levels, NIST SP 800-171 families and readiness", icon: "BadgeCheck" },
    { n: 26, href: "/physical-security", title: "Physical and Personnel Security", purpose: "Facility clearances, access and insider risk", icon: "Lock" },
    { n: 27, href: "/process-safety", title: "Manufacturing and Explosives Safety", purpose: "Preventing industrial accidents", icon: "HardHat" },
    { n: 28, href: "/incidents", title: "Incident Intelligence", purpose: "Documented cyber, safety and supply-chain lessons", icon: "History" },
    { n: 29, href: "/regulations", title: "Regulatory Intelligence", purpose: "DFARS, CMMC, export controls and standards", icon: "Scale" },
    { n: 30, href: "/emergency", title: "Emergency Preparedness", purpose: "Preparedness, continuity and recovery", icon: "Siren" },
    { n: 31, href: "/resilience", title: "Industrial Base Resilience", purpose: "Sole sources, surge and supplier health", icon: "LifeBuoy" },
  ]},
  { key: "research", title: "Research and Simulation", blurb: "Experiment with fictional systems and follow research and development.", modules: [
    { n: 32, href: "/simulation", title: "Simulation Laboratory", purpose: "Synthetic educational simulations", icon: "Activity" },
    { n: 33, href: "/research", title: "R&D Intelligence", purpose: "Research publications and themes", icon: "BookOpen" },
    { n: 34, href: "/emerging-tech", title: "Emerging Technologies", purpose: "The fourteen DoD critical technology areas", icon: "Sparkles" },
  ]},
  { key: "learn", title: "Learn", blurb: "Courses, quizzes and things to share.", modules: [
    { n: 35, href: "/academy", title: "Learning Academy", purpose: "Interactive educational courses", icon: "GraduationCap" },
    { n: 36, href: "/reports", title: "Reports and Sharing", purpose: "Publish and export educational insights", icon: "FileText" },
  ]},
  { key: "data", title: "Data and Administration", blurb: "Where every number comes from, and how it is reviewed.", modules: [
    { n: 37, href: "/data", title: "Data and Methodology", purpose: "Dataset sources, definitions and limitations", icon: "Database" },
    { n: 38, href: "/platform", title: "Platform Integration", purpose: "How this atlas joins the 16-sector platform", icon: "Boxes" },
  ]},
];

export const EXTRA_LINKS = [
  { href: "/assistant", title: "DIB Intelligence Assistant", purpose: "Ask questions answered from Atlas content", icon: "MessagesSquare" },
  { href: "/assessment", title: "CMMC Readiness Self-Assessment", purpose: "Private, voluntary, educational readiness check", icon: "ClipboardCheck" },
];

export const ALL_MODULES: Module[] = NAV.flatMap((g) => g.modules);

export function findModule(pathname: string): { group: NavGroup; module: Module } | null {
  let best: { group: NavGroup; module: Module } | null = null;
  for (const group of NAV) for (const module of group.modules) {
    if (pathname === module.href || pathname.startsWith(module.href + "/")) {
      if (!best || module.href.length > best.module.href.length) best = { group, module };
    }
  }
  return best;
}
