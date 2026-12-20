import {
  Activity, Anchor, BadgeCheck, Banknote, BarChart3, BookOpen, Boxes, Building2, ClipboardCheck, Cpu, Crosshair, Database, Factory, FileText, Flame,
  GitBranch, GraduationCap, HardHat, History, Landmark, LayoutDashboard, LifeBuoy, Lock, Map, MessagesSquare, Mountain, Network, Plane, Radar, Rocket,
  Scale, Share2, ShieldAlert, ShieldCheck, Siren, Sparkles, TrendingUp, Truck, Waypoints, Wrench, Circle, type LucideIcon,
} from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  Activity, Anchor, BadgeCheck, Banknote, BarChart3, BookOpen, Boxes, Building2, ClipboardCheck, Cpu, Crosshair, Database, Factory, FileText, Flame,
  GitBranch, GraduationCap, HardHat, History, Landmark, LayoutDashboard, LifeBuoy, Lock, Map, MessagesSquare, Mountain, Network, Plane, Radar, Rocket,
  Scale, Share2, ShieldAlert, ShieldCheck, Siren, Sparkles, TrendingUp, Truck, Waypoints, Wrench,
};

export function Icon({ name, size = 16, className }: { name: string; size?: number; className?: string }) {
  const C = ICONS[name] ?? Circle;
  return <C size={size} className={className} aria-hidden />;
}
