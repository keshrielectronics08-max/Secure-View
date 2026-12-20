import {
  Building,
  Building2,
  ClipboardCheck,
  Factory,
  GraduationCap,
  HeartPulse,
  House,
  ShieldCheck,
  Smartphone,
  Store,
  Warehouse,
  Wrench,
  type LucideIcon,
} from "lucide-react";

const iconMap: Record<string, LucideIcon> = {
  House,
  Building2,
  Store,
  GraduationCap,
  HeartPulse,
  Factory,
  Warehouse,
  Building,
  Wrench,
  ShieldCheck,
  Smartphone,
  ClipboardCheck,
};

export function getIcon(name?: string): LucideIcon {
  if (!name) return ShieldCheck;
  return iconMap[name] || ShieldCheck;
}
